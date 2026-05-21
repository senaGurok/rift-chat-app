// RISK: 🟡 MEDIUM
// Hybrid Voice Store - Integrates P2P and LiveKit for optimal voice experience
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserStatus, RiftTier } from '../types';
import { useAchievementStore } from './useAchievementStore';
import {
  Room,
  RoomEvent,
  VideoPresets,
  Track,
  LocalTrackPublication,
} from 'livekit-client';
import {
  HybridVoiceOrchestrator,
  getHybridVoiceOrchestrator,
  VoiceMode,
  VoiceParticipantInfo
} from '../lib/voice/HybridVoiceOrchestrator';
import { ConnectionQuality } from '../lib/webrtc/ConnectionQualityMonitor';

export interface VoiceParticipant {
  id: string;
  sid: string;
  user: User;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  cameraOn: boolean;
  screenShareOn: boolean;
  videoTrack?: Track;
  audioTrack?: Track;
  screenShareTrack?: Track;
  isLocal: boolean;
  connectionQuality?: ConnectionQuality;
}

export type VoiceEffectType = 'none' | 'robot' | 'radio' | 'echo' | 'alien';

// EQ Types
export interface EqPreset {
  id: string;
  name: string;
  gains: number[]; // 10 bands
}

export const EQ_PRESETS: EqPreset[] = [
  { id: 'flat', name: 'Doğal (Flat)', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'broadcast', name: 'Yayıncı (Broadcast)', gains: [3, 4, 3, 0, -2, 0, 2, 4, 5, 4] },
  { id: 'warm', name: 'Sıcak (Warm)', gains: [4, 5, 3, 2, 0, -1, -2, -2, -3, -4] },
  { id: 'clarity', name: 'Netlik (Vocal)', gains: [-4, -3, -2, 0, 0, 2, 4, 5, 4, 2] },
  { id: 'gaming', name: 'FPS (Gaming)', gains: [2, 1, 0, -2, -4, -2, 0, 3, 5, 6] },
  { id: 'bass', name: 'Bass Boost', gains: [6, 8, 5, 2, 0, 0, 0, 0, 0, 0] }
];

interface AudioSettings {
  inputDeviceId: string;
  outputDeviceId: string;
  videoDeviceId: string;
  inputVolume: number;
  outputVolume: number;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
  highPassFilter: boolean;
  stereoMode: boolean;
  voiceEffect: VoiceEffectType;
  eqEnabled: boolean;
  eqGains: number[];
  eqPresetId: string;
  reverbEnabled: boolean;
  reverbMix: number;
  spatialPan: number;
}

interface ScreenShareConfig {
  resolution: '720p' | '1080p' | '4k';
  fps: 30 | 60;
}

interface VoiceState {
  currentChannelId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;

  // Hybrid Mode
  voiceMode: VoiceMode;
  orchestrator: HybridVoiceOrchestrator | null;

  // Legacy LiveKit room (for screen share etc)
  room: Room | null;
  participants: VoiceParticipant[];

  // Local State
  isMuted: boolean;
  isDeafened: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;

  // Settings
  settings: AudioSettings;
  screenShareConfig: ScreenShareConfig;

  // UI State
  activeScreenShareId: string | null;
  isDeviceSettingsOpen: boolean;
  isVoiceFXOpen: boolean;
  connectionQuality: { ping: number; packetLoss: number; quality: ConnectionQuality };

  // Soundboard State
  lastPlayedSound: { id: string; timestamp: number } | null;

  // Timers
  voiceTimer: ReturnType<typeof setInterval> | null;

  // Actions
  joinChannel: (channelId: string, user: User) => Promise<void>;
  leaveChannel: () => void;
  toggleMute: () => Promise<void>;
  toggleDeafen: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  toggleScreenShare: (config?: ScreenShareConfig) => Promise<void>;
  startScreenShare: (stream: MediaStream, config: ScreenShareConfig) => Promise<void>;
  stopScreenShare: () => Promise<void>;

  updateSettings: (settings: Partial<AudioSettings>) => void;
  setVoiceEffect: (effect: VoiceEffectType) => void;

  // EQ Actions
  setEqGain: (index: number, value: number) => void;
  setEqPreset: (presetId: string) => void;

  openDeviceSettings: () => void;
  closeDeviceSettings: () => void;
  toggleVoiceFX: () => void;
  playSound: (soundId: string) => void;

  // Admin: Manual mode switching
  setPreferredMode: (mode: 'p2p' | 'livekit' | 'auto') => Promise<void>;
  preferredMode: 'p2p' | 'livekit' | 'auto';
}

const DEFAULT_SETTINGS: AudioSettings = {
  inputDeviceId: 'default',
  outputDeviceId: 'default',
  videoDeviceId: 'default',
  inputVolume: 100,
  outputVolume: 100,
  noiseSuppression: true,
  echoCancellation: false,
  autoGainControl: true,
  highPassFilter: true,
  stereoMode: false,
  voiceEffect: 'none',
  eqEnabled: true,
  eqGains: EQ_PRESETS[0].gains,
  eqPresetId: 'flat',
  reverbEnabled: false,
  reverbMix: 30,
  spatialPan: 0
};

