// RISK: 🔴 HIGH
// Hybrid Voice Orchestrator - The brain of the hybrid P2P/LiveKit system
// Manages mode transitions and ensures optimal audio quality

import { Room, RoomEvent, Track, VideoPresets, RemoteParticipant } from 'livekit-client';
import { P2PVoiceEngine, getP2PVoiceEngine, P2PPeer } from '../webrtc/P2PVoiceEngine';
import { ConnectionQualityMonitor, ConnectionStats, ConnectionQuality } from '../webrtc/ConnectionQualityMonitor';
import { TransitionManager } from './TransitionManager';
import { User } from '../../types';

export type VoiceMode = 'p2p' | 'livekit' | 'transitioning' | 'disconnected';

export interface VoiceParticipantInfo {
    id: string;
    username: string;
    avatarUrl?: string;
    isMuted: boolean;
    isDeafened: boolean;
    isSpeaking: boolean;
    audioLevel: number;
    connectionQuality: ConnectionQuality;
    isLocal: boolean;
    audioTrack?: MediaStreamTrack;
    stream?: MediaStream;
}

export interface OrchestratorConfig {
    p2pThreshold: number;           // Max participants for P2P mode (default: 3)
    transitionDelay: number;        // Debounce before switching modes (ms)
    qualityCheckInterval: number;   // How often to check quality (ms)
    fallbackOnPoorQuality: boolean; // Auto-switch to LiveKit on poor P2P quality
}

export interface OrchestratorCallbacks {
    onModeChange: (mode: VoiceMode) => void;
    onParticipantsChange: (participants: VoiceParticipantInfo[]) => void;
    onError: (error: Error) => void;
    onConnectionQualityChange: (quality: ConnectionQuality) => void;
}

const DEFAULT_CONFIG: OrchestratorConfig = {
    p2pThreshold: 3,                    // Re-enabled with stability improvements
    transitionDelay: 2000,
    qualityCheckInterval: 5000,
    fallbackOnPoorQuality: true
};

// LiveKit configuration
const LIVEKIT_URL = 'wss://guvercan-5wi0jng2.livekit.cloud';

export class HybridVoiceOrchestrator {
    private config: OrchestratorConfig;
    private callbacks: OrchestratorCallbacks | null = null;

    // Mode state
    private currentMode: VoiceMode = 'disconnected';
    private channelId: string | null = null;
    private user: User | null = null;
    private isAdmin: boolean = false;

    // Engines
    private p2pEngine: P2PVoiceEngine;
    private livekitRoom: Room | null = null;
    private transitionManager: TransitionManager;
    private qualityMonitor: ConnectionQualityMonitor;

    // Participants
    private participants: Map<string, VoiceParticipantInfo> = new Map();

    // Timers
    private transitionTimer: ReturnType<typeof setTimeout> | null = null;
    private qualityCheckTimer: ReturnType<typeof setInterval> | null = null;

    // Audio elements for remote streams
    private audioElements: Map<string, HTMLAudioElement> = new Map();

    constructor(config: Partial<OrchestratorConfig> = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.p2pEngine = getP2PVoiceEngine();
        this.transitionManager = new TransitionManager();
        this.qualityMonitor = new ConnectionQualityMonitor();

        console.log('[Orchestrator] Initialized with config:', this.config);
    }

    /**
     * Join a voice channel with automatic mode selection
     */
    public async join(
        channelId: string,
        user: User,
        callbacks: OrchestratorCallbacks,
        options?: { isAdmin?: boolean }
    ): Promise<void> {
        if (this.currentMode !== 'disconnected') {
            await this.leave();
        }

        this.channelId = channelId;
        this.user = user;
        this.callbacks = callbacks;
        this.isAdmin = options?.isAdmin ?? false;

        console.log('[Orchestrator] Joining channel:', channelId);

        // Add local participant
        this.participants.set(user.id, {
            id: user.id,
            username: user.displayName || user.username,
            avatarUrl: user.avatarUrl,
            isMuted: false,
            isDeafened: false,
            isSpeaking: false,
            audioLevel: 0,
            connectionQuality: 'excellent',
            isLocal: true
        });

        // Start in LiveKit mode for stability (P2P disabled)
        // P2P can be re-enabled by setting p2pThreshold > 0
        if (this.config.p2pThreshold > 0) {
            await this.startP2PMode();
        } else {
            await this.startLiveKitMode();
        }

        // Start quality monitoring
        this.startQualityMonitoring();
    }

