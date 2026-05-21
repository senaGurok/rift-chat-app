// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppNotification } from './useNotificationStore';

export type FocusMode = 'normal' | 'work' | 'game' | 'sleep';

interface SmartNotificationState {
  focusMode: FocusMode;
  mutedChannels: string[];
  mutedServers: string[];
  priorityKeywords: string[];
  
  // Grouped Notifications
  notificationGroups: Record<string, AppNotification[]>; // key: channelId or userId

  // Actions
  setFocusMode: (mode: FocusMode) => void;
  toggleMuteChannel: (channelId: string) => void;
  toggleMuteServer: (serverId: string) => void;
  addKeyword: (keyword: string) => void;
  removeKeyword: (keyword: string) => void;
  
  shouldNotify: (notification: AppNotification) => boolean;
  groupNotification: (notification: AppNotification) => void;
  clearGroup: (groupId: string) => void;
}

export const useSmartNotifications = create<SmartNotificationState>()(
  persist(
    (set, get) => ({
      focusMode: 'normal',
      mutedChannels: [],
      mutedServers: [],
      priorityKeywords: ['acil', 'önemli', 'mod', 'admin'],
      notificationGroups: {},

      setFocusMode: (mode) => set({ focusMode: mode }),
      
      toggleMuteChannel: (channelId) => set(state => {
        const isMuted = state.mutedChannels.includes(channelId);
        return { 
          mutedChannels: isMuted 
            ? state.mutedChannels.filter(id => id !== channelId) 
            : [...state.mutedChannels, channelId] 
        };
      }),

      toggleMuteServer: (serverId) => set(state => {
        const isMuted = state.mutedServers.includes(serverId);
        return { 
          mutedServers: isMuted 
            ? state.mutedServers.filter(id => id !== serverId) 
            : [...state.mutedServers, serverId] 
        };
      }),

      addKeyword: (kw) => set(state => ({ priorityKeywords: [...state.priorityKeywords, kw] })),
      removeKeyword: (kw) => set(state => ({ priorityKeywords: state.priorityKeywords.filter(k => k !== kw) })),

      shouldNotify: (n) => {
        const state = get();
        
        // 1. Check Keywords (Always notify if priority keyword found)
        if (n.text && state.priorityKeywords.some(kw => n.text.toLowerCase().includes(kw.toLowerCase()))) {
          return true;
        }

        // 2. Check Focus Mode
        if (state.focusMode === 'sleep') return false;
        if (state.focusMode === 'game' && n.type !== 'mention') return false;
        if (state.focusMode === 'work' && n.type !== 'mention' && n.type !== 'reply') return false;

        // 3. Check Mutes (Logic would typically require channelId/serverId in notification object)
        // Assuming notification payload has context data in a real implementation
        
        return true;
      },

      groupNotification: (n) => {
        set(state => {
          // Group by sender for DMs or origin for channels
          // Simplified grouping key logic:
          const key = n.sender?.username || 'system';
          
          const currentGroup = state.notificationGroups[key] || [];
          return {
            notificationGroups: {
              ...state.notificationGroups,
              [key]: [...currentGroup, n]
            }
          };
        });
      },

      clearGroup: (groupId) => {
        set(state => {
          const newGroups = { ...state.notificationGroups };
          delete newGroups[groupId];
          return { notificationGroups: newGroups };
        });
      }
    }),
    {
      name: 'rift-smart-notifs'
    }
  )
);