// RISK: 🔴 HIGH
// P2P Voice Engine V2 - Advanced WebRTC with maximum optimization
// Designed for best-in-class audio/video quality, minimal latency, and maximum stability

import { supabase } from '../supabase';
import { SignalingManager } from './SignalingManager';
import { ConnectionQualityMonitor, ConnectionStats, ConnectionQuality } from './ConnectionQualityMonitor';

// ============================================================================
// CONFIGURATION - Optimized for maximum quality and stability
// ============================================================================

// Multi-provider TURN/STUN with intelligent fallback
const ICE_SERVERS: RTCIceServer[] = [
    // Fast STUN servers (low latency, no auth)
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.relay.metered.ca:80' },

    // Metered.ca TURN (Primary - 500GB/month free)
    {
        urls: [
            'turn:global.relay.metered.ca:80',
            'turn:global.relay.metered.ca:80?transport=tcp',
            'turn:global.relay.metered.ca:443',
            'turns:global.relay.metered.ca:443?transport=tcp'
        ],
        username: 'c5b573816e74a39212012495',
        credential: 'eDsRaWH/RPiVvBIn'
    },

    // Xirsys TURN (Fallback)
    {
        urls: [
            'turn:global.xirsys.net:80?transport=udp',
            'turn:global.xirsys.net:3478?transport=udp',
            'turn:global.xirsys.net:80?transport=tcp',
            'turns:global.xirsys.net:443?transport=tcp'
        ],
        username: 'rift-voice',
        credential: '3a13a906-ef0d-11f0-b7cb-068c21e61c57'
    }
];

// WebRTC configuration optimized for low latency
const RTC_CONFIG: RTCConfiguration = {
    iceServers: ICE_SERVERS,
    iceCandidatePoolSize: 10,        // Pre-gather candidates for faster connection
    bundlePolicy: 'max-bundle',       // Single transport for all media
    rtcpMuxPolicy: 'require',         // Combine RTP and RTCP
    iceTransportPolicy: 'all'         // Use all available transports
};

// Audio constraints for maximum quality
const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    sampleRate: 48000,
    channelCount: 2                  // Stereo for spatial audio
};

// Video constraints for camera
const VIDEO_CONSTRAINTS: MediaTrackConstraints = {
    width: { ideal: 1280, max: 1920 },
    height: { ideal: 720, max: 1080 },
    frameRate: { ideal: 30, max: 60 },
    facingMode: 'user'
};

// Screen share constraints
const SCREEN_CONSTRAINTS: MediaTrackConstraints = {
    width: { ideal: 1920, max: 2560 },
    height: { ideal: 1080, max: 1440 },
    frameRate: { ideal: 30, max: 60 }
};

// Opus high-quality parameters
const OPUS_HQ_PARAMS = {
    maxBitrate: 128000,               // 128kbps
    stereo: true,
    dtx: false,                       // Disable discontinuous transmission for constant quality
    fec: true,                        // Forward Error Correction
    ptime: 20                         // 20ms packet time (optimal balance)
};

// Adaptive bitrate thresholds
const BITRATE_THRESHOLDS = {
    excellent: { audio: 128000, video: 2500000 },
    good: { audio: 96000, video: 1500000 },
    fair: { audio: 64000, video: 800000 },
    poor: { audio: 32000, video: 400000 }
};

// ============================================================================
// TYPES
// ============================================================================

export interface P2PPeer {
    id: string;
    username: string;
    connection: RTCPeerConnection;
    dataChannel: RTCDataChannel | null;

    // Tracks
    audioTrack: MediaStreamTrack | null;
    videoTrack: MediaStreamTrack | null;
    screenTrack: MediaStreamTrack | null;
    remoteStream: MediaStream | null;

    // State
    stats: ConnectionStats;
    isMuted: boolean;
    isSpeaking: boolean;
    isVideoEnabled: boolean;
    isScreenSharing: boolean;

    // ICE state tracking
    iceCandidateBuffer: RTCIceCandidateInit[];
    isRemoteDescriptionSet: boolean;

    // Connection timing
    connectionStartTime: number;
    connectionEstablishedTime: number | null;

    // Senders for track replacement
    audioSender: RTCRtpSender | null;
    videoSender: RTCRtpSender | null;
    screenSender: RTCRtpSender | null;

    // Stability: Reconnection tracking
    reconnectAttempts: number;
    lastReconnectTime: number;
    healthScore: number; // 0-100, lower = worse
    consecutiveFailures: number;
    isIsolated: boolean; // True if peer has been isolated due to bad connection

    // Stability: Enhanced monitoring
    lastHeartbeatResponse: number;
    lastIceRestartTime: number;
    lastRecoveryAttempt: number;
}

export interface P2PEngineConfig {
    roomId: string;
    userId: string;
    username: string;
    avatarUrl?: string;
    isAdmin?: boolean;  // Only admin can change room mode
    initialRoomMode?: 'p2p' | 'livekit' | 'auto';  // Mode for first joiner

    // Callbacks
    onRemoteStream: (peerId: string, stream: MediaStream, type: 'audio' | 'video' | 'screen') => void;
    onRemoteTrackEnded: (peerId: string, type: 'audio' | 'video' | 'screen') => void;
    onPeerJoined: (peerId: string, username: string) => void;
    onPeerLeft: (peerId: string) => void;
    onPeerStateChange: (peerId: string, state: RTCPeerConnectionState) => void;
    onSpeakingChange: (peerId: string, isSpeaking: boolean) => void;
    onStatsUpdate: (peerId: string, stats: ConnectionStats) => void;
    onConnectionTime: (peerId: string, timeMs: number) => void;
    onModeChange?: (newMode: 'p2p' | 'livekit', initiatorId: string) => void;
    onRoomModeDetected?: (mode: 'p2p' | 'livekit') => void;  // Called when joining existing room
    onError: (error: Error) => void;
}

// ============================================================================
// P2P VOICE ENGINE V2
// ============================================================================

export class P2PVoiceEngine {
    private config: P2PEngineConfig | null = null;
    private signaling: SignalingManager;
    private qualityMonitor: ConnectionQualityMonitor;

    // Peers
    private peers: Map<string, P2PPeer> = new Map();

    // Local media
    private localAudioStream: MediaStream | null = null;
    private localVideoStream: MediaStream | null = null;
    private localScreenStream: MediaStream | null = null;

    // Audio processing
    private audioContext: AudioContext | null = null;
    private localAnalyser: AnalyserNode | null = null;
    private speakingDetectors: Map<string, () => void> = new Map();

