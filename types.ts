// RISK: 🟢 LOW
// Core type definitions for Rift architecture

export enum UserStatus {
  ONLINE = 'online',
  IDLE = 'idle',
  DND = 'dnd',
  INVISIBLE = 'invisible',
  OFFLINE = 'offline'
}

export enum RiftTier {
  STANDARD = 'standard',
  PLUS = 'plus',   // High quality streaming, basic profile customization
  PRO = 'pro',     // Higher upload limits, animated avatars
  ULTRA = 'ultra'  // Max everything, priority support, exclusive badge
}

export type BadgeType =
  | 'staff'
  | 'partner'
  | 'hypesquad'
  | 'bug_hunter'
  | 'developer'
  | 'early_supporter'
  | 'premium_early'
  | 'active_developer'
  | 'booster_1'
  | 'booster_2'
  | 'booster_3'
  | 'rift_og'; // Original Gangster

// THEMES
export type AppTheme = 'dark' | 'light' | 'amoled' | 'cyberpunk' | 'nature';
export type AccentColor = 'violet' | 'blue' | 'green' | 'orange' | 'pink';

export type ChannelType = 'text' | 'voice' | 'announcement' | 'stage' | 'forum';

// PERMISSIONS
export type Permission =
  | 'ADMINISTRATOR'
  | 'MANAGE_SERVER'
  | 'MANAGE_CHANNELS'
  | 'MANAGE_ROLES'
  | 'KICK_MEMBERS'
  | 'BAN_MEMBERS'
  | 'SEND_MESSAGES'
  | 'CONNECT'
  | 'VIEW_CHANNEL';

export interface PermissionOverwrite {
  id: string; // Role ID or User ID
  type: 'role' | 'member';
  allow: Permission[]; // Permissions explicitly allowed
  deny: Permission[]; // Permissions explicitly denied
}

export interface Invite {
  code: string;
  serverId: string;
  creatorId: string;
  creatorName: string;
  uses: number;
  maxUses: number | null; // null = unlimited
  expiresAt: string | null; // null = never
  createdAt: string;
}

export interface CustomEmoji {
  id: string;
  serverId: string;
  name: string;
  url: string;
  creatorId: string;
}

export interface ForumTag {
  id: string;
  name: string;
  emoji?: string;
  color?: string; // hex
}

export interface AuditLogEntry {
  id: string;
  actionType: 'MEMBER_KICK' | 'MEMBER_BAN' | 'CHANNEL_CREATE' | 'CHANNEL_DELETE' | 'ROLE_UPDATE' | 'SERVER_UPDATE' | 'AUTOMOD_ACTION' | 'EMOJI_CREATE' | 'INVITE_DELETE' | 'REPORT_RESOLVED';
  executorId: string; // Who did it
  executorName: string;
  targetId?: string; // Who/What was affected
  targetName?: string;
  reason?: string;
  timestamp: string;
}

export interface Report {
  id: string;
  serverId: string;
  reporterId: string;
  reporterName: string;
  targetId: string; // User ID or Message ID
  targetType: 'user' | 'message';
  reason: string;
  description?: string;
  status: 'pending' | 'resolved' | 'ignored';
  timestamp: string;
  contextData?: any; // Message content or User object copy
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  voters: string[]; // User IDs
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  allowMultiple: boolean;
  expiresAt?: string;
}

export interface Sticker {
  id: string;
  name: string;
  url: string;
  packId: string;
  isAnimated?: boolean;
}

// ACHIEVEMENTS SYSTEM
export type AchievementCriteria = 'message_count' | 'voice_minutes' | 'server_join_count' | 'friend_count';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any; // Lucide icon component name or URL
  criteria: AchievementCriteria;
  threshold: number; // e.g. 1000 messages
  rewardItemId?: string; // ID of the InventoryItem to unlock
  xpReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string; // If user has it
}

