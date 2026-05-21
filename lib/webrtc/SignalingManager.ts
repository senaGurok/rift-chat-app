// RISK: 🟢 LOW
// Signaling Manager - Supabase Realtime based WebRTC signaling
// Handles offer/answer/ICE candidate exchange for P2P connections

import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../supabase';

export interface SignalingMessage {
    type: 'join' | 'leave' | 'offer' | 'answer' | 'ice-candidate' | 'mode-change';
    senderId: string;
    senderName: string;
    targetId?: string; // Optional, for direct messages
    payload?: any;
}

export interface SignalingConfig {
    roomId: string;
    userId: string;
    username: string;
    isAdmin?: boolean;  // Only admin can change room mode
    initialRoomMode?: 'p2p' | 'livekit' | 'auto';  // Mode to set if first joiner
    onPeerJoined: (peerId: string, username: string) => void;
    onPeerLeft: (peerId: string) => void;
    onOffer: (peerId: string, username: string, offer: RTCSessionDescriptionInit) => void;
    onAnswer: (peerId: string, answer: RTCSessionDescriptionInit) => void;
    onIceCandidate: (peerId: string, candidate: RTCIceCandidateInit) => void;
    onModeChange?: (newMode: 'p2p' | 'livekit', initiatorId: string) => void;
    onRoomModeDetected?: (mode: 'p2p' | 'livekit') => void;  // Called when joining existing room
    onError: (error: Error) => void;
}

export class SignalingManager {
    private channel: RealtimeChannel | null = null;
    private config: SignalingConfig | null = null;
    private connectedPeers: Set<string> = new Set();
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private currentRoomMode: 'p2p' | 'livekit' | null = null;
    private roomModeDetected = false;