// Soundboard Assets
const SOUND_ASSETS: Record<string, string> = {
  'horn': 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_c6ccf3232f.mp3',
  'cricket': 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_c8c8a73467.mp3',
  'vine': 'https://www.myinstants.com/media/sounds/vine-boom.mp3',
  'uwu': 'https://www.myinstants.com/media/sounds/uwu.mp3',
  'ding': 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3',
  'bruh': 'https://www.myinstants.com/media/sounds/movie_1.mp3'
};

// Helper: Convert VoiceParticipantInfo to VoiceParticipant
const mapParticipantInfo = (info: VoiceParticipantInfo, localUser: User | null): VoiceParticipant => ({
  id: info.id,
  sid: info.id,
  user: info.isLocal && localUser ? localUser : {
    id: info.id,
    username: info.username,
    discriminator: '0000',
    avatarUrl: info.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${info.id}`,
    status: UserStatus.ONLINE,
    tier: RiftTier.STANDARD,
    email: '',
    createdAt: '',
    coins: 0
  },
  isMuted: info.isMuted,
  isDeafened: info.isDeafened,
  isSpeaking: info.isSpeaking,
  audioLevel: info.audioLevel,
  cameraOn: false,
  screenShareOn: false,
  isLocal: info.isLocal,
  connectionQuality: info.connectionQuality
});

export const useVoiceStore = create<VoiceState>()(
  persist(
    (set, get) => ({
      currentChannelId: null,
      isConnected: false,
      isConnecting: false,
      error: null,

      voiceMode: 'disconnected',
      orchestrator: null,
      room: null,
      participants: [],

      isMuted: false,
      isDeafened: false,
      isCameraOn: false,
      isScreenSharing: false,

      settings: DEFAULT_SETTINGS,
      screenShareConfig: { resolution: '720p', fps: 30 },

      activeScreenShareId: null,
      isDeviceSettingsOpen: false,
      isVoiceFXOpen: false,
      connectionQuality: { ping: 0, packetLoss: 0, quality: 'excellent' },
      lastPlayedSound: null,
      voiceTimer: null,
      preferredMode: 'livekit' as const,

      joinChannel: async (channelId, user) => {
        const state = get();
        if (state.currentChannelId === channelId && state.isConnected) return;

        // Clean up existing connection
        if (state.orchestrator) {
          await state.orchestrator.leave();
        }

        set({ isConnecting: true, error: null });

        // Start voice time tracking
        const timer = setInterval(() => {
          if (get().isConnected) {
            useAchievementStore.getState().incrementStat('voice_minutes', 1);
          }
        }, 60000);
        set({ voiceTimer: timer });

        try {
          // Create hybrid orchestrator
          const orchestrator = getHybridVoiceOrchestrator({
            p2pThreshold: 3,
            transitionDelay: 2000,
            fallbackOnPoorQuality: true
          });

          // Check if user is admin (xstana)
          const isAdmin = user.username === 'xstana' || user.displayName === 'xstana';

          // Join with hybrid system
          await orchestrator.join(channelId, user, {
            onModeChange: (mode) => {
              console.log('[VoiceStore] Mode changed:', mode);
              set({ voiceMode: mode });
            },

            onParticipantsChange: (participants) => {
              const mappedParticipants = participants.map(p => mapParticipantInfo(p, user));
              set({ participants: mappedParticipants });
            },

            onError: (error) => {
              console.error('[VoiceStore] Error:', error);
              set({ error: error.message });
            },

            onConnectionQualityChange: (quality) => {
              set(state => ({
                connectionQuality: { ...state.connectionQuality, quality }
              }));
            }
          }, { isAdmin });

          set({
            orchestrator,
            isConnected: true,
            isConnecting: false,
            currentChannelId: channelId,
            voiceMode: orchestrator.getMode()
          });

          console.log('[VoiceStore] Joined channel:', channelId, 'Mode:', orchestrator.getMode());

        } catch (err: any) {
          console.error('[VoiceStore] Failed to join:', err);
          set({ error: err.message || 'Bağlantı hatası', isConnecting: false });

          if (get().voiceTimer) {
            clearInterval(get().voiceTimer!);
            set({ voiceTimer: null });
          }
        }
      },

      leaveChannel: async () => {
        const { orchestrator, voiceTimer } = get();

        if (voiceTimer) {
          clearInterval(voiceTimer);
          set({ voiceTimer: null });
        }

        if (orchestrator) {
          await orchestrator.leave();
        }

        set({
          orchestrator: null,
          room: null,
          isConnected: false,
          currentChannelId: null,
          participants: [],
          activeScreenShareId: null,
          isScreenSharing: false,
          isCameraOn: false,
          voiceMode: 'disconnected'
        });
      },

      toggleMute: async () => {
        const { orchestrator, isMuted } = get();
        if (orchestrator) {
          orchestrator.setMuted(!isMuted);
        }
        set({ isMuted: !isMuted });
      },

      toggleDeafen: async () => {
        const { orchestrator, isDeafened } = get();
        if (orchestrator) {
          orchestrator.setDeafened(!isDeafened);
        }
        set({ isDeafened: !isDeafened });
      },

      toggleCamera: async () => {
        const { room, isCameraOn, settings } = get();
        if (room) {
          await room.localParticipant.setCameraEnabled(!isCameraOn, {
            deviceId: settings.videoDeviceId !== 'default' ? settings.videoDeviceId : undefined
          });
        }
        set({ isCameraOn: !isCameraOn });
      },

      toggleScreenShare: async (config) => {
        const { isScreenSharing } = get();
        if (isScreenSharing) {
          await get().stopScreenShare();
        } else {
          console.warn("Use startScreenShare with a stream");
        }
      },

      startScreenShare: async (stream, config) => {
        const { room } = get();
        if (room && stream) {
          const videoTrack = stream.getVideoTracks()[0];
          if (videoTrack) {
            await room.localParticipant.publishTrack(videoTrack, {
              name: 'screen_share',
              source: Track.Source.ScreenShare,
            });
            set({ isScreenSharing: true, screenShareConfig: config });
          }
        }
      },

      stopScreenShare: async () => {
        const { room } = get();
        if (room) {
          const tracks = Array.from(room.localParticipant.trackPublications.values()) as LocalTrackPublication[];
          const screenTrack = tracks.find(pub => pub.source === Track.Source.ScreenShare);

          if (screenTrack && screenTrack.track) {
            await room.localParticipant.unpublishTrack(screenTrack.track);
            screenTrack.track.stop();
          }
          set({ isScreenSharing: false });
        }
      },

      updateSettings: async (newSettings) => {
        const { room, isMuted, isCameraOn, settings: oldSettings } = get();
        const mergedSettings = { ...oldSettings, ...newSettings };
        set({ settings: mergedSettings });

        if (room) {
          if (newSettings.inputDeviceId && newSettings.inputDeviceId !== oldSettings.inputDeviceId && !isMuted) {
            await room.switchActiveDevice('audioinput', newSettings.inputDeviceId);
          }
          if (newSettings.videoDeviceId && newSettings.videoDeviceId !== oldSettings.videoDeviceId && isCameraOn) {
            await room.switchActiveDevice('videoinput', newSettings.videoDeviceId);
          }
        }
      },

      setVoiceEffect: (effect) => set((state) => ({
        settings: { ...state.settings, voiceEffect: effect }
      })),

      setEqGain: (index, value) => set((state) => {
        const newGains = [...state.settings.eqGains];
        newGains[index] = value;
        return {
          settings: { ...state.settings, eqGains: newGains, eqPresetId: 'custom' }
        };
      }),

      setEqPreset: (presetId) => {
        const preset = EQ_PRESETS.find(p => p.id === presetId);
        if (preset) {
          set((state) => ({
            settings: { ...state.settings, eqGains: [...preset.gains], eqPresetId: presetId }
          }));
        }
      },

      openDeviceSettings: () => set({ isDeviceSettingsOpen: true }),
      closeDeviceSettings: () => set({ isDeviceSettingsOpen: false }),
      toggleVoiceFX: () => set((state) => ({ isVoiceFXOpen: !state.isVoiceFXOpen })),

      playSound: (soundId) => {
        const { room, settings } = get();
        const audio = new Audio(SOUND_ASSETS[soundId]);
        audio.volume = settings.outputVolume / 100;
        audio.play().catch(e => console.warn("Local play failed", e));
        set({ lastPlayedSound: { id: soundId, timestamp: Date.now() } });

        if (room) {
          const encoder = new TextEncoder();
          const data = JSON.stringify({ type: 'SOUNDBOARD', soundId });
          room.localParticipant.publishData(encoder.encode(data), { reliable: true });
        }
      },

      // Admin: Manual mode switching
      setPreferredMode: async (mode) => {
        const { orchestrator, isConnected, currentChannelId } = get();

        set({ preferredMode: mode });
        console.log('[VoiceStore] Preferred mode set to:', mode);

        // If connected, force transition to the new mode
        if (isConnected && orchestrator && currentChannelId) {
          try {
            if (mode === 'p2p') {
              console.log('[VoiceStore] Admin forcing P2P mode');
              await orchestrator.forceMode('p2p');
            } else if (mode === 'livekit') {
              console.log('[VoiceStore] Admin forcing LiveKit mode');
              await orchestrator.forceMode('livekit');
            }
            // 'auto' mode will let the orchestrator decide based on participant count
          } catch (err) {
            console.error('[VoiceStore] Mode switch failed:', err);
          }
        }
      },
    }),
    {
      name: 'rift-voice-store',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);