    /**
     * Leave the voice channel
     */
    public async leave(): Promise<void> {
        console.log('[Orchestrator] Leaving channel');

        // Stop quality monitoring
        if (this.qualityCheckTimer) {
            clearInterval(this.qualityCheckTimer);
            this.qualityCheckTimer = null;
        }

        // Cancel pending transitions
        if (this.transitionTimer) {
            clearTimeout(this.transitionTimer);
            this.transitionTimer = null;
        }

        // Stop current mode
        if (this.currentMode === 'p2p') {
            await this.p2pEngine.leave();
        } else if (this.currentMode === 'livekit') {
            await this.stopLiveKitMode();
        }

        // Cleanup audio elements
        this.audioElements.forEach(audio => {
            audio.srcObject = null;
            audio.remove();
        });
        this.audioElements.clear();

        // Reset state
        this.participants.clear();
        this.notifyParticipantsChange(); // Notify store that participants are cleared
        this.channelId = null;
        this.user = null;
        this.currentMode = 'disconnected';

        this.callbacks?.onModeChange('disconnected');
    }

    /**
     * Toggle microphone mute
     */
    public setMuted(muted: boolean): void {
        if (this.currentMode === 'p2p') {
            this.p2pEngine.setMuted(muted);
        } else if (this.currentMode === 'livekit' && this.livekitRoom) {
            this.livekitRoom.localParticipant.setMicrophoneEnabled(!muted);
        }

        // Update local participant
        if (this.user) {
            const local = this.participants.get(this.user.id);
            if (local) {
                local.isMuted = muted;
                this.notifyParticipantsChange();
            }
        }
    }

    /**
     * Toggle deafen (mute all incoming audio)
     */
    public setDeafened(deafened: boolean): void {
        // Mute/unmute all audio elements
        this.audioElements.forEach(audio => {
            audio.muted = deafened;
        });

        if (this.user) {
            const local = this.participants.get(this.user.id);
            if (local) {
                local.isDeafened = deafened;
                this.notifyParticipantsChange();
            }
        }
    }

    /**
     * Get current mode
     */
    public getMode(): VoiceMode {
        return this.currentMode;
    }

