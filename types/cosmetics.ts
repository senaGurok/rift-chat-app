// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🎮 RIFT COSMETIC SYSTEM - TYPE DEFINITIONS
// Premium gamification and cosmetic system types
// ═══════════════════════════════════════════════════════════════

import type React from 'react';

// ─── COSMETIC LEVEL (Phase 3) ───
export type CosmeticLevel = 'base' | 'enhanced' | 'superior' | 'legendary' | 'mythic';

// ─── MEMBERSHIP TIERS ───
export type MembershipTier = 'free' | 'rift_plus' | 'rift_pro' | 'rift_ultimate';

export interface TierConfig {

    id: MembershipTier;
    name: string;
    tagline: string;
    price: {
        monthly: number;
        yearly: number;
        lifetime?: number;
    };
    color: {
        primary: string;
        secondary: string;
        gradient: string;
    };
    icon: string;
    badge: {
        icon: string;
        animated: boolean;
        glow: boolean;
    };
    benefits: TierBenefit[];
}

export interface TierBenefit {
    type: string;
    value: number | boolean;
    description: string;
}

// ─── COSMETIC TYPES ───
export type CosmeticType =
    | 'profile_frame'
    | 'banner'
    | 'avatar_effect'
    | 'name_effect'
    | 'card_effect'
    | 'chat_bubble'
    | 'status_icon'
    | 'emoji_pack'
    | 'sound_pack'
    | 'theme'
    | 'title';

// ─── RARITY LEVELS ───
export type RarityLevel =
    | 'common'      // Gri
    | 'uncommon'    // Yeşil
    | 'rare'        // Mavi
    | 'epic'        // Mor
    | 'legendary'   // Turuncu
    | 'mythic'      // Kırmızı gradient
    | 'exclusive';  // Gökkuşağı/Holografik

export const RARITY_COLORS: Record<RarityLevel, { border: string; glow: string; text: string }> = {
    common: { border: '#6b7280', glow: 'rgba(107, 114, 128, 0.3)', text: '#9ca3af' },
    uncommon: { border: '#22c55e', glow: 'rgba(34, 197, 94, 0.3)', text: '#4ade80' },
    rare: { border: '#3b82f6', glow: 'rgba(59, 130, 246, 0.4)', text: '#60a5fa' },
    epic: { border: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)', text: '#a78bfa' },
    legendary: { border: '#f59e0b', glow: 'rgba(245, 158, 11, 0.5)', text: '#fbbf24' },
    mythic: { border: '#ef4444', glow: 'rgba(239, 68, 68, 0.5)', text: '#f87171' },
    exclusive: { border: 'transparent', glow: 'rgba(139, 92, 246, 0.5)', text: '#f472b6' }
};

// ─── BASE COSMETIC ───
export interface Cosmetic {
    id: string;
    type: CosmeticType;
    name: string;
    description?: string;
    rarity: RarityLevel;

    // Visual assets
    previewUrl?: string;
    assetUrl?: string;
    animationData?: Record<string, unknown>;

    // Style data
    cssProperties?: React.CSSProperties;
    effectConfig?: Record<string, unknown>;
    keyframes?: string;

    // Access conditions
    requiredTier?: MembershipTier;
    requiredAchievementId?: string;
    isPurchasable: boolean;
    coinPrice: number;
    realPrice?: number;

    // Limits
    isLimited: boolean;
    availableUntil?: Date;
    maxOwners?: number;
    currentOwners?: number;

    // Meta
    isActive: boolean;
    createdAt?: Date;
}

// ─── PROFILE FRAME ───
export type FrameType = 'static' | 'animated' | 'reactive' | 'particle';
export type AnimationType = 'none' | 'rotate' | 'pulse' | 'glow' | 'rainbow' | 'particle' | 'holographic';
export type ParticleType = 'sparkle' | 'fire' | 'ice' | 'hearts' | 'stars' | 'petals' | 'lightning' | 'void';

export interface ProfileFrame extends Cosmetic {
    type: 'profile_frame';
    frameType: FrameType;

    // Border
    borderWidth: number;
    borderStyle: string;
    borderRadius: number; // % olarak
    borderColor?: string;

    // Gradient
    gradientColors?: string[];
    gradientAngle?: number;
    gradientType?: 'linear' | 'radial' | 'conic';

    // Animation
    animationType: AnimationType;
    animationSpeed: 'slow' | 'medium' | 'fast';
    animationCss?: string;

