// RISK: 🟢 LOW - Fixed for production
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string;
  duration: number;
  requestedBy: string;
}

interface PlayerUpdatePayload {
  isPlaying: boolean;
  currentTrack: Track | null;
  progress: number;
}

interface QueueUpdatePayload {
  queue: Track[];
}

type BroadcastPayload = PlayerUpdatePayload | QueueUpdatePayload;

interface MusicState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  progress: number;
  isExpanded: boolean;
  searchResults: Track[];
  activeChannelId: string | null;

  // Actions
  initializeSync: (channelId: string) => void;
  broadcastState: (event: string, payload: BroadcastPayload) => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (vol: number) => void;
  seek: (time: number) => void;
  toggleExpand: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  searchTracks: (query: string) => void;
  clearSearch: () => void;
  syncProgress: (time: number) => void;
}

// Demo tracks with royalty-free audio
const DEMO_TRACKS: Track[] = [
  {
    id: 'm1',
    title: 'Cyberpunk City',
    artist: 'Rift Originals',
    coverUrl: 'https://images.unsplash.com/photo-1614726365723-49cfae967b0d?auto=format&fit=crop&w=300&q=80',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2232930777.mp3',
    duration: 165,
    requestedBy: ''
  },
  {
    id: 'm2',
    title: 'Lofi Study Beat',
    artist: 'Chillhop',
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=300&q=80',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3',
    duration: 142,
    requestedBy: ''
  },
  {
    id: 'm3',
    title: 'Epic Trailer',
    artist: 'Cinematic',
    coverUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e63?auto=format&fit=crop&w=300&q=80',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_362227d825.mp3',
    duration: 128,
    requestedBy: ''
  },
];

export const useMusicStore = create<MusicState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  volume: 75,
  progress: 0,
  isExpanded: false,
  searchResults: [],
  activeChannelId: null,

  initializeSync: (channelId) => {
    set({ activeChannelId: channelId });

    const channel = supabase.channel(`music:${channelId}`);

    channel.on('broadcast', { event: 'player_update' }, (payload) => {
      const data = payload.payload as PlayerUpdatePayload;
      set({
        currentTrack: data.currentTrack,
        isPlaying: data.isPlaying,
        progress: Math.abs(data.progress - get().progress) > 2 ? data.progress : get().progress
      });
    }).on('broadcast', { event: 'queue_update' }, (payload) => {
      const data = payload.payload as QueueUpdatePayload;
      set({ queue: data.queue });
    }).subscribe();
  },

  broadcastState: (event: string, payload: BroadcastPayload) => {
    const { activeChannelId } = get();
    if (activeChannelId) {
      supabase.channel(`music:${activeChannelId}`).send({
        type: 'broadcast',
        event: event,
        payload: payload
      });
    }
  },

  play: () => {
    set({ isPlaying: true });
    get().broadcastState('player_update', {
      isPlaying: true,
      currentTrack: get().currentTrack,
      progress: get().progress
    });
  },

  pause: () => {
    set({ isPlaying: false });
    get().broadcastState('player_update', {
      isPlaying: false,
      currentTrack: get().currentTrack,
      progress: get().progress
    });
  },

  next: () => {
    const state = get();
    if (state.queue.length === 0) {
      set({ isPlaying: false, progress: 0, currentTrack: null });
      state.broadcastState('player_update', {
        isPlaying: false,
        currentTrack: null,
        progress: 0
      });
      return;
    }
    const nextTrack = state.queue[0];
    const newQueue = state.queue.slice(1);

    set({ currentTrack: nextTrack, queue: newQueue, progress: 0, isPlaying: true });
    state.broadcastState('player_update', {
      isPlaying: true,
      currentTrack: nextTrack,
      progress: 0
    });
    state.broadcastState('queue_update', { queue: newQueue });
  },

  prev: () => {
    set({ progress: 0 });
    get().broadcastState('player_update', {
      isPlaying: true,
      currentTrack: get().currentTrack,
      progress: 0
    });
  },

  setVolume: (volume) => set({ volume }),

  seek: (time) => {
    set({ progress: time });
    get().broadcastState('player_update', {
      isPlaying: get().isPlaying,
      currentTrack: get().currentTrack,
      progress: time
    });
  },

  syncProgress: (time) => set({ progress: time }),

  toggleExpand: () => set((state) => ({ isExpanded: !state.isExpanded })),

  addToQueue: (track) => {
    const state = get();
    const newQueue = [...state.queue, { ...track, id: `q-${Date.now()}`, requestedBy: 'Siz' }];
    set({ queue: newQueue });

    if (!state.currentTrack) {
      get().next();
    } else {
      state.broadcastState('queue_update', { queue: newQueue });
    }
    set({ searchResults: [] });
  },

  removeFromQueue: (trackId) => {
    const state = get();
    const newQueue = state.queue.filter(t => t.id !== trackId);
    set({ queue: newQueue });
    state.broadcastState('queue_update', { queue: newQueue });
  },

  searchTracks: (query) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    const results = DEMO_TRACKS.filter(t =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.artist.toLowerCase().includes(query.toLowerCase())
    );
    set({ searchResults: results });
  },

  clearSearch: () => set({ searchResults: [] })
}));