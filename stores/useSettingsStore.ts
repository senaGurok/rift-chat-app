// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { UserSettings, Keybind } from '../types';

// Default Values
const DEFAULT_KEYBINDS: Keybind[] = [
  { id: '1', action: 'Bas Konuş (PTT)', keys: ['Mouse 4'], isDefault: true },
  { id: '2', action: 'Mikrofonu Sustur', keys: ['Control', 'Shift', 'M'], isDefault: true },
  { id: '3', action: 'Sağırlaştır (Deafen)', keys: ['Control', 'Shift', 'D'], isDefault: true },
  { id: '4', action: 'Ayarları Aç', keys: ['Control', ','], isDefault: true },
  { id: '5', action: 'Hızlı Geçiş (Switcher)', keys: ['Control', 'k'], isDefault: true },
];

const DEFAULT_SETTINGS: UserSettings = {
  privacy: {
    dmScanLevel: 'safe',
    allowServerDMs: true,
    enableAgeGated: true,
    discovery: {
      everyone: true,
      friendsOfFriends: true,
      serverMembers: true,
    },
  },
  notifications: {
    desktop: true,
    badges: true,
    taskbarFlash: true,
    sounds: {
      message: true,
      ptt: false,
      userJoin: true,
      mute: true,
    },
    email: {
      communication: false,
      social: true,
    },
    mobilePush: true,
  },
  advanced: {
    hardwareAcceleration: true,
    reducedMotion: false,
    developerMode: false,
  },
  keybinds: DEFAULT_KEYBINDS
};

// Flattened Interface for Store
interface SettingsState extends UserSettings {
  isLoading: boolean;
  
  // Actions
  loadSettings: () => Promise<void>;
  updatePrivacy: (settings: Partial<UserSettings['privacy']>) => void;
  updateDiscovery: (settings: Partial<UserSettings['privacy']['discovery']>) => void;
  updateNotifications: (settings: Partial<UserSettings['notifications']>) => void;
  updateSoundSettings: (settings: Partial<UserSettings['notifications']['sounds']>) => void;
  updateAdvanced: (settings: Partial<UserSettings['advanced']>) => void;
  
  addKeybind: (keybind: Keybind) => void;
  removeKeybind: (id: string) => void;
  resetKeybinds: () => void;
}

// Helper to deep merge and save to DB
const saveToDb = async (newState: UserSettings) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('profiles')
    .update({ settings: newState })
    .eq('id', user.id);

  if (error) {
    console.error('Failed to save settings:', error);
  }
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  isLoading: false,

  loadSettings: async () => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        set({ isLoading: false });
        return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('settings')
      .eq('id', user.id)
      .single();

    if (data && data.settings) {
      // Deep merge with defaults to ensure all keys exist (in case of schema updates)
      const mergedSettings: UserSettings = {
        privacy: { ...DEFAULT_SETTINGS.privacy, ...data.settings.privacy },
        notifications: { ...DEFAULT_SETTINGS.notifications, ...data.settings.notifications },
        advanced: { ...DEFAULT_SETTINGS.advanced, ...data.settings.advanced },
        keybinds: data.settings.keybinds || DEFAULT_KEYBINDS
      };
      
      set(mergedSettings);
      
      // Apply side effects
      if (mergedSettings.advanced.reducedMotion) {
        document.documentElement.classList.add('reduce-motion');
      } else {
        document.documentElement.classList.remove('reduce-motion');
      }
    }
    set({ isLoading: false });
  },

  updatePrivacy: (settings) => {
    set((state) => {
      const newPrivacy = { ...state.privacy, ...settings };
      const newState = { ...state, privacy: newPrivacy };
      saveToDb(newState); // Fire and forget
      return { privacy: newPrivacy };
    });
  },

  updateDiscovery: (settings) => {
    set((state) => {
      const newDiscovery = { ...state.privacy.discovery, ...settings };
      const newPrivacy = { ...state.privacy, discovery: newDiscovery };
      const newState = { ...state, privacy: newPrivacy };
      saveToDb(newState);
      return { privacy: newPrivacy };
    });
  },

  updateNotifications: (settings) => {
    set((state) => {
      const newNotifs = { ...state.notifications, ...settings };
      const newState = { ...state, notifications: newNotifs };
      saveToDb(newState);
      return { notifications: newNotifs };
    });
  },

  updateSoundSettings: (settings) => {
    set((state) => {
      const newSounds = { ...state.notifications.sounds, ...settings };
      const newNotifs = { ...state.notifications, sounds: newSounds };
      const newState = { ...state, notifications: newNotifs };
      saveToDb(newState);
      return { notifications: newNotifs };
    });
  },

  updateAdvanced: (settings) => {
    set((state) => {
      const newAdvanced = { ...state.advanced, ...settings };
      const newState = { ...state, advanced: newAdvanced };
      
      // Side Effects
      if (settings.reducedMotion !== undefined) {
        if (settings.reducedMotion) document.documentElement.classList.add('reduce-motion');
        else document.documentElement.classList.remove('reduce-motion');
      }

      saveToDb(newState);
      return { advanced: newAdvanced };
    });
  },

  addKeybind: (keybind) => {
    set((state) => {
      const newKeybinds = [...state.keybinds, keybind];
      const newState = { ...state, keybinds: newKeybinds };
      saveToDb(newState);
      return { keybinds: newKeybinds };
    });
  },

  removeKeybind: (id) => {
    set((state) => {
      const newKeybinds = state.keybinds.filter((k) => k.id !== id);
      const newState = { ...state, keybinds: newKeybinds };
      saveToDb(newState);
      return { keybinds: newKeybinds };
    });
  },

  resetKeybinds: () => {
    set((state) => {
      const newState = { ...state, keybinds: DEFAULT_KEYBINDS };
      saveToDb(newState);
      return { keybinds: DEFAULT_KEYBINDS };
    });
  }
}));