export interface UserStats {
  messageCount: number;
  voiceMinutes: number;
  serverJoinCount: number;
  friendCount: number;
}

export interface AutoModRule {
  id: string;
  name: string;
  eventType: 'MESSAGE_SEND';
  triggerType: 'KEYWORD' | 'SPAM' | 'MENTION_SPAM';
  keywords?: string[]; // Custom blocked words
  actions: ('BLOCK_MESSAGE' | 'TIMEOUT_USER' | 'ALERT_ADMIN')[];
  enabled: boolean;
}

export interface CustomStatus {
  text: string;
  emoji?: string;
  expiresAt?: string; // ISO Date string or null for 'never'
}

// --- SETTINGS TYPES ---
export interface Keybind {
  id: string;
  action: string;
  keys: string[];
  isDefault?: boolean;
}

export interface UserSettings {
  privacy: {
    dmScanLevel: 'safe' | 'medium' | 'unsafe';
    allowServerDMs: boolean;
    enableAgeGated: boolean;
    discovery: {
      everyone: boolean;
      friendsOfFriends: boolean;
      serverMembers: boolean;
    };
  };
  notifications: {
    desktop: boolean;
    badges: boolean;
    taskbarFlash: boolean;
    sounds: {
      message: boolean;
      ptt: boolean;
      userJoin: boolean;
      mute: boolean;
    };
    email: {
      communication: boolean;
      social: boolean;
    };
    mobilePush: boolean;
  };
  advanced: {
    hardwareAcceleration: boolean;
    reducedMotion: boolean;
    developerMode: boolean;
  };
  keybinds: Keybind[];
}

export interface User {
  id: string;
  username: string;
  discriminator: string; // e.g. #1234
  displayName?: string;
  email: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  status: UserStatus;
  customStatus?: CustomStatus;
  tier: RiftTier;
  createdAt: string;
  coins: number; // Virtual Currency
  inventory?: string[]; // Array of Item IDs owned

  // Customization
  themeColor?: string;
  avatarDecoration?: string; // Frames (URL)
  profileEffect?: string; // Full profile animation (URL)
  badges?: BadgeType[]; // Special badges (Array of strings)

  // New
  achievements?: string[]; // IDs of unlocked achievements

  // Settings (Stored in DB as JSONB)
  settings?: UserSettings;
}

export interface Server {
  id: string;
  name: string;
  ownerId: string;
  iconUrl?: string;
  bannerUrl?: string;
  description?: string;
  region: string;

  // Stats
  memberCount: number;
  presenceCount: number;
  boostLevel: number;

  // Discovery
  tags?: string[];
  isVerified?: boolean;
}

export interface Category {
  id: string;
  serverId: string;
  name: string;
  position: number;
  isCollapsed?: boolean;
}

export interface Channel {
  id: string;
  serverId: string;
  name: string;
  type: ChannelType;
  categoryId?: string;
  position: number;
  isPrivate: boolean;
  icon?: string; // Lucide icon name
  permissionOverwrites?: PermissionOverwrite[];
  availableTags?: ForumTag[]; // For Forums
  topic?: string;
  rateLimitPerUser?: number; // Slowmode in seconds (0 = off)
}

// Authentication Types
export interface AuthState {
  user: User | null;
  session: any | null; // Supabase session type
  isLoading: boolean;
  error: string | null;
}

// Roles & Members
export interface Role {
  id: string;
  name: string;
  color: string;
  hoist: boolean;
  position: number;
  permissions: Permission[];
}

export interface ServerMember {
  userId: string;
  roles: string[];
  user: User;
  nickname?: string;
  joinedAt: string;
  timeoutUntil?: string;
}

// Threads
export interface Thread {
  id: string;
  channelId: string;
  name: string;
  createdBy: string;
  createdAt: string;
  messageCount: number;
  lastMessageAt: string;
  isPinned: boolean;
  tags?: string[];
  contentPreview?: string;
  parentMessageId?: string;
}