    /**
     * Connect to the signaling channel
     */
    public connect(config: SignalingConfig): void {
        this.config = config;
        this.roomModeDetected = false;

        const channelName = `voice:${config.roomId}`;
        console.log('[Signaling] Connecting to channel:', channelName);

        this.channel = supabase.channel(channelName, {
            config: {
                broadcast: { self: false }, // Don't receive our own messages
                presence: { key: config.userId }
            }
        });

        // Handle presence sync (who's in the room)
        this.channel.on('presence', { event: 'sync' }, () => {
            const state = this.channel!.presenceState();
            const peerIds = Object.keys(state).filter(id => id !== config.userId);

            // Detect room mode from existing peers (only once on join)
            if (!this.roomModeDetected && peerIds.length > 0) {
                for (const peerId of peerIds) {
                    const peerData = state[peerId][0] as any;
                    if (peerData?.roomMode && (peerData.roomMode === 'p2p' || peerData.roomMode === 'livekit')) {
                        this.currentRoomMode = peerData.roomMode;
                        this.roomModeDetected = true;
                        console.log('[Signaling] Room mode detected from presence:', this.currentRoomMode);
                        config.onRoomModeDetected?.(this.currentRoomMode);
                        break;
                    }
                }
            }

            // Detect new peers
            peerIds.forEach(peerId => {
                if (!this.connectedPeers.has(peerId)) {
                    this.connectedPeers.add(peerId);
                    const peerData = state[peerId][0] as any;
                    config.onPeerJoined(peerId, peerData?.username || 'Unknown');
                }
            });

            // Detect left peers
            this.connectedPeers.forEach(peerId => {
                if (!peerIds.includes(peerId)) {
                    this.connectedPeers.delete(peerId);
                    config.onPeerLeft(peerId);
                }
            });
        });

        // Handle presence join
        this.channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
            if (key !== config.userId && !this.connectedPeers.has(key)) {
                this.connectedPeers.add(key);
                const userData = newPresences[0] as any;
                config.onPeerJoined(key, userData?.username || 'Unknown');
            }
        });

        // Handle presence leave
        this.channel.on('presence', { event: 'leave' }, ({ key }) => {
            if (this.connectedPeers.has(key)) {
                this.connectedPeers.delete(key);
                config.onPeerLeft(key);
            }
        });

        // Handle broadcast messages (offers, answers, ICE candidates, mode changes)
        this.channel.on('broadcast', { event: 'signaling' }, ({ payload }) => {
            const msg = payload as SignalingMessage;

            // Mode changes go to everyone except sender
            if (msg.type === 'mode-change' && msg.senderId !== config.userId) {
                console.log('[Signaling] Received mode change from:', msg.senderId, '->', msg.payload);
                config.onModeChange?.(msg.payload, msg.senderId);
                return;
            }

            // Ignore messages not meant for us
            if (msg.targetId && msg.targetId !== config.userId) return;
            if (msg.senderId === config.userId) return;

            switch (msg.type) {
                case 'offer':
                    config.onOffer(msg.senderId, msg.senderName, msg.payload);
                    break;
                case 'answer':
                    config.onAnswer(msg.senderId, msg.payload);
                    break;
                case 'ice-candidate':
                    config.onIceCandidate(msg.senderId, msg.payload);
                    break;
            }
        });

        // Subscribe and track presence
        this.channel.subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                console.log('[Signaling] Subscribed to channel');

                // Check if we're first joiner (no peers = we set the mode)
                const state = this.channel!.presenceState();
                const peerIds = Object.keys(state).filter(id => id !== config.userId);

                let modeToSet: 'p2p' | 'livekit' | null = null;
                if (peerIds.length === 0) {
                    // First joiner - we decide the mode
                    if (config.initialRoomMode === 'p2p') {
                        modeToSet = 'p2p';
                    } else if (config.initialRoomMode === 'livekit') {
                        modeToSet = 'livekit';
                    } else {
                        modeToSet = 'livekit'; // Default to LiveKit for auto
                    }
                    this.currentRoomMode = modeToSet;
                    this.roomModeDetected = true;
                    console.log('[Signaling] First joiner - setting room mode:', modeToSet);
                }

                // Track our presence with room mode
                await this.channel!.track({
                    username: config.username,
                    roomMode: this.currentRoomMode,
                    isAdmin: config.isAdmin || false,
                    joinedAt: new Date().toISOString()
                });

                // Start heartbeat to maintain presence
                this.startHeartbeat();
            } else if (status === 'TIMED_OUT' || status === 'CHANNEL_ERROR') {
                console.error('[Signaling] Channel error:', status);
                config.onError(new Error(`Signaling channel error: ${status}`));
            }
        });
    }

    /**
     * Disconnect from the signaling channel
     */
    public disconnect(): void {
        console.log('[Signaling] Disconnecting from channel');

        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }

        if (this.channel) {
            // IMPORTANT: Untrack before unsubscribe to notify other peers that we left
            this.channel.untrack();
            this.channel.unsubscribe();
            supabase.removeChannel(this.channel);
            this.channel = null;
        }

        this.connectedPeers.clear();
        this.config = null;
    }

    /**
     * Send an offer to a specific peer
     */
    public sendOffer(targetId: string, offer: RTCSessionDescriptionInit): void {
        this.broadcast({
            type: 'offer',
            senderId: this.config!.userId,
            senderName: this.config!.username,
            targetId,
            payload: offer
        });
    }

    /**
     * Send an answer to a specific peer
     */
    public sendAnswer(targetId: string, answer: RTCSessionDescriptionInit): void {
        this.broadcast({
            type: 'answer',
            senderId: this.config!.userId,
            senderName: this.config!.username,
            targetId,
            payload: answer
        });
    }

    /**
     * Send an ICE candidate to a specific peer
     */
    public sendIceCandidate(targetId: string, candidate: RTCIceCandidateInit): void {
        this.broadcast({
            type: 'ice-candidate',
            senderId: this.config!.userId,
            senderName: this.config!.username,
            targetId,
            payload: candidate
        });
    }

    /**
     * Broadcast a mode change to all participants in the room
     */
    public sendModeChange(newMode: 'p2p' | 'livekit'): void {
        console.log('[Signaling] Broadcasting mode change:', newMode);
        this.broadcast({
            type: 'mode-change',
            senderId: this.config!.userId,
            senderName: this.config!.username,
            payload: newMode
        });
    }

    /**
     * Get list of connected peers
     */
    public getConnectedPeers(): string[] {
        return Array.from(this.connectedPeers);
    }

    /**
     * Get current room mode
     */
    public getRoomMode(): 'p2p' | 'livekit' | null {
        return this.currentRoomMode;
    }

    /**
     * Set room mode (admin only) - updates presence for all to see
     */
    public async setRoomMode(newMode: 'p2p' | 'livekit'): Promise<void> {
        if (!this.config?.isAdmin) {
            console.warn('[Signaling] Cannot set room mode: not admin');
            return;
        }

        this.currentRoomMode = newMode;
        console.log('[Signaling] Admin setting room mode:', newMode);

        // Update our presence with new room mode
        if (this.channel && this.config) {
            await this.channel.track({
                username: this.config.username,
                roomMode: newMode,
                isAdmin: true,
                lastSeen: new Date().toISOString()
            });
        }
    }

    private broadcast(message: SignalingMessage): void {
        if (!this.channel) {
            console.warn('[Signaling] Cannot broadcast: not connected');
            return;
        }

        this.channel.send({
            type: 'broadcast',
            event: 'signaling',
            payload: message
        });
    }

    private startHeartbeat(): void {
        // Send presence heartbeat every 30 seconds to keep connection alive
        this.heartbeatInterval = setInterval(async () => {
            if (this.channel && this.config) {
                await this.channel.track({
                    username: this.config.username,
                    roomMode: this.currentRoomMode,
                    isAdmin: this.config.isAdmin || false,
                    lastSeen: new Date().toISOString()
                });
            }
        }, 30000);
    }
}