    // Particles
    particleType?: ParticleType;
    particleCount?: number;
    particleConfig?: {
        colors?: string[];
        speed?: number;
        spread?: number;
        inward?: boolean;
    };

    // Glow
    glowEnabled: boolean;
    glowColor?: string;
    glowIntensity?: number;
    glowAnimation?: boolean;
}

// ─── BANNER ───
export type BannerType = 'static' | 'animated' | 'video' | 'interactive';
export type BannerAnimation = 'none' | 'wave' | 'parallax' | 'particles' | 'aurora' | 'matrix' | 'fire' | 'galaxy';

export interface Banner extends Cosmetic {
    type: 'banner';
    bannerType: BannerType;

    // Content
    imageUrl?: string;
    videoUrl?: string;

    // Gradient
    gradientColors?: string[];
    gradientType?: 'linear' | 'radial' | 'conic';
    gradientAngle?: number;

    // Animation
    animationType: BannerAnimation;
    animationConfig?: {
        speed?: number;
        colors?: string[];
        count?: number;
    };

    // Overlay
    overlayPattern?: 'dots' | 'lines' | 'grid' | 'noise';
    overlayOpacity?: number;

    aspectRatio: string;
}

// ─── CARD EFFECT ───
export type CardEffectType = 'glass' | 'holographic' | 'neon' | '3d' | 'aurora' | 'galaxy' | 'fire' | 'void';

export interface CardEffect extends Cosmetic {
    type: 'card_effect';
    effectType: CardEffectType;

    // Background
    backgroundType: 'solid' | 'gradient' | 'image' | 'animated';
    backgroundValue?: string;
    backgroundBlur?: number;

    // Border
    borderStyle?: string;
    borderGlow: boolean;
    borderAnimation?: string;

    // Shadow
    shadowType: 'none' | 'subtle' | 'medium' | 'dramatic' | 'neon';
    shadowColor?: string;

    // Hover
    hoverScale: number;
    hoverRotate: number;
    hoverGlow: boolean;
    hoverLift: number;

    // Special
    holographicEnabled: boolean;
    holographicColors?: string[];
    particleOverlay: boolean;
    particleType?: ParticleType;
}

// ─── NAME EFFECT ───
export type NameColorType = 'solid' | 'gradient' | 'rainbow' | 'animated';
export type NameAnimationType = 'none' | 'wave' | 'bounce' | 'glow' | 'typewriter' | 'glitch';

export interface NameEffect extends Cosmetic {
    type: 'name_effect';

    // Color
    colorType: NameColorType;
    colors: string[];
    gradientAngle?: number;

    // Animation
    animationType: NameAnimationType;
    animationSpeed: 'slow' | 'medium' | 'fast';

    // Text effects
    textShadow?: string;
    textGlow: boolean;
    textGlowColor?: string;

    // Font customization
    fontFamily?: string;
    fontWeight?: number;
    letterSpacing?: number;
}

// ─── INVENTORY ───
export type AcquisitionMethod = 'purchase' | 'achievement' | 'gift' | 'admin' | 'event' | 'drop' | 'daily_reward';

export interface UserInventoryItem {
    id: string;
    userId: string;
    cosmeticId: string;
    cosmetic?: Cosmetic;

    acquiredAt: Date;
    acquiredVia: AcquisitionMethod;
    acquiredFrom?: string;

    isEquipped: boolean;
    equippedAt?: Date;

    isTradeable: boolean;
    expiresAt?: Date;
    serialNumber?: number;
}

export interface UserEquippedCosmetics {
    userId: string;
    profileFrameId?: string;
    bannerId?: string;
    avatarEffectId?: string;
    nameEffectId?: string;
    cardEffectId?: string;
    chatBubbleId?: string;
    statusIconId?: string;
    activeTitleId?: string;
    updatedAt: Date;
}

// ─── COINS & STORE ───
export interface CoinPackage {
    id: string;
    name: string;
    description?: string;
    coinAmount: number;
    bonusCoins: number;
    price: number;
    currency: string;
    icon: string;
    badgeText?: string;
    highlight: boolean;
    isActive: boolean;
    isLimited: boolean;
    availableUntil?: Date;
    purchaseLimit?: number;
}

export type TransactionType =
    | 'purchase'
    | 'spend'
    | 'gift_received'
    | 'gift_sent'
    | 'refund'
    | 'admin'
    | 'achievement'
    | 'daily_reward';

export interface CoinTransaction {
    id: string;
    userId: string;
    amount: number; // Positive: earn, Negative: spend
    balanceAfter: number;
    transactionType: TransactionType;
    referenceId?: string;
    referenceType?: string;
    description?: string;
    createdAt: Date;
}

