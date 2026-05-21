// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 📦 COSMETICS COMPONENTS INDEX
// Export all cosmetic components from a single location
// ═══════════════════════════════════════════════════════════════

// Tier Badge
export { default as TierBadge, TierBadgeInline, TierDot } from './TierBadge';

// Frame Preview
export { default as FramePreview, FramePreviewCard } from './FramePreview';

// Banner Preview
export { default as BannerPreview, BannerPreviewCard } from './BannerPreview';

// Coin Display
export { default as CoinBalance, CoinChangeAnimation, CoinPrice } from './CoinBalance';

// Inventory
export { default as InventoryGrid } from './InventoryGrid';

// Particle System
export { default as ParticleRenderer, ParticleRendererSafe } from './ParticleRenderer';

// Daily Rewards
export { default as DailyRewardsPanel } from './DailyRewardsPanel';

// Effect Renderers
export { default as NameEffectRenderer, NameEffectPreviewCard } from './NameEffectRenderer';
export { default as CardEffectRenderer, CardEffectPreviewCard } from './CardEffectRenderer';

// Badge
export { default as Badge, BadgeRow, STAFF_BADGES, MEMBERSHIP_BADGES } from './Badge';

// Profile Integration
export {
    CosmeticAvatar,
    CosmeticProfileCard,
    CosmeticUsername,
    CosmeticProfileBanner,
    CosmeticProfile,
    useEquippedCosmetics
} from './CosmeticProfile';

// Admin Panel
export { default as AdminCosmeticsPanel } from './AdminCosmeticsPanel';

// ─── PHASE 3 ADDITIONS ───

// Mystery Box
export { default as MysteryBox, MysteryBoxGrid } from './MysteryBox';

// Wheel of Fortune
export { default as WheelOfFortune } from './WheelOfFortune';

// Battle Pass
export { default as BattlePassTrack } from './BattlePassTrack';

// Leaderboard
export { default as Leaderboard, LeaderboardPodium, LeaderboardTabs } from './Leaderboard';

// Fusion System
export { default as FusionPanel } from './FusionPanel';