    /**
     * Force a specific mode (admin only)
     * This bypasses the automatic mode selection and broadcasts to all participants
     */
    public async forceMode(mode: 'p2p' | 'livekit'): Promise<void> {
        console.log('[Orchestrator] Admin forcing mode:', mode);

        if (this.currentMode === mode) {
            console.log('[Orchestrator] Already in requested mode');
            return;
        }

        if (this.currentMode === 'transitioning') {
            console.log('[Orchestrator] Cannot switch during transition');
            return;
        }

        // Broadcast mode change to all participants in the room
        // This ensures everyone transitions together
        if (this.currentMode === 'p2p') {
            this.p2pEngine.broadcastModeChange(mode);
            // Wait to ensure broadcast message is delivered before closing signaling
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        // Note: LiveKit mode doesn't have signaling channel, so broadcast happens before transition

        // Execute forced transition locally
        if (mode === 'livekit' && this.currentMode === 'p2p') {
            await this.executeTransition('livekit');
        } else if (mode === 'p2p' && this.currentMode === 'livekit') {
            await this.executeTransition('p2p');
        }
    }

    /**
     * Get all participants
     */
    public getParticipants(): VoiceParticipantInfo[] {
        return Array.from(this.participants.values());
    }

    /**
     * Get participant count (excluding self)
     */
    public getRemoteParticipantCount(): number {
        return this.participants.size - 1;
    }

    /**
     * Get local audio stream for visualization
     */
    public getLocalStream(): MediaStream | null {
        if (this.currentMode === 'p2p') {
            return this.p2pEngine.getLocalAudioStream();
        }
        return null;
    }

    // ========================
    // Private: P2P Mode
    // ========================

    private async startP2PMode(): Promise<void> {
        if (!this.channelId || !this.user) {
            throw new Error('Cannot start P2P: no channel or user');
        }

        console.log('[Orchestrator] Starting P2P mode');
        // Note: Mode state is updated by executeTransition, not here

        await this.p2pEngine.join({
            roomId: this.channelId,
            userId: this.user.id,
            username: this.user.displayName || this.user.username,
            avatarUrl: this.user.avatarUrl,
            isAdmin: this.isAdmin,
            initialRoomMode: 'p2p', // Starting in P2P mode

            onRemoteStream: (peerId, stream, type) => {
                console.log('[Orchestrator] Remote stream received:', peerId, type);
                if (type === 'audio') {
                    this.attachAudioStream(peerId, stream);
                }
                // Video and screen streams are handled by UI components
            },

            onRemoteTrackEnded: (peerId, type) => {
                console.log('[Orchestrator] Remote track ended:', peerId, type);
                if (type === 'audio') {
                    this.detachAudioStream(peerId);
                }
            },

            onPeerJoined: (peerId, username) => {
                console.log('[Orchestrator] Peer joined:', peerId, username);
                this.participants.set(peerId, {
                    id: peerId,
                    username,
                    isMuted: false,
                    isDeafened: false,
                    isSpeaking: false,
                    audioLevel: 0,
                    connectionQuality: 'excellent',
                    isLocal: false
                });
                this.notifyParticipantsChange();
                this.evaluateMode();
            },

            onPeerLeft: (peerId) => {
                console.log('[Orchestrator] Peer left:', peerId);
                this.participants.delete(peerId);
                this.detachAudioStream(peerId);
                this.notifyParticipantsChange();
                this.evaluateMode();
            },

            onPeerStateChange: (peerId, state) => {
                console.log('[Orchestrator] Peer state change:', peerId, state);
            },

            onSpeakingChange: (peerId, isSpeaking) => {
                const participant = this.participants.get(peerId);
                if (participant) {
                    participant.isSpeaking = isSpeaking;
                    this.notifyParticipantsChange();
                }
            },

            onStatsUpdate: (peerId, stats) => {
                const participant = this.participants.get(peerId);
                if (participant) {
                    participant.connectionQuality = stats.quality;
                }
            },

            onConnectionTime: (peerId, timeMs) => {
                console.log(`[Orchestrator] Connection to ${peerId} established in ${timeMs.toFixed(0)}ms`);
            },

            onError: (error) => {
                console.error('[Orchestrator] P2P error:', error);
                this.callbacks?.onError(error);

                // Fallback to LiveKit on P2P failure
                if (this.config.fallbackOnPoorQuality) {
                    this.scheduleTransition('livekit', 0);
                }
            },

            // Handle room-wide mode changes from other participants
            onModeChange: (newMode, initiatorId) => {
                console.log(`[Orchestrator] Mode change from ${initiatorId}: ${newMode}`);
                // Only execute if we're not the one who initiated it
                if (this.user?.id !== initiatorId && this.currentMode !== newMode) {
                    this.executeTransition(newMode);
                }
            }
        });
    }

    // ========================
    // Private: LiveKit Mode
    // ========================

    private async startLiveKitMode(): Promise<void> {
        if (!this.channelId || !this.user) {
            throw new Error('Cannot start LiveKit: no channel or user');
        }

        console.log('[Orchestrator] Starting LiveKit mode');

        // Get token from Edge Function (solves crypto.subtle issue)
        const token = await this.getLiveKitToken();

        this.livekitRoom = new Room({
            adaptiveStream: true,
            dynacast: true,
            audioCaptureDefaults: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            }
        });

        // Setup LiveKit event handlers
        this.setupLiveKitEvents();

        // Connect to LiveKit
        await this.livekitRoom.connect(LIVEKIT_URL, token);

        // Enable microphone
        await this.livekitRoom.localParticipant.setMicrophoneEnabled(true);

        // Note: Mode state is updated by executeTransition, not here
        console.log('[Orchestrator] LiveKit mode active');
    }