export interface StoreFeatured {
    id: string;
    cosmeticId: string;
    cosmetic?: Cosmetic;
    featuredType: 'daily' | 'weekly' | 'special' | 'new' | 'ending_soon';
    discountPercent: number;
    discountedPrice?: number;
    startDate: Date;
    endDate: Date;
    position: number;
    isActive: boolean;
}

// ─── DAILY REWARDS ───
export interface DailyReward {
    id: string;
    dayNumber: number;
    rewardType: 'coins' | 'cosmetic' | 'mystery_box';
    coinAmount?: number;
    cosmeticId?: string;
    isMilestone: boolean;
    multiplier: number;
}

export interface UserDailyRewards {
    userId: string;
    currentStreak: number;
    longestStreak: number;
    lastClaimDate?: Date;
    totalClaims: number;
}

// ─── STORE CATEGORIES ───
export interface StoreCategory {
    id: string;
    name: string;
    icon: string;
    order: number;
}

export const STORE_CATEGORIES: StoreCategory[] = [
    { id: 'featured', name: 'Öne Çıkanlar', icon: 'Sparkles', order: 0 },
    { id: 'new', name: 'Yeni Gelenler', icon: 'Zap', order: 1 },
    { id: 'frames', name: 'Çerçeveler', icon: 'Circle', order: 2 },
    { id: 'banners', name: 'Bannerlar', icon: 'Image', order: 3 },
    { id: 'effects', name: 'Efektler', icon: 'Wand2', order: 4 },
    { id: 'bundles', name: 'Paketler', icon: 'Package', order: 5 },
    { id: 'limited', name: 'Sınırlı Üretim', icon: 'Timer', order: 6 },
    { id: 'coins', name: 'Rift Coin', icon: 'Coins', order: 7 }
];

// ─── TIER CONFIGURATIONS ───
export const MEMBERSHIP_TIERS: TierConfig[] = [
    {
        id: 'free',
        name: 'Rift Ücretsiz',
        tagline: 'Başlangıç için mükemmel',
        price: { monthly: 0, yearly: 0 },
        color: {
            primary: '#6b7280',
            secondary: '#9ca3af',
            gradient: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)'
        },
        icon: '⭐',
        badge: { icon: '⭐', animated: false, glow: false },
        benefits: [
            { type: 'cosmetic_slots', value: 2, description: 'Temel kozmetik slotları' },
            { type: 'daily_coins', value: 5, description: 'Günlük 5 Rift Coin' },
            { type: 'inventory_size', value: 20, description: '20 kozmetik kapasitesi' },
            { type: 'badge_slots', value: 3, description: '3 rozet gösterimi' }
        ]
    },
    {
        id: 'rift_plus',
        name: 'Rift+',
        tagline: 'Daha fazla özelleştirme',
        price: { monthly: 29.99, yearly: 299.99 },
        color: {
            primary: '#3b82f6',
            secondary: '#60a5fa',
            gradient: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
        },
        icon: '💎',
        badge: { icon: '💎', animated: true, glow: false },
        benefits: [
            { type: 'cosmetic_slots', value: 5, description: 'Genişletilmiş kozmetik slotları' },
            { type: 'daily_coins', value: 25, description: 'Günlük 25 Rift Coin' },
            { type: 'inventory_size', value: 100, description: '100 kozmetik kapasitesi' },
            { type: 'badge_slots', value: 5, description: '5 rozet gösterimi' },
            { type: 'custom_status', value: true, description: 'Özel durum mesajları' },
            { type: 'animated_avatar', value: true, description: 'Animasyonlu avatar desteği' },
            { type: 'store_discount', value: 10, description: '%10 mağaza indirimi' }
        ]
    },
    {
        id: 'rift_pro',
        name: 'Rift Pro',
        tagline: 'Profesyonel deneyim',
        price: { monthly: 59.99, yearly: 599.99 },
        color: {
            primary: '#8b5cf6',
            secondary: '#a78bfa',
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
        },
        icon: '👑',
        badge: { icon: '👑', animated: true, glow: true },
        benefits: [
            { type: 'cosmetic_slots', value: 10, description: 'Tüm kozmetik slotları' },
            { type: 'daily_coins', value: 75, description: 'Günlük 75 Rift Coin' },
            { type: 'inventory_size', value: 500, description: '500 kozmetik kapasitesi' },
            { type: 'badge_slots', value: 8, description: '8 rozet gösterimi' },
            { type: 'store_discount', value: 25, description: '%25 mağaza indirimi' },
            { type: 'exclusive_cosmetics', value: true, description: 'Pro özel kozmetikler' },
            { type: 'priority_support', value: true, description: 'Öncelikli destek' }
        ]
    },
    {
        id: 'rift_ultimate',
        name: 'Rift Ultimate',
        tagline: 'Sınırsız güç',
        price: { monthly: 99.99, yearly: 999.99, lifetime: 2999.99 },
        color: {
            primary: '#f59e0b',
            secondary: '#fbbf24',
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 50%, #8b5cf6 100%)'
        },
        icon: '🔥',
        badge: { icon: '🔥', animated: true, glow: true },
        benefits: [
            { type: 'cosmetic_slots', value: Infinity, description: 'Sınırsız kozmetik slotları' },
            { type: 'daily_coins', value: 200, description: 'Günlük 200 Rift Coin' },
            { type: 'inventory_size', value: Infinity, description: 'Sınırsız envanter' },
            { type: 'badge_slots', value: 12, description: '12 rozet gösterimi' },
            { type: 'store_discount', value: 40, description: '%40 mağaza indirimi' },
            { type: 'exclusive_cosmetics', value: true, description: 'Ultimate özel kozmetikler' },
            { type: 'rainbow_name', value: true, description: 'Gökkuşağı isim efekti' },
            { type: 'monthly_gift', value: true, description: 'Aylık özel hediye' }
        ]
    }
];

