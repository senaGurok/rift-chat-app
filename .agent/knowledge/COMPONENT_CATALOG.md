# 📋 Component Catalog

## Layout Components (8)

| Component | Lines | Purpose | Complexity |
|-----------|-------|---------|------------|
| DashboardLayout | 418 | Main app shell | HIGH |
| ServerRail | 229 | Server navigation | MEDIUM |
| ChannelSidebar | 267 | Channel list | MEDIUM |
| ChatArea | ~300 | Message container | HIGH |
| DMSidebar | ~200 | DM conversations | MEDIUM |
| MobileHeader | ~80 | Mobile top bar | LOW |
| MobileTabBar | ~100 | Mobile bottom nav | LOW |
| VoiceConnectionPanel | ~120 | Voice status | LOW |

---

## UI Primitives (18)

| Component | Purpose | Notes |
|-----------|---------|-------|
| Avatar | User avatar | Has fallback system |
| AvatarFallback | Gradient fallback | Premium design |
| Badge | Status badges | - |
| Button | Primary actions | Multiple variants |
| ChatSkeleton | Loading state | - |
| ContextMenu | Right-click menu | - |
| CosmeticEffects | Visual effects | - |
| ErrorBoundary | Error handling | - |
| GlassPane | Glass container | 3 intensities |
| ImageViewer | Lightbox | - |
| Input | Form inputs | - |
| LoadingScreen | App loading | - |
| NetworkIndicator | Connection status | - |
| NotificationCenter | Notifications | - |
| Skeletons | Loading states | - |
| Toast | Notifications | - |
| Tooltip | Hover hints | - |
| UserStatusMenu | Status picker | - |

---

## Modals (29)

| Modal | Purpose |
|-------|---------|
| SettingsModal | User settings (tabs) |
| ServerSettingsModal | Server configuration |
| CreateChannelModal | New channel |
| EditChannelModal | Edit channel |
| CreateCategoryModal | New category |
| CreateServerModal | New server |
| InvitePeopleModal | Server invites |
| ManageUserModal | User moderation |
| ServerPreviewModal | Join preview |
| DeviceSettingsModal | Audio/Video devices |
| VoiceFXModal | Voice effects |
| NewMessageModal | Start DM |
| LevelUpModal | XP celebration |
| LeaderboardModal | Rankings |
| InventoryModal | User items |
| ReportModal | Report user |
| CustomStatusModal | Custom status |
| RiftShopModal | Cosmetics shop |
| ... | (11 more) |

---

## Zustand Stores (17)

| Store | Size | Purpose |
|-------|------|---------|
| useCosmeticsStore | 52KB | Largest - shop system |
| useServerStore | 22KB | Server/channel data |
| useChatStore | 20KB | Messages, threads |
| useVoiceStore | 18KB | WebRTC voice |
| useFriendStore | 10KB | Social features |
| useAuthStore | 7KB | Authentication |
| useSettingsStore | 6KB | User preferences |
| useInventoryStore | 6KB | User items |
| useAchievementStore | 6KB | Achievements |
| useMusicStore | 6KB | Music player |
| useNotificationStore | 5KB | Notifications |
| useLevelStore | 4KB | XP/levels |
| useUIStore | 5KB | UI state |
| useSmartNotifications | 4KB | Smart notifs |
| useThemeStore | 2KB | Theme toggle |
| useLightboxStore | 1KB | Image viewer |
| useContextMenuStore | 1KB | Context menus |

---

## Custom Hooks (10)

| Hook | Purpose |
|------|---------|
| useHaptic | Vibration feedback |
| useHotkeys | Keyboard shortcuts |
| useMobileGestures | Swipe handling |
| usePermission | Role checking |
| usePresence | Activity status |
| useRiftAudioEngine | Audio processing |
| useScreenShare | Screen sharing |
| useSoundEffects | UI sounds |
| useAudioAnalyser | Visualizer data |
| useAudioProcessor | Audio DSP |

---

## Pages (10)

| Page | Route | Purpose |
|------|-------|---------|
| StorePage | /shop | Cosmetics store |
| BattlePassPage | /battle-pass | Seasonal pass |
| ChanceGamesPage | /chance | Gacha/lootboxes |
| FusionPage | /fusion | Item crafting |
| LeaderboardPage | /leaderboard | Rankings |
| LandingPage | / | Marketing |
| AuthPage | /login | Authentication |
| ... | ... | ... |