    private async stopLiveKitMode(): Promise<void> {
        if (this.livekitRoom) {
            await this.livekitRoom.disconnect();
            this.livekitRoom = null;
        }
    }

    private setupLiveKitEvents(): void {
        if (!this.livekitRoom) return;

        this.livekitRoom.on(RoomEvent.ParticipantConnected, (participant) => {
            console.log('[Orchestrator] LiveKit participant connected:', participant.identity);
            this.addLiveKitParticipant(participant);
            this.evaluateMode();
        });

        this.livekitRoom.on(RoomEvent.ParticipantDisconnected, (participant) => {
            console.log('[Orchestrator] LiveKit participant disconnected:', participant.identity);
            this.participants.delete(participant.identity);
            this.notifyParticipantsChange();
            this.evaluateMode();
        });

        this.livekitRoom.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
            if (track.kind === 'audio') {
                const audio = track.attach();
                this.audioElements.set(participant.identity, audio);
            }
        });

        this.livekitRoom.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
            // Update speaking status
            this.participants.forEach((p, id) => {
                p.isSpeaking = speakers.some(s => s.identity === id);
            });
            this.notifyParticipantsChange();
        });
    }

    private addLiveKitParticipant(participant: RemoteParticipant): void {
        this.participants.set(participant.identity, {
            id: participant.identity,
            username: participant.name || participant.identity,
            isMuted: false,
            isDeafened: false,
            isSpeaking: false,
            audioLevel: 0,
            connectionQuality: 'good',
            isLocal: false
        });
        this.notifyParticipantsChange();
    }

    private async getLiveKitToken(): Promise<string> {
        if (!this.channelId || !this.user) throw new Error('Not joined');

        // Import supabase client and livekit module
        const { supabase } = await import('../supabase');

        // Get session for auth token
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('Not authenticated');

        // Edge Function is deployed on cxpflxqtwqvqkrnhbsll project
        const edgeFunctionUrl = 'https://cxpflxqtwqvqkrnhbsll.supabase.co/functions/v1/get-voice-config';

        try {
            // Call Edge Function to get token
            const response = await fetch(
                edgeFunctionUrl,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify({
                        channelId: this.channelId,
                        userId: this.user.id,
                        username: this.user.displayName || this.user.username,
                        mode: 'livekit'
                    })
                }
            );

            if (!response.ok) {
                throw new Error(`Edge Function error: ${response.status}`);
            }

            const result = await response.json();
            if (result.error) throw new Error(result.error);

            return result.data.livekit.token;
        } catch (err) {
            console.warn('[Orchestrator] Edge Function failed, using fallback token generation');

            // Fallback: Generate token client-side (only works on HTTPS)
            if (window.isSecureContext) {
                const { generateDevToken } = await import('../livekit');
                return generateDevToken(
                    this.user.id,
                    this.channelId,
                    this.user.displayName || this.user.username
                );
            }

            throw new Error('HTTPS gerekli. Ses bağlantısı kurulamadı.');
        }
    }

    // ========================
    // Private: Mode Evaluation
    // ========================

    private evaluateMode(): void {
        const participantCount = this.participants.size;

        console.log('[Orchestrator] Evaluating mode. Participants:', participantCount, 'Current:', this.currentMode);

        if (this.currentMode === 'transitioning') {
            return; // Don't evaluate during transition
        }

        // Rule 1: If participants > threshold, switch to LiveKit
        if (participantCount > this.config.p2pThreshold && this.currentMode === 'p2p') {
            console.log('[Orchestrator] Participant count exceeded threshold, switching to LiveKit');
            this.scheduleTransition('livekit', 0); // Immediate
            return;
        }

        // Rule 2: If participants <= threshold and in LiveKit, consider P2P
        if (participantCount <= this.config.p2pThreshold && this.currentMode === 'livekit') {
            console.log('[Orchestrator] Participant count below threshold, scheduling P2P transition');
            this.scheduleTransition('p2p', this.config.transitionDelay);
            return;
        }
    }

    private scheduleTransition(targetMode: VoiceMode, delay: number): void {
        // Cancel existing transition
        if (this.transitionTimer) {
            clearTimeout(this.transitionTimer);
        }

        if (delay === 0) {
            this.executeTransition(targetMode);
        } else {
            console.log(`[Orchestrator] Scheduling transition to ${targetMode} in ${delay}ms`);
            this.transitionTimer = setTimeout(() => {
                this.executeTransition(targetMode);
            }, delay);
        }
    }

    private async executeTransition(targetMode: VoiceMode): Promise<void> {
        if (this.currentMode === targetMode) return;

        const fromMode = this.currentMode;
        console.log(`[Orchestrator] Executing transition: ${fromMode} -> ${targetMode}`);

        this.currentMode = 'transitioning';
        this.callbacks?.onModeChange('transitioning');

        try {
            await this.transitionManager.execute(fromMode, targetMode, {
                startP2P: () => this.startP2PMode(),
                stopP2P: () => this.p2pEngine.leave(),
                startLiveKit: () => this.startLiveKitMode(),
                stopLiveKit: () => this.stopLiveKitMode()
            });

            this.currentMode = targetMode;
            this.callbacks?.onModeChange(targetMode);

            console.log(`[Orchestrator] Transition complete: ${targetMode}`);
        } catch (err) {
            console.error('[Orchestrator] Transition failed:', err);
            // Rollback to previous mode
            this.currentMode = fromMode;
            this.callbacks?.onModeChange(fromMode);
            this.callbacks?.onError(err as Error);
        }
    }

    // ========================
    // Private: Audio Handling
    // ========================

    private attachAudioStream(peerId: string, stream: MediaStream): void {
        // Remove existing audio element
        this.detachAudioStream(peerId);

        // Create new audio element
        const audio = document.createElement('audio');
        audio.srcObject = stream;
        audio.autoplay = true;
        (audio as any).playsInline = true;

        // Apply volume from participant's deafen state
        const local = this.user ? this.participants.get(this.user.id) : null;
        if (local?.isDeafened) {
            audio.muted = true;
        }

        this.audioElements.set(peerId, audio);
    }

    private detachAudioStream(peerId: string): void {
        const audio = this.audioElements.get(peerId);
        if (audio) {
            audio.srcObject = null;
            audio.remove();
            this.audioElements.delete(peerId);
        }
    }

    // ========================
    // Private: Quality Monitoring
    // ========================

    private startQualityMonitoring(): void {
        this.qualityCheckTimer = setInterval(() => {
            if (this.currentMode === 'p2p') {
                this.checkP2PQuality();
            }
        }, this.config.qualityCheckInterval);
    }

    private checkP2PQuality(): void {
        if (!this.config.fallbackOnPoorQuality) return;

        // Count peers with poor quality
        let poorCount = 0;
        this.participants.forEach(p => {
            if (!p.isLocal && p.connectionQuality === 'poor') {
                poorCount++;
            }
        });

        // If more than half have poor quality, fallback to LiveKit
        const remoteCount = this.participants.size - 1;
        if (remoteCount > 0 && poorCount > remoteCount / 2) {
            console.log('[Orchestrator] Poor quality detected, falling back to LiveKit');
            this.scheduleTransition('livekit', 0);
        }
    }

    private notifyParticipantsChange(): void {
        this.callbacks?.onParticipantsChange(this.getParticipants());
    }
}

// Singleton instance
let orchestratorInstance: HybridVoiceOrchestrator | null = null;

export function getHybridVoiceOrchestrator(config?: Partial<OrchestratorConfig>): HybridVoiceOrchestrator {
    if (!orchestratorInstance) {
        orchestratorInstance = new HybridVoiceOrchestrator(config);
    }
    return orchestratorInstance;
}
