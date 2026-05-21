// RISK: 🟢 LOW
import { create } from 'zustand';
import { User } from '../types'; 

interface ReportData {
  targetId: string; // UserId or MessageId
  type: 'user' | 'message';
  context?: any; // Message object or User object
}

interface UIState {
  // Profile Popover
  activeProfileUser: User | null;
  profilePosition: { x: number; y: number } | null;
  
  // Settings Modal
  isSettingsOpen: boolean;
  
  // Admin / God Mode
  isGodModeOpen: boolean;
  
  // Shop Modal
  isRiftShopOpen: boolean;
  
  // Inventory Modal
  isInventoryOpen: boolean;

  // New Message Modal
  isNewMessageOpen: boolean;
  
  // Custom Status Modal
  isCustomStatusOpen: boolean;
  
  // Leveling Modals
  levelUpData: { level: number; serverId: string } | null;
  isLeaderboardOpen: boolean;
  
  // Report Modal
  reportData: ReportData | null;

  // Mobile UI
  isMobileMenuOpen: boolean;

  // Chat Sidebars
  isPinnedMessagesOpen: boolean;
  isSearchOpen: boolean;
  
  // Thread
  activeThreadId: string | null;
  
  // Highlighting (Flash Animation)
  highlightedMessageId: string | null;
  
  // PWA
  deferredPrompt: any | null;
  
  // Actions
  openProfile: (user: User, position?: { x: number; y: number }) => void;
  closeProfile: () => void;
  toggleSettings: () => void;
  toggleGodMode: () => void; // NEW
  toggleRiftShop: () => void;
  toggleInventory: () => void;
  toggleNewMessage: () => void;
  toggleCustomStatus: () => void;
  
  openReportModal: (data: ReportData) => void;
  closeReportModal: () => void;

  showLevelUp: (level: number, serverId: string) => void;
  closeLevelUp: () => void;
  toggleLeaderboard: () => void;

  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  
  togglePinnedMessages: () => void;
  toggleSearch: () => void;
  openThread: (threadId: string) => void;
  closeThread: () => void;
  closeSidebars: () => void;
  
  flashMessage: (messageId: string) => void;
  
  setDeferredPrompt: (prompt: any) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeProfileUser: null,
  profilePosition: null,
  isSettingsOpen: false,
  isGodModeOpen: false,
  isRiftShopOpen: false,
  isInventoryOpen: false,
  isNewMessageOpen: false,
  isCustomStatusOpen: false,
  levelUpData: null,
  isLeaderboardOpen: false,
  reportData: null,
  isMobileMenuOpen: false,
  isPinnedMessagesOpen: false,
  isSearchOpen: false,
  activeThreadId: null,
  highlightedMessageId: null,
  deferredPrompt: null,

  openProfile: (user, position) => set({ 
    activeProfileUser: user, 
    profilePosition: position || null 
  }),
  
  closeProfile: () => set({ activeProfileUser: null, profilePosition: null }),
  
  toggleSettings: () => set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
  
  toggleGodMode: () => set((state) => ({ isGodModeOpen: !state.isGodModeOpen })),
  
  toggleRiftShop: () => set((state) => ({ isRiftShopOpen: !state.isRiftShopOpen })),

  toggleInventory: () => set((state) => ({ isInventoryOpen: !state.isInventoryOpen })),

  toggleNewMessage: () => set((state) => ({ isNewMessageOpen: !state.isNewMessageOpen })),

  toggleCustomStatus: () => set((state) => ({ isCustomStatusOpen: !state.isCustomStatusOpen })),

  openReportModal: (data) => set({ reportData: data }),
  closeReportModal: () => set({ reportData: null }),

  showLevelUp: (level, serverId) => set({ levelUpData: { level, serverId } }),
  closeLevelUp: () => set({ levelUpData: null }),
  toggleLeaderboard: () => set((state) => ({ isLeaderboardOpen: !state.isLeaderboardOpen })),

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  togglePinnedMessages: () => set((state) => ({ 
    isPinnedMessagesOpen: !state.isPinnedMessagesOpen,
    isSearchOpen: false,
    activeThreadId: null 
  })),

  toggleSearch: () => set((state) => ({ 
    isSearchOpen: !state.isSearchOpen,
    isPinnedMessagesOpen: false,
    activeThreadId: null
  })),

  openThread: (threadId) => set({ 
    activeThreadId: threadId, 
    isPinnedMessagesOpen: false, 
    isSearchOpen: false 
  }),
  closeThread: () => set({ activeThreadId: null }),

  closeSidebars: () => set({ isPinnedMessagesOpen: false, isSearchOpen: false, activeThreadId: null }),
  
  flashMessage: (messageId) => {
    set({ highlightedMessageId: messageId });
    setTimeout(() => set({ highlightedMessageId: null }), 2000);
  },
  
  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt }),
}));