// ─── COIN PACKAGES ───
export const COIN_PACKAGES: CoinPackage[] = [
    {
        id: 'starter',
        name: 'Başlangıç',
        coinAmount: 100,
        bonusCoins: 0,
        price: 9.99,
        currency: 'TRY',
        icon: '💰',
        highlight: false,
        isActive: true,
        isLimited: false
    },
    {
        id: 'popular',
        name: 'Popüler',
        coinAmount: 500,
        bonusCoins: 50,
        price: 39.99,
        currency: 'TRY',
        icon: '💎',
        badgeText: 'En Popüler',
        highlight: true,
        isActive: true,
        isLimited: false
    },
    {
        id: 'value',
        name: 'Değerli',
        coinAmount: 1000,
        bonusCoins: 200,
        price: 69.99,
        currency: 'TRY',
        icon: '👑',
        badgeText: 'En Değerli',
        highlight: false,
        isActive: true,
        isLimited: false
    },
    {
        id: 'mega',
        name: 'Mega',
        coinAmount: 2500,
        bonusCoins: 750,
        price: 149.99,
        currency: 'TRY',
        icon: '🔥',
        badgeText: 'En Kazançlı',
        highlight: false,
        isActive: true,
        isLimited: false
    },
    {
        id: 'ultimate',
        name: 'Ultimate',
        coinAmount: 5000,
        bonusCoins: 2000,
        price: 249.99,
        currency: 'TRY',
        icon: '⚡',
        badgeText: 'Maksimum Değer',
        highlight: true,
        isActive: true,
        isLimited: false
    }
];

// ─── DAILY REWARDS ───
export const DAILY_REWARDS: DailyReward[] = [
    { id: 'd1', dayNumber: 1, rewardType: 'coins', coinAmount: 5, isMilestone: false, multiplier: 1 },
    { id: 'd2', dayNumber: 2, rewardType: 'coins', coinAmount: 10, isMilestone: false, multiplier: 1 },
    { id: 'd3', dayNumber: 3, rewardType: 'coins', coinAmount: 15, isMilestone: false, multiplier: 1 },
    { id: 'd4', dayNumber: 4, rewardType: 'coins', coinAmount: 20, isMilestone: false, multiplier: 1 },
    { id: 'd5', dayNumber: 5, rewardType: 'coins', coinAmount: 25, isMilestone: false, multiplier: 1 },
    { id: 'd6', dayNumber: 6, rewardType: 'coins', coinAmount: 30, isMilestone: false, multiplier: 1 },
    { id: 'd7', dayNumber: 7, rewardType: 'coins', coinAmount: 50, isMilestone: true, multiplier: 1.5 },
    { id: 'd14', dayNumber: 14, rewardType: 'coins', coinAmount: 100, isMilestone: true, multiplier: 2 },
    { id: 'd21', dayNumber: 21, rewardType: 'coins', coinAmount: 150, isMilestone: true, multiplier: 2.5 },
    { id: 'd30', dayNumber: 30, rewardType: 'mystery_box', coinAmount: 300, isMilestone: true, multiplier: 3 }
];
