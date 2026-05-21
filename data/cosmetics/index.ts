// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 📦 COSMETIC DATA INDEX
// Export all cosmetic data from a single location
// ═══════════════════════════════════════════════════════════════

// Frames
export {
    FREE_FRAMES,
    RIFT_PLUS_FRAMES,
    RIFT_PRO_FRAMES,
    RIFT_ULTIMATE_FRAMES,
    ALL_FRAMES,
    FRAMES_BY_ID,
    getFramesByTier
} from './frames';

// Banners
export {
    STATIC_BANNERS,
    RIFT_PLUS_BANNERS,
    PREMIUM_BANNERS,
    ALL_BANNERS,
    BANNERS_BY_ID
} from './banners';

// Effects
export {
    CARD_EFFECTS,
    NAME_EFFECTS,
    CARD_EFFECTS_BY_ID,
    NAME_EFFECTS_BY_ID
} from './effects';

// Avatar Effects
export {
    AVATAR_EFFECTS,
    AVATAR_EFFECTS_BY_ID,
    getAvatarEffectsByTier
} from './avatarEffects';

// Titles
export {
    TITLES,
    TITLES_BY_ID,
    getTitlesByCategory,
    getPurchasableTitles,
    getAchievementTitles
} from './titles';

// ─── PHASE 3 ADDITIONS ───

// Fusion System
export {
    FUSION_RECIPES,
    FUSION_CATALYSTS,
    FUSION_RECIPES_BY_ID,
    FUSION_CATALYSTS_BY_ID
} from './fusion';

// Upgrade System
export {
    UPGRADE_MATERIALS,
    LEVEL_CONFIGS,
    EXP_SOURCES,
    MATERIALS_BY_ID,
    LEVEL_BY_NAME,
    getNextLevel,
    canUpgrade
} from './upgrades';

// Chance Games
export {
    MYSTERY_BOXES,
    WHEEL_REWARDS,
    WHEEL_CONFIG,
    MYSTERY_BOX_ANIMATION,
    MYSTERY_BOXES_BY_ID,
    WHEEL_REWARDS_BY_ID,
    selectFromLootTable,
    selectWheelReward
} from './chanceGames';

// Chat Bubbles
export {
    CHAT_BUBBLES,
    CHAT_BUBBLES_BY_ID,
    getChatBubblesByTier
} from './chatBubbles';

// Notification Sounds
export {
    NOTIFICATION_SOUNDS,
    NOTIFICATION_SOUNDS_BY_ID,
    getNotificationSoundsByCategory,
    getNotificationSoundsByTier
} from './notificationSounds';