    // Timers
    private statsInterval: ReturnType<typeof setInterval> | null = null;
    private adaptiveBitrateInterval: ReturnType<typeof setInterval> | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private healthCheckInterval: ReturnType<typeof setInterval> | null = null;

    // State
    private isActive = false;
    private isMuted = false;
    private isVideoEnabled = false;
    private isScreenSharing = false;
    private currentQuality: ConnectionQuality = 'excellent';

    // Event handlers (bound for cleanup)
    private boundHandleNetworkChange: () => void;
    private boundHandleVisibilityChange: () => void;
    private boundHandleOnline: () => void;
    private boundHandleOffline: () => void;

    constructor() {
        this.signaling = new SignalingManager();
        this.qualityMonitor = new ConnectionQualityMonitor();

        // Bind event handlers
        this.boundHandleNetworkChange = this.handleNetworkChange.bind(this);
        this.boundHandleVisibilityChange = this.handleVisibilityChange.bind(this);
        this.boundHandleOnline = this.handleOnline.bind(this);
        this.boundHandleOffline = this.handleOffline.bind(this);
    }

    // ============================================================================
    // PUBLIC API
    // ============================================================================

    /**
     * Join a voice room with optimized P2P connections
     */
    public async join(config: P2PEngineConfig): Promise<void> {
        if (this.isActive) {
            await this.leave();
        }

        this.config = config;
        this.isActive = true;

        console.log('[P2P-V2] Initializing enhanced P2P engine for room:', config.roomId);

        // Initialize audio context first for speaking detection
        await this.initializeAudioContext();

        // Get local audio stream with optimized settings
        await this.acquireLocalAudio();

        // Connect to signaling with optimized handlers
        this.signaling.connect({
            roomId: config.roomId,
            userId: config.userId,
            username: config.username,
            isAdmin: config.isAdmin,
            initialRoomMode: config.initialRoomMode,
            onPeerJoined: this.handlePeerJoined.bind(this),
            onPeerLeft: this.handlePeerLeft.bind(this),
            onOffer: this.handleOffer.bind(this),
            onAnswer: this.handleAnswer.bind(this),
            onIceCandidate: this.handleIceCandidate.bind(this),
            onModeChange: config.onModeChange,
            onRoomModeDetected: config.onRoomModeDetected,
            onError: config.onError
        });

        // Start monitoring
        this.startStatsMonitoring();
        this.startAdaptiveBitrateControl();
        this.startLocalSpeakingDetection();
        this.startHeartbeat();
        this.startProactiveHealthCheck();

        // Register global event listeners for network/visibility changes
        this.registerGlobalEventListeners();

        console.log('[P2P-V2] Engine active with enhanced stability features');
    }

    /**
     * Leave the room and cleanup
     */
    public async leave(): Promise<void> {
        console.log('[P2P-V2] Leaving room');
        this.isActive = false;

        // Stop all intervals
        if (this.statsInterval) clearInterval(this.statsInterval);
        if (this.adaptiveBitrateInterval) clearInterval(this.adaptiveBitrateInterval);
        if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
        if (this.healthCheckInterval) clearInterval(this.healthCheckInterval);

        // Stop speaking detectors
        this.speakingDetectors.clear();

        // Close all peer connections
        for (const [, peer] of this.peers) {
            this.closePeerConnection(peer);
        }
        this.peers.clear();

        // Stop local streams
        this.stopLocalStream(this.localAudioStream);
        this.stopLocalStream(this.localVideoStream);
        this.stopLocalStream(this.localScreenStream);
        this.localAudioStream = null;
        this.localVideoStream = null;
        this.localScreenStream = null;

        // Close audio context
        if (this.audioContext?.state !== 'closed') {
            await this.audioContext?.close();
        }
        this.audioContext = null;

        // Disconnect signaling
        this.signaling.disconnect();

        // Unregister global event listeners
        this.unregisterGlobalEventListeners();

        this.config = null;
        console.log('[P2P-V2] Cleanup complete');
    }

    /**
     * Toggle microphone mute
     */
    public setMuted(muted: boolean): void {
        this.isMuted = muted;
        if (this.localAudioStream) {
            this.localAudioStream.getAudioTracks().forEach(track => {
                track.enabled = !muted;
            });
        }
    }

    /**
     * Enable/disable camera
     */
    public async setCameraEnabled(enabled: boolean): Promise<void> {
        if (enabled && !this.localVideoStream) {
            await this.acquireLocalVideo();
        } else if (!enabled && this.localVideoStream) {
            await this.releaseLocalVideo();
        }
        this.isVideoEnabled = enabled;

        // Update all peer connections
        for (const [, peer] of this.peers) {
            await this.updateVideoTrack(peer, enabled);
        }
    }

    /**
     * Enable/disable screen sharing
     */
    public async setScreenShareEnabled(enabled: boolean): Promise<void> {
        if (enabled && !this.localScreenStream) {
            await this.acquireLocalScreen();
        } else if (!enabled && this.localScreenStream) {
            await this.releaseLocalScreen();
        }
        this.isScreenSharing = enabled;

        // Update all peer connections
        for (const [, peer] of this.peers) {
            await this.updateScreenTrack(peer, enabled);
        }
    }

    // Getters
    public getPeerCount(): number { return this.peers.size; }
    public getPeers(): Map<string, P2PPeer> { return this.peers; }

    /**
     * Broadcast mode change to all peers in the room
     */
    public broadcastModeChange(newMode: 'p2p' | 'livekit'): void {
        this.signaling.sendModeChange(newMode);
    }
    public getLocalAudioStream(): MediaStream | null { return this.localAudioStream; }
    public getLocalVideoStream(): MediaStream | null { return this.localVideoStream; }
    public getCurrentQuality(): ConnectionQuality { return this.currentQuality; }

    // ============================================================================
    // PRIVATE: Media Acquisition
    // ============================================================================

    private async initializeAudioContext(): Promise<void> {
        try {
            this.audioContext = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' });
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            console.log('[P2P-V2] AudioContext initialized with sample rate:', this.audioContext.sampleRate);
        } catch (err) {
            console.warn('[P2P-V2] AudioContext initialization failed:', err);
        }
    }

    private async acquireLocalAudio(): Promise<void> {
        // Check for secure context (HTTPS required for mediaDevices)
        if (!window.isSecureContext) {
            console.warn('[P2P-V2] Not in secure context (HTTPS required). Audio capture disabled.');
            this.config?.onError(new Error('HTTPS gerekli. Ses yakalama devre dışı.'));
            // Don't throw - allow connection without audio for testing
            return;
        }

        // Check if mediaDevices is available
        if (!navigator.mediaDevices?.getUserMedia) {
            console.error('[P2P-V2] navigator.mediaDevices not available');
            this.config?.onError(new Error('Tarayıcı ses yakalamayı desteklemiyor'));
            return;
        }

        try {
            this.localAudioStream = await navigator.mediaDevices.getUserMedia({
                audio: AUDIO_CONSTRAINTS,
                video: false
            });
            console.log('[P2P-V2] Audio stream acquired:', this.localAudioStream.getAudioTracks()[0]?.label);
        } catch (err: any) {
            console.error('[P2P-V2] Failed to acquire audio:', err);

            // Provide specific error messages
            if (err.name === 'NotAllowedError') {
                this.config?.onError(new Error('Mikrofon izni reddedildi'));
            } else if (err.name === 'NotFoundError') {
                this.config?.onError(new Error('Mikrofon bulunamadı'));
            } else {
                this.config?.onError(new Error('Mikrofon erişimi sağlanamadı'));
            }
            // Don't throw - allow graceful degradation
        }
    }

    private async acquireLocalVideo(): Promise<void> {
        try {
            this.localVideoStream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: VIDEO_CONSTRAINTS
            });
            console.log('[P2P-V2] Video stream acquired');
        } catch (err) {
            console.error('[P2P-V2] Failed to acquire video:', err);
            this.config?.onError(new Error('Kamera erişimi sağlanamadı'));
        }
    }

    private async acquireLocalScreen(): Promise<void> {
        try {
            this.localScreenStream = await navigator.mediaDevices.getDisplayMedia({
                video: SCREEN_CONSTRAINTS,
                audio: false
            });

            // Handle when user stops sharing via browser UI
            this.localScreenStream.getVideoTracks()[0].onended = () => {
                this.setScreenShareEnabled(false);
            };

            console.log('[P2P-V2] Screen stream acquired');
        } catch (err) {
            console.error('[P2P-V2] Failed to acquire screen:', err);
            this.config?.onError(new Error('Ekran paylaşımı başlatılamadı'));
        }
    }

    private async releaseLocalVideo(): Promise<void> {
        this.stopLocalStream(this.localVideoStream);
        this.localVideoStream = null;
    }

    private async releaseLocalScreen(): Promise<void> {
        this.stopLocalStream(this.localScreenStream);
        this.localScreenStream = null;
    }

    private stopLocalStream(stream: MediaStream | null): void {
        stream?.getTracks().forEach(track => track.stop());
    }

    // ============================================================================
    // PRIVATE: Signaling Handlers
    // ============================================================================

    private async handlePeerJoined(peerId: string, username: string): Promise<void> {
        if (peerId === this.config?.userId) return;

        console.log('[P2P-V2] Peer joined:', peerId, username);
        this.config?.onPeerJoined(peerId, username);

        // Polite peer: lower ID initiates (prevents glare)
        const shouldInitiate = this.config!.userId < peerId;

        if (shouldInitiate) {
            const peer = await this.createPeerConnection(peerId, username);
            await this.createAndSendOffer(peer);
        }
    }

    private handlePeerLeft(peerId: string): void {
        console.log('[P2P-V2] Peer left:', peerId);

        const peer = this.peers.get(peerId);
        if (peer) {
            this.closePeerConnection(peer);
            this.peers.delete(peerId);
        }

        this.config?.onPeerLeft(peerId);
    }

    private async handleOffer(peerId: string, username: string, offer: RTCSessionDescriptionInit): Promise<void> {
        console.log('[P2P-V2] Received offer from:', peerId);

        let peer = this.peers.get(peerId);
        if (!peer) {
            peer = await this.createPeerConnection(peerId, username);
        }

        // WebRTC Glare Resolution: Both peers sent offers simultaneously
        // Use "polite peer" pattern - peer with lower ID yields
        const signalingState = peer.connection.signalingState;
        if (signalingState === 'have-local-offer') {
            const weArePolite = this.config!.userId < peerId;
            if (weArePolite) {
                // We're polite - rollback our offer and accept theirs
                console.log('[P2P-V2] Glare detected - we are polite, rolling back our offer');
                try {
                    await peer.connection.setLocalDescription({ type: 'rollback' });
                } catch (rollbackErr) {
                    console.warn('[P2P-V2] Rollback failed, recreating connection');
                    this.closePeerConnection(peer);
                    this.peers.delete(peerId);
                    peer = await this.createPeerConnection(peerId, username);
                }
            } else {
                // We're impolite - ignore their offer, they should accept our answer
                console.log('[P2P-V2] Glare detected - we are impolite, ignoring their offer');
                return;
            }
        }

        try {
            // Set remote description
            await peer.connection.setRemoteDescription(new RTCSessionDescription(offer));
            peer.isRemoteDescriptionSet = true;

            // Flush buffered ICE candidates
            await this.flushIceCandidates(peer);

            // Create answer with optimized SDP
            const answer = await peer.connection.createAnswer();
            answer.sdp = this.optimizeSdp(answer.sdp!, 'answer');

            await peer.connection.setLocalDescription(answer);
            this.signaling.sendAnswer(peerId, answer);

            console.log('[P2P-V2] Answer sent to:', peerId);
        } catch (err) {
            console.error('[P2P-V2] Error handling offer:', err);
            // Don't propagate SDP errors
            if (!(err instanceof DOMException && err.message.includes('stable'))) {
                this.config?.onError(err as Error);
            }
        }
    }

    private async handleAnswer(peerId: string, answer: RTCSessionDescriptionInit): Promise<void> {
        console.log('[P2P-V2] Received answer from:', peerId);

        const peer = this.peers.get(peerId);
        if (!peer) return;

        // SDP Glare Prevention: Only accept answer if we're expecting one
        const signalingState = peer.connection.signalingState;
        if (signalingState !== 'have-local-offer') {
            console.log(`[P2P-V2] Ignoring answer - signalingState is ${signalingState}, not 'have-local-offer'`);
            return;
        }

        try {
            await peer.connection.setRemoteDescription(new RTCSessionDescription(answer));
            peer.isRemoteDescriptionSet = true;

            // Flush buffered ICE candidates
            await this.flushIceCandidates(peer);

            // Calculate connection time
            if (peer.connectionEstablishedTime === null) {
                peer.connectionEstablishedTime = performance.now();
                const connectionTime = peer.connectionEstablishedTime - peer.connectionStartTime;
                console.log(`[P2P-V2] Connection to ${peerId} established in ${connectionTime.toFixed(0)}ms`);
                this.config?.onConnectionTime(peerId, connectionTime);
            }
        } catch (err) {
            console.error('[P2P-V2] Error handling answer:', err);
            // Don't propagate SDP errors to avoid triggering transition
            if (!(err instanceof DOMException && err.message.includes('stable'))) {
                this.config?.onError(err as Error);
            }
        }
    }

    private async handleIceCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<void> {
        const peer = this.peers.get(peerId);
        if (!peer) return;

        // Buffer candidates until remote description is set (trickle ICE optimization)
        if (!peer.isRemoteDescriptionSet) {
            peer.iceCandidateBuffer.push(candidate);
            return;
        }

        try {
            await peer.connection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
            console.warn('[P2P-V2] Error adding ICE candidate:', err);
        }
    }

    private async flushIceCandidates(peer: P2PPeer): Promise<void> {
        for (const candidate of peer.iceCandidateBuffer) {
            try {
                await peer.connection.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (err) {
                console.warn('[P2P-V2] Error flushing ICE candidate:', err);
            }
        }
        peer.iceCandidateBuffer = [];
    }

    // ============================================================================
    // PRIVATE: Peer Connection Management
    // ============================================================================

    private async createPeerConnection(peerId: string, username: string): Promise<P2PPeer> {
        console.log('[P2P-V2] Creating optimized peer connection to:', peerId);

        const pc = new RTCPeerConnection(RTC_CONFIG);

        const peer: P2PPeer = {
            id: peerId,
            username,
            connection: pc,
            dataChannel: null,
            audioTrack: null,
            videoTrack: null,
            screenTrack: null,
            remoteStream: null,
            stats: { rtt: 0, packetLoss: 0, jitter: 0, bitrate: 0, quality: 'excellent' },
            isMuted: false,
            isSpeaking: false,
            isVideoEnabled: false,
            isScreenSharing: false,
            iceCandidateBuffer: [],
            isRemoteDescriptionSet: false,
            connectionStartTime: performance.now(),
            connectionEstablishedTime: null,
            audioSender: null,
            videoSender: null,
            screenSender: null,
            // Stability tracking
            reconnectAttempts: 0,
            lastReconnectTime: 0,
            healthScore: 100,
            consecutiveFailures: 0,
            isIsolated: false,
            // Enhanced stability
            lastHeartbeatResponse: Date.now(),
            lastIceRestartTime: 0,
            lastRecoveryAttempt: 0
        };

        this.peers.set(peerId, peer);

        // Add local audio track
        if (this.localAudioStream) {
            const audioTrack = this.localAudioStream.getAudioTracks()[0];
            if (audioTrack) {
                peer.audioSender = pc.addTrack(audioTrack, this.localAudioStream);
                await this.configureAudioSender(peer.audioSender);
            }
        }

        // Add local video if enabled
        if (this.localVideoStream && this.isVideoEnabled) {
            const videoTrack = this.localVideoStream.getVideoTracks()[0];
            if (videoTrack) {
                peer.videoSender = pc.addTrack(videoTrack, this.localVideoStream);
                await this.configureVideoSender(peer.videoSender);
            }
        }

        // Create data channel for low-latency messaging
        peer.dataChannel = pc.createDataChannel('rift-data', {
            ordered: false,
            maxRetransmits: 0
        });

        // ICE candidate handler with batching
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                this.signaling.sendIceCandidate(peerId, event.candidate.toJSON());
            }
        };

        // ICE connection state for faster detection
        pc.oniceconnectionstatechange = () => {
            console.log(`[P2P-V2] ICE state with ${peerId}:`, pc.iceConnectionState);

            if (pc.iceConnectionState === 'connected' && peer.connectionEstablishedTime === null) {
                peer.connectionEstablishedTime = performance.now();
                const connectionTime = peer.connectionEstablishedTime - peer.connectionStartTime;
                console.log(`[P2P-V2] ICE connected to ${peerId} in ${connectionTime.toFixed(0)}ms`);

                // Reset health on successful connection
                this.resetPeerHealth(peer);
            }
        };

        // Connection state
        pc.onconnectionstatechange = () => {
            console.log(`[P2P-V2] Connection state with ${peerId}:`, pc.connectionState);
            this.config?.onPeerStateChange(peerId, pc.connectionState);

            if (pc.connectionState === 'failed') {
                this.handleConnectionFailure(peer);
            } else if (pc.connectionState === 'disconnected') {
                // Wait briefly for reconnection before failing
                setTimeout(() => {
                    if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
                        this.handleConnectionFailure(peer);
                    }
                }, 3000);
            }
        };

        // Track handler
        pc.ontrack = (event) => {
            console.log('[P2P-V2] Remote track received:', event.track.kind);

            const stream = event.streams[0] || new MediaStream([event.track]);
            peer.remoteStream = stream;

            if (event.track.kind === 'audio') {
                peer.audioTrack = event.track;
                this.config?.onRemoteStream(peerId, stream, 'audio');
                this.setupRemoteSpeakingDetection(peerId, stream);
            } else if (event.track.kind === 'video') {
                // Distinguish between camera and screen share
                const isScreen = event.track.label.toLowerCase().includes('screen') ||
                    event.transceiver?.mid?.includes('screen');
                if (isScreen) {
                    peer.screenTrack = event.track;
                    this.config?.onRemoteStream(peerId, stream, 'screen');
                } else {
                    peer.videoTrack = event.track;
                    this.config?.onRemoteStream(peerId, stream, 'video');
                }
            }

            // Handle track ended
            event.track.onended = () => {
                const type = event.track.kind === 'audio' ? 'audio' :
                    event.track === peer.screenTrack ? 'screen' : 'video';
                this.config?.onRemoteTrackEnded(peerId, type);
            };
        };

        return peer;
    }

    private async createAndSendOffer(peer: P2PPeer): Promise<void> {
        try {
            const offer = await peer.connection.createOffer({
                offerToReceiveAudio: true,
                offerToReceiveVideo: true
            });

            // Optimize SDP
            offer.sdp = this.optimizeSdp(offer.sdp!, 'offer');

            await peer.connection.setLocalDescription(offer);
            this.signaling.sendOffer(peer.id, offer);

            console.log('[P2P-V2] Offer sent to:', peer.id);
        } catch (err) {
            console.error('[P2P-V2] Error creating offer:', err);
            this.config?.onError(err as Error);
        }
    }

    private closePeerConnection(peer: P2PPeer): void {
        peer.dataChannel?.close();
        peer.connection.close();

        // Stop speaking detector
        this.speakingDetectors.delete(peer.id);
    }

    private async handleConnectionFailure(peer: P2PPeer): Promise<void> {
        const MAX_RECONNECT_ATTEMPTS = 5;
        const BASE_BACKOFF_MS = 1000;

        peer.consecutiveFailures++;
        peer.reconnectAttempts++;
        peer.lastReconnectTime = Date.now();

        // Update health score
        peer.healthScore = Math.max(0, peer.healthScore - 20);

        console.log(`[P2P-V2] Connection failed with: ${peer.id} (attempt ${peer.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}, health: ${peer.healthScore})`);

        // Check if we should give up on this peer
        if (peer.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
            console.warn(`[P2P-V2] Giving up on peer ${peer.id} after ${MAX_RECONNECT_ATTEMPTS} attempts`);
            peer.isIsolated = true;
            this.config?.onError(new Error(`Bağlantı başarısız: ${peer.username} ile bağlantı kurulamadı`));

            // Clean up this peer
            this.closePeerConnection(peer);
            this.peers.delete(peer.id);
            this.config?.onPeerLeft(peer.id);
            return;
        }

        // Exponential backoff delay
        const backoffDelay = BASE_BACKOFF_MS * Math.pow(2, peer.reconnectAttempts - 1);
        const jitter = Math.random() * 500; // Add jitter to prevent thundering herd
        const totalDelay = Math.min(backoffDelay + jitter, 16000); // Cap at 16 seconds

        console.log(`[P2P-V2] Waiting ${totalDelay.toFixed(0)}ms before reconnect attempt`);

        await new Promise(resolve => setTimeout(resolve, totalDelay));

        // Check if we're still active and peer still exists
        if (!this.isActive || !this.peers.has(peer.id)) {
            console.log('[P2P-V2] Aborted reconnection - no longer active or peer removed');
            return;
        }

        try {
            // Try ICE restart first (faster)
            const offer = await peer.connection.createOffer({ iceRestart: true });
            offer.sdp = this.optimizeSdp(offer.sdp!, 'offer');
            await peer.connection.setLocalDescription(offer);
            this.signaling.sendOffer(peer.id, offer);

            console.log('[P2P-V2] ICE restart offer sent to:', peer.id);
        } catch (err) {
            console.error('[P2P-V2] ICE restart failed, attempting full reconnection:', err);

            // Full reconnection fallback
            const username = peer.username;
            const reconnectAttempts = peer.reconnectAttempts;
            const healthScore = peer.healthScore;

            this.closePeerConnection(peer);
            this.peers.delete(peer.id);

            // Only initiator creates new connection
            if (this.config!.userId < peer.id) {
                try {
                    const newPeer = await this.createPeerConnection(peer.id, username);
                    // Preserve reconnection state
                    newPeer.reconnectAttempts = reconnectAttempts;
                    newPeer.healthScore = healthScore;
                    await this.createAndSendOffer(newPeer);
                } catch (createErr) {
                    console.error('[P2P-V2] Full reconnection failed:', createErr);
                    this.config?.onError(new Error(`Yeniden bağlantı başarısız: ${username}`));
                }
            }
        }
    }

    /**
     * Reset peer health on successful connection
     */
    private resetPeerHealth(peer: P2PPeer): void {
        peer.consecutiveFailures = 0;
        peer.healthScore = Math.min(100, peer.healthScore + 10);
        console.log(`[P2P-V2] Peer ${peer.id} health improved: ${peer.healthScore}`);
    }

    /**
     * Get overall connection health (for UI display)
     */
    public getConnectionHealth(): { averageHealth: number; poorPeers: string[] } {
        let totalHealth = 0;
        const poorPeers: string[] = [];

        this.peers.forEach((peer, id) => {
            totalHealth += peer.healthScore;
            if (peer.healthScore < 50) {
                poorPeers.push(id);
            }
        });

        const averageHealth = this.peers.size > 0 ? totalHealth / this.peers.size : 100;

        return { averageHealth, poorPeers };
    }

    // ============================================================================
    // PRIVATE: Global Event Handlers (Network, Visibility, etc.)
    // ============================================================================

    /**
     * Register global event listeners for network and visibility changes
     */
    private registerGlobalEventListeners(): void {
        // Network change detection (WiFi ↔ Mobile, etc.)
        if ('connection' in navigator) {
            (navigator as any).connection?.addEventListener('change', this.boundHandleNetworkChange);
        }

        // Tab visibility change (user switches tabs/minimizes)
        document.addEventListener('visibilitychange', this.boundHandleVisibilityChange);

        // Online/offline detection
        window.addEventListener('online', this.boundHandleOnline);
        window.addEventListener('offline', this.boundHandleOffline);

        console.log('[P2P-V2] Global event listeners registered');
    }

    /**
     * Unregister global event listeners
     */
    private unregisterGlobalEventListeners(): void {
        if ('connection' in navigator) {
            (navigator as any).connection?.removeEventListener('change', this.boundHandleNetworkChange);
        }

        document.removeEventListener('visibilitychange', this.boundHandleVisibilityChange);
        window.removeEventListener('online', this.boundHandleOnline);
        window.removeEventListener('offline', this.boundHandleOffline);

        console.log('[P2P-V2] Global event listeners unregistered');
    }

    /**
     * Handle network type change (WiFi ↔ Mobile, connection quality change)
     */
    private handleNetworkChange(): void {
        if (!this.isActive) return;

        console.log('[P2P-V2] Network change detected');

        // Get new network info
        const connection = (navigator as any).connection;
        if (connection) {
            const effectiveType = connection.effectiveType; // '4g', '3g', '2g', 'slow-2g'
            const downlink = connection.downlink; // Mbps

            console.log(`[P2P-V2] Network: ${effectiveType}, Downlink: ${downlink}Mbps`);

            // Adjust quality based on network
            if (effectiveType === 'slow-2g' || effectiveType === '2g' || downlink < 1) {
                this.currentQuality = 'poor';
            } else if (effectiveType === '3g' || downlink < 5) {
                this.currentQuality = 'fair';
            } else {
                this.currentQuality = 'good';
            }
        }

        // Trigger ICE restart for all peers to adapt to new network
        this.peers.forEach((peer) => {
            this.attemptIceRestart(peer).catch(err => {
                console.error('[P2P-V2] ICE restart after network change failed:', err);
            });
        });
    }

    /**
     * Handle tab visibility change
     */
    private handleVisibilityChange(): void {
        if (!this.isActive) return;

        if (document.hidden) {
            console.log('[P2P-V2] Tab hidden - reducing activity');
            // Tab is hidden - we can reduce some activity but keep connections alive
        } else {
            console.log('[P2P-V2] Tab visible - resuming full activity');

            // Tab became visible again - check and recover connections
            this.resumeAudioContext();

            // Quick health check on all peers
            this.peers.forEach((peer) => {
                const state = peer.connection.connectionState;
                if (state === 'disconnected' || state === 'failed') {
                    console.log(`[P2P-V2] Peer ${peer.id} needs recovery after tab visible`);
                    this.triggerConnectionRecovery(peer);
                }
            });
        }
    }

    /**
     * Handle online event
     */
    private handleOnline(): void {
        if (!this.isActive) return;

        console.log('[P2P-V2] Internet connection restored');

        // Attempt to recover all peers
        this.peers.forEach((peer) => {
            const state = peer.connection.connectionState;
            if (state !== 'connected') {
                console.log(`[P2P-V2] Recovering peer ${peer.id} after going online`);
                this.attemptIceRestart(peer).catch(err => {
                    console.error('[P2P-V2] ICE restart after online failed:', err);
                    this.triggerConnectionRecovery(peer);
                });
            }
        });
    }

    /**
     * Handle offline event
     */
    private handleOffline(): void {
        if (!this.isActive) return;

        console.log('[P2P-V2] Internet connection lost');

        // Mark all peers as potentially problematic
        this.peers.forEach((peer) => {
            peer.healthScore = Math.max(0, peer.healthScore - 30);
        });

        // Notify user through error callback
        this.config?.onError(new Error('İnternet bağlantısı kesildi. Yeniden bağlanmayı bekliyor...'));
    }

    /**
     * Resume audio context if suspended (browser policy)
     */
    private async resumeAudioContext(): Promise<void> {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                console.log('[P2P-V2] Audio context resumed');
            } catch (err) {
                console.error('[P2P-V2] Failed to resume audio context:', err);
            }
        }
    }

    // ============================================================================
    // PRIVATE: Connection Stability & Recovery
    // ============================================================================

    /**
     * Heartbeat: Send periodic ping through data channel to detect stale connections
     */
    private startHeartbeat(): void {
        const HEARTBEAT_INTERVAL = 5000; // 5 seconds
        const HEARTBEAT_TIMEOUT = 15000; // 15 seconds without response = stale

        this.heartbeatInterval = setInterval(() => {
            if (!this.isActive) return;

            const now = Date.now();

            this.peers.forEach((peer, peerId) => {
                // Send heartbeat via data channel if open
                if (peer.dataChannel?.readyState === 'open') {
                    try {
                        peer.dataChannel.send(JSON.stringify({
                            type: 'heartbeat',
                            timestamp: now
                        }));
                    } catch (e) {
                        console.warn(`[P2P-V2] Heartbeat send failed for ${peerId}:`, e);
                    }
                }

                // Check if peer is stale (no response for too long)
                if (peer.lastHeartbeatResponse && (now - peer.lastHeartbeatResponse) > HEARTBEAT_TIMEOUT) {
                    console.warn(`[P2P-V2] Peer ${peerId} heartbeat timeout - triggering recovery`);
                    this.triggerConnectionRecovery(peer);
                }
            });
        }, HEARTBEAT_INTERVAL);

        // Setup data channel message handler for heartbeat responses
        this.peers.forEach((peer) => {
            this.setupHeartbeatHandler(peer);
        });
    }

    private setupHeartbeatHandler(peer: P2PPeer): void {
        if (peer.dataChannel) {
            peer.dataChannel.onmessage = (event) => {
                try {
                    const msg = JSON.parse(event.data);
                    if (msg.type === 'heartbeat') {
                        // Respond to heartbeat
                        if (peer.dataChannel?.readyState === 'open') {
                            peer.dataChannel.send(JSON.stringify({
                                type: 'heartbeat-ack',
                                timestamp: msg.timestamp
                            }));
                        }
                    } else if (msg.type === 'heartbeat-ack') {
                        // Update last response time
                        peer.lastHeartbeatResponse = Date.now();
                        // Calculate RTT
                        const rtt = Date.now() - msg.timestamp;
                        if (rtt < 100) {
                            peer.healthScore = Math.min(100, peer.healthScore + 1);
                        }
                    }
                } catch (e) {
                    // Not JSON or not heartbeat message, ignore
                }
            };
        }
    }

    /**
     * Proactive Health Check: Monitor connection states and audio tracks
     */
    private startProactiveHealthCheck(): void {
        const HEALTH_CHECK_INTERVAL = 3000; // 3 seconds

        this.healthCheckInterval = setInterval(async () => {
            if (!this.isActive) return;

            for (const [peerId, peer] of this.peers) {
                // 1. Check connection state
                const state = peer.connection.connectionState;
                if (state === 'disconnected' || state === 'failed') {
                    console.warn(`[P2P-V2] Health check detected ${state} state for ${peerId}`);
                    this.triggerConnectionRecovery(peer);
                    continue;
                }

                // 2. Check ICE connection state
                const iceState = peer.connection.iceConnectionState;
                if (iceState === 'disconnected' || iceState === 'failed') {
                    console.warn(`[P2P-V2] Health check detected ICE ${iceState} for ${peerId}`);
                    await this.attemptIceRestart(peer);
                    continue;
                }

                // 3. Check audio track health
                if (peer.audioTrack && !peer.audioTrack.enabled) {
                    console.warn(`[P2P-V2] Audio track disabled for ${peerId}, attempting recovery`);
                    await this.recoverAudioTrack(peer);
                }

                // 4. Check if we're receiving audio (mute detection vs disconnection)
                if (peer.audioTrack && peer.remoteStream) {
                    const audioTracks = peer.remoteStream.getAudioTracks();
                    if (audioTracks.length === 0 || audioTracks[0].readyState === 'ended') {
                        console.warn(`[P2P-V2] Audio track ended for ${peerId}, triggering recovery`);
                        this.triggerConnectionRecovery(peer);
                    }
                }

                // 5. Update health score based on stats
                await this.updatePeerHealthFromStats(peer);
            }
        }, HEALTH_CHECK_INTERVAL);
    }

    /**
     * Attempt ICE restart without full reconnection
     */
    private async attemptIceRestart(peer: P2PPeer): Promise<boolean> {
        try {
            console.log(`[P2P-V2] Attempting ICE restart for ${peer.id}`);

            const offer = await peer.connection.createOffer({ iceRestart: true });
            offer.sdp = this.optimizeSdp(offer.sdp!, 'offer');
            await peer.connection.setLocalDescription(offer);
            this.signaling.sendOffer(peer.id, offer);

            peer.lastIceRestartTime = Date.now();
            return true;
        } catch (err) {
            console.error(`[P2P-V2] ICE restart failed for ${peer.id}:`, err);
            return false;
        }
    }

    /**
     * Recover audio track
     */
    private async recoverAudioTrack(peer: P2PPeer): Promise<void> {
        try {
            if (!this.localAudioStream) {
                await this.acquireLocalAudio();
            }

            const audioTrack = this.localAudioStream?.getAudioTracks()[0];
            if (audioTrack && peer.audioSender) {
                await peer.audioSender.replaceTrack(audioTrack);
                console.log(`[P2P-V2] Audio track recovered for ${peer.id}`);
            }
        } catch (err) {
            console.error(`[P2P-V2] Audio track recovery failed for ${peer.id}:`, err);
        }
    }

    /**
     * Trigger full connection recovery
     */
    private triggerConnectionRecovery(peer: P2PPeer): void {
        // Avoid rapid recovery attempts
        const now = Date.now();
        const MIN_RECOVERY_INTERVAL = 5000;

        if (peer.lastRecoveryAttempt && (now - peer.lastRecoveryAttempt) < MIN_RECOVERY_INTERVAL) {
            return;
        }

        peer.lastRecoveryAttempt = now;
        this.handleConnectionFailure(peer);
    }

    /**
     * Update peer health based on WebRTC stats
     */
    private async updatePeerHealthFromStats(peer: P2PPeer): Promise<void> {
        try {
            const stats = await peer.connection.getStats();
            let packetsLost = 0;
            let packetsReceived = 0;
            let jitterMs = 0;

            stats.forEach(report => {
                if (report.type === 'inbound-rtp' && report.kind === 'audio') {
                    packetsLost += report.packetsLost || 0;
                    packetsReceived += report.packetsReceived || 0;
                    jitterMs = (report.jitter || 0) * 1000;
                }
            });

            const totalPackets = packetsLost + packetsReceived;
            const lossRate = totalPackets > 0 ? (packetsLost / totalPackets) * 100 : 0;

            // Update health based on metrics
            if (lossRate > 10 || jitterMs > 100) {
                peer.healthScore = Math.max(0, peer.healthScore - 5);
            } else if (lossRate < 1 && jitterMs < 30) {
                peer.healthScore = Math.min(100, peer.healthScore + 1);
            }
        } catch (err) {
            // Stats unavailable, don't update
        }
    }

    // ============================================================================
    // PRIVATE: Track Management
    // ============================================================================

    private async updateVideoTrack(peer: P2PPeer, enabled: boolean): Promise<void> {
        if (enabled && this.localVideoStream) {
            const videoTrack = this.localVideoStream.getVideoTracks()[0];
            if (videoTrack) {
                if (peer.videoSender) {
                    await peer.videoSender.replaceTrack(videoTrack);
                } else {
                    peer.videoSender = peer.connection.addTrack(videoTrack, this.localVideoStream);
                    await this.configureVideoSender(peer.videoSender);
                    // Need to renegotiate
                    await this.createAndSendOffer(peer);
                }
            }
        } else if (peer.videoSender) {
            await peer.videoSender.replaceTrack(null);
        }
        peer.isVideoEnabled = enabled;
    }

    private async updateScreenTrack(peer: P2PPeer, enabled: boolean): Promise<void> {
        if (enabled && this.localScreenStream) {
            const screenTrack = this.localScreenStream.getVideoTracks()[0];
            if (screenTrack) {
                if (peer.screenSender) {
                    await peer.screenSender.replaceTrack(screenTrack);
                } else {
                    peer.screenSender = peer.connection.addTrack(screenTrack, this.localScreenStream);
                    await this.createAndSendOffer(peer);
                }
            }
        } else if (peer.screenSender) {
            await peer.screenSender.replaceTrack(null);
        }
        peer.isScreenSharing = enabled;
    }

    private async configureAudioSender(sender: RTCRtpSender | null): Promise<void> {
        if (!sender) return;

        const params = sender.getParameters();
        if (!params.encodings) params.encodings = [{}];

        params.encodings[0].maxBitrate = OPUS_HQ_PARAMS.maxBitrate;
        params.encodings[0].priority = 'high';
        params.encodings[0].networkPriority = 'high';

        try {
            await sender.setParameters(params);
            console.log('[P2P-V2] Audio sender configured for', OPUS_HQ_PARAMS.maxBitrate / 1000, 'kbps');
        } catch (err) {
            console.warn('[P2P-V2] Failed to configure audio sender:', err);
        }
    }

    private async configureVideoSender(sender: RTCRtpSender | null): Promise<void> {
        if (!sender) return;

        const params = sender.getParameters();
        if (!params.encodings) params.encodings = [{}];

        params.encodings[0].maxBitrate = BITRATE_THRESHOLDS.excellent.video;
        params.encodings[0].priority = 'medium';

        try {
            await sender.setParameters(params);
        } catch (err) {
            console.warn('[P2P-V2] Failed to configure video sender:', err);
        }
    }

    // ============================================================================
    // PRIVATE: SDP Optimization
    // ============================================================================

    private optimizeSdp(sdp: string, type: 'offer' | 'answer'): string {
        // 1. Optimize Opus for high quality
        sdp = this.optimizeOpus(sdp);

        // 2. Prioritize UDP over TCP for lower latency
        sdp = this.prioritizeUdp(sdp);

        // 3. Set bandwidth limits
        sdp = this.setBandwidth(sdp);

        return sdp;
    }

    private optimizeOpus(sdp: string): string {
        const opusMatch = sdp.match(/a=rtpmap:(\d+) opus\/48000\/2/);
        if (!opusMatch) return sdp;

        const pt = opusMatch[1];
        const fmtpParams = `maxaveragebitrate=${OPUS_HQ_PARAMS.maxBitrate};` +
            `stereo=${OPUS_HQ_PARAMS.stereo ? 1 : 0};` +
            `sprop-stereo=${OPUS_HQ_PARAMS.stereo ? 1 : 0};` +
            `useinbandfec=${OPUS_HQ_PARAMS.fec ? 1 : 0};` +
            `usedtx=${OPUS_HQ_PARAMS.dtx ? 1 : 0};` +
            `ptime=${OPUS_HQ_PARAMS.ptime}`;

        const fmtpRegex = new RegExp(`a=fmtp:${pt} (.+)`);
        if (fmtpRegex.test(sdp)) {
            sdp = sdp.replace(fmtpRegex, (_, existing) => `a=fmtp:${pt} ${existing};${fmtpParams}`);
        } else {
            sdp = sdp.replace(`a=rtpmap:${pt} opus/48000/2`,
                `a=rtpmap:${pt} opus/48000/2\r\na=fmtp:${pt} ${fmtpParams}`);
        }

        return sdp;
    }

    private prioritizeUdp(sdp: string): string {
        // Move UDP candidates before TCP candidates
        const lines = sdp.split('\r\n');
        const candidates: string[] = [];
        const otherLines: string[] = [];

        for (const line of lines) {
            if (line.startsWith('a=candidate:')) {
                candidates.push(line);
            } else {
                otherLines.push(line);
            }
        }

        // Sort candidates: UDP first, then by priority
        candidates.sort((a, b) => {
            const aIsUdp = a.includes(' udp ') || a.includes(' UDP ');
            const bIsUdp = b.includes(' udp ') || b.includes(' UDP ');
            if (aIsUdp && !bIsUdp) return -1;
            if (!aIsUdp && bIsUdp) return 1;
            return 0;
        });

        // Reconstruct SDP
        const result: string[] = [];
        for (const line of otherLines) {
            result.push(line);
            if (line.startsWith('a=ice-options:')) {
                result.push(...candidates);
            }
        }

        return result.join('\r\n');
    }

    private setBandwidth(sdp: string): string {
        // Set audio bandwidth
        if (!sdp.includes('b=AS:')) {
            sdp = sdp.replace(/m=audio (.+)\r\n/,
                `m=audio $1\r\nb=AS:${Math.ceil(OPUS_HQ_PARAMS.maxBitrate / 1000)}\r\n`);
        }
        return sdp;
    }

    // ============================================================================
    // PRIVATE: Speaking Detection
    // ============================================================================

    private startLocalSpeakingDetection(): void {
        if (!this.audioContext || !this.localAudioStream) return;

        const source = this.audioContext.createMediaStreamSource(this.localAudioStream);
        this.localAnalyser = this.audioContext.createAnalyser();
        this.localAnalyser.fftSize = 256;
        source.connect(this.localAnalyser);
    }

    private setupRemoteSpeakingDetection(peerId: string, stream: MediaStream): void {
        if (!this.audioContext) return;

        const source = this.audioContext.createMediaStreamSource(stream);
        const analyser = this.audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let wasSpeaking = false;
        let speakingFrames = 0;
        let silenceFrames = 0;
        const SPEAKING_THRESHOLD = 25;
        const FRAMES_TO_SPEAK = 3;
        const FRAMES_TO_SILENCE = 10;

        const detect = () => {
            if (!this.isActive || !this.peers.has(peerId)) return;

            analyser.getByteFrequencyData(dataArray);

            // Calculate RMS for better accuracy
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i] * dataArray[i];
            }
            const rms = Math.sqrt(sum / dataArray.length);
            const isSpeaking = rms > SPEAKING_THRESHOLD;

            // Debounce speaking detection
            if (isSpeaking) {
                speakingFrames++;
                silenceFrames = 0;
            } else {
                silenceFrames++;
                speakingFrames = 0;
            }

            const peer = this.peers.get(peerId);
            if (peer) {
                const shouldBeSpeaking = speakingFrames >= FRAMES_TO_SPEAK;
                const shouldBeSilent = silenceFrames >= FRAMES_TO_SILENCE;

                if (shouldBeSpeaking && !wasSpeaking) {
                    wasSpeaking = true;
                    peer.isSpeaking = true;
                    this.config?.onSpeakingChange(peerId, true);
                } else if (shouldBeSilent && wasSpeaking) {
                    wasSpeaking = false;
                    peer.isSpeaking = false;
                    this.config?.onSpeakingChange(peerId, false);
                }
            }

            requestAnimationFrame(detect);
        };

        this.speakingDetectors.set(peerId, detect);
        detect();
    }

    // ============================================================================
    // PRIVATE: Adaptive Bitrate Control
    // ============================================================================

    private startAdaptiveBitrateControl(): void {
        this.adaptiveBitrateInterval = setInterval(async () => {
            // Calculate average quality across all peers
            let totalQuality = 0;
            let peerCount = 0;

            for (const [, peer] of this.peers) {
                const qualityScore = this.qualityToScore(peer.stats.quality);
                totalQuality += qualityScore;
                peerCount++;
            }

            if (peerCount === 0) return;

            const avgQualityScore = totalQuality / peerCount;
            const newQuality = this.scoreToQuality(avgQualityScore);

            if (newQuality !== this.currentQuality) {
                console.log('[P2P-V2] Quality changed:', this.currentQuality, '->', newQuality);
                this.currentQuality = newQuality;
                await this.adjustBitrates(newQuality);
            }
        }, 5000);
    }

    private qualityToScore(quality: ConnectionQuality): number {
        switch (quality) {
            case 'excellent': return 4;
            case 'good': return 3;
            case 'fair': return 2;
            case 'poor': return 1;
        }
    }

    private scoreToQuality(score: number): ConnectionQuality {
        if (score >= 3.5) return 'excellent';
        if (score >= 2.5) return 'good';
        if (score >= 1.5) return 'fair';
        return 'poor';
    }

    private async adjustBitrates(quality: ConnectionQuality): Promise<void> {
        const thresholds = BITRATE_THRESHOLDS[quality];

        for (const [, peer] of this.peers) {
            // Adjust audio
            if (peer.audioSender) {
                const params = peer.audioSender.getParameters();
                if (params.encodings && params.encodings[0]) {
                    params.encodings[0].maxBitrate = thresholds.audio;
                    try {
                        await peer.audioSender.setParameters(params);
                    } catch (err) { /* ignore */ }
                }
            }

            // Adjust video
            if (peer.videoSender) {
                const params = peer.videoSender.getParameters();
                if (params.encodings && params.encodings[0]) {
                    params.encodings[0].maxBitrate = thresholds.video;
                    try {
                        await peer.videoSender.setParameters(params);
                    } catch (err) { /* ignore */ }
                }
            }
        }

        console.log(`[P2P-V2] Bitrates adjusted to ${quality}: audio=${thresholds.audio / 1000}kbps, video=${thresholds.video / 1000}kbps`);
    }

    // ============================================================================
    // PRIVATE: Stats Monitoring
    // ============================================================================

    private startStatsMonitoring(): void {
        this.statsInterval = setInterval(async () => {
            for (const [peerId, peer] of this.peers) {
                try {
                    const stats = await this.qualityMonitor.getStats(peer.connection);
                    peer.stats = stats;
                    this.config?.onStatsUpdate(peerId, stats);
                } catch (err) {
                    // Ignore stats errors
                }
            }
        }, 2000);
    }
}

// ============================================================================
// SINGLETON
// ============================================================================

let p2pEngineInstance: P2PVoiceEngine | null = null;

export function getP2PVoiceEngine(): P2PVoiceEngine {
    if (!p2pEngineInstance) {
        p2pEngineInstance = new P2PVoiceEngine();
    }
    return p2pEngineInstance;
}
