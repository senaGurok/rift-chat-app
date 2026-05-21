// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🌟 SEASON 1 DATA
// First season configuration with Battle Pass rewards
// ═══════════════════════════════════════════════════════════════

import type { MembershipTier } from '../../types/cosmetics';

export interface Season {
    id: string;
    name: string;
    theme: string;
    startDate: Date;
    endDate: Date;

    // Battle Pass
    hasBattlePass: boolean;
    premiumPassPrice: number;
    maxLevel: number;
    expPerLevel: number;

    // Tracks
    freeTrackRewards: BattlePassReward[];
    premiumTrackRewards: BattlePassReward[];

    // Theme
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;

    // Missions
    missions: SeasonMission[];

    isActive: boolean;
}

export interface BattlePassReward {
    level: number;
    type: 'coins' | 'cosmetic' | 'mystery_box' | 'title' | 'badge' | 'material';
    value?: number;
    cosmeticId?: string;
    boxId?: string;
    titleId?: string;
    badgeId?: string;
    materialId?: string;
    materialQuantity?: number;
    name: string;
    icon: string;
}

export interface SeasonMission {
    id: string;
    name: string;
    description: string;
    requirementType: 'messages' | 'reactions' | 'voice_minutes' | 'logins' | 'cosmetic_equip' | 'purchases';
    requirementValue: number;
    expReward: number;
    coinReward: number;
    cosmeticRewardId?: string;
    resetType: 'daily' | 'weekly' | 'once';
}

// ─── SEASON 1: WINTER WONDERLAND ───
export const SEASON_1: Season = {
    id: 'season-1-winter',
    name: 'Kış Harikalar Diyarı',
    theme: 'winter',
    startDate: new Date('2026-01-01'),
    endDate: new Date('2026-03-31'),

    hasBattlePass: true,
    premiumPassPrice: 500,
    maxLevel: 50,
    expPerLevel: 1000,

    primaryColor: '#67e8f9',
    secondaryColor: '#a5f3fc',
    accentColor: '#ffffff',

    // Free Track (every 5 levels)
    freeTrackRewards: [
        { level: 1, type: 'coins', value: 25, name: '25 Coin', icon: '🪙' },
        { level: 5, type: 'cosmetic', cosmeticId: 'frame-snowflake-basic', name: 'Kar Tanesi Çerçeve', icon: '❄️' },
        { level: 10, type: 'coins', value: 50, name: '50 Coin', icon: '🪙' },
        { level: 15, type: 'material', materialId: 'sparkle-dust', materialQuantity: 20, name: 'Parıltı Tozu x20', icon: '✨' },
        { level: 20, type: 'cosmetic', cosmeticId: 'banner-winter-free', name: 'Kış Manzarası Banner', icon: '🏔️' },
        { level: 25, type: 'coins', value: 100, name: '100 Coin', icon: '🪙' },
        { level: 30, type: 'mystery_box', boxId: 'box-common', name: 'Temel Kutu', icon: '📦' },
        { level: 35, type: 'material', materialId: 'energy-crystal', materialQuantity: 5, name: 'Enerji Kristali x5', icon: '💎' },
        { level: 40, type: 'coins', value: 150, name: '150 Coin', icon: '🪙' },
        { level: 45, type: 'cosmetic', cosmeticId: 'effect-frost-trail', name: 'Buz İzi Efekti', icon: '🧊' },
        { level: 50, type: 'title', titleId: 'title-winter-survivor', name: 'Kış Kahramanı Unvanı', icon: '🏆' }
    ],

    // Premium Track
    premiumTrackRewards: [
        { level: 1, type: 'coins', value: 100, name: '100 Coin', icon: '🪙' },
        { level: 3, type: 'cosmetic', cosmeticId: 'bubble-ice', name: 'Buz Sohbet Balonu', icon: '💬' },
        { level: 5, type: 'cosmetic', cosmeticId: 'frame-ice-animated', name: 'Animasyonlu Buz Çerçeve', icon: '❄️' },
        { level: 8, type: 'material', materialId: 'cosmic-essence', materialQuantity: 3, name: 'Kozmik Öz x3', icon: '🌟' },
        { level: 10, type: 'cosmetic', cosmeticId: 'effect-snowfall', name: 'Kar Yağışı Efekti', icon: '🌨️' },
        { level: 13, type: 'coins', value: 200, name: '200 Coin', icon: '🪙' },
        { level: 15, type: 'mystery_box', boxId: 'box-rare', name: 'Nadir Kutu', icon: '🎁' },
        { level: 18, type: 'cosmetic', cosmeticId: 'banner-aurora', name: 'Kuzey Işıkları Banner', icon: '🌌' },
        { level: 20, type: 'cosmetic', cosmeticId: 'frame-aurora-legendary', name: 'Aurora Çerçeve', icon: '✨' },
        { level: 23, type: 'material', materialId: 'legend-shard', materialQuantity: 1, name: 'Efsane Parçası', icon: '👑' },
        { level: 25, type: 'mystery_box', boxId: 'box-epic', name: 'Epik Kutu', icon: '✨' },
        { level: 28, type: 'coins', value: 300, name: '300 Coin', icon: '🪙' },
        { level: 30, type: 'cosmetic', cosmeticId: 'avatar-effect-frost-aura', name: 'Buz Aurası', icon: '❄️' },
        { level: 33, type: 'cosmetic', cosmeticId: 'name-effect-frozen', name: 'Donmuş İsim Efekti', icon: '🧊' },
        { level: 35, type: 'mystery_box', boxId: 'box-legendary', name: 'Efsanevi Kutu', icon: '👑' },
        { level: 38, type: 'material', materialId: 'cosmic-essence', materialQuantity: 10, name: 'Kozmik Öz x10', icon: '🌟' },
        { level: 40, type: 'cosmetic', cosmeticId: 'frame-blizzard-mythic', name: 'Kar Fırtınası Çerçeve', icon: '🌪️' },
        { level: 43, type: 'coins', value: 500, name: '500 Coin', icon: '🪙' },
        { level: 45, type: 'badge', badgeId: 'badge-winter-master', name: 'Kış Ustası Rozeti', icon: '🏅' },
        { level: 48, type: 'cosmetic', cosmeticId: 'card-effect-ice-palace', name: 'Buz Sarayı Kart Efekti', icon: '🏰' },
        { level: 50, type: 'cosmetic', cosmeticId: 'frame-ice-queen-exclusive', name: 'Buz Kraliçesi Çerçeve', icon: '👸' }
    ],

    // Missions
    missions: [
        // Daily Missions
        {
            id: 'mission-daily-messages',
            name: 'Günlük Sohbet',
            description: '20 mesaj gönder',
            requirementType: 'messages',
            requirementValue: 20,
            expReward: 100,
            coinReward: 5,
            resetType: 'daily'
        },
        {
            id: 'mission-daily-reactions',
            name: 'Tepki Ver',
            description: '10 tepki ekle',
            requirementType: 'reactions',
            requirementValue: 10,
            expReward: 50,
            coinReward: 3,
            resetType: 'daily'
        },
        {
            id: 'mission-daily-login',
            name: 'Günlük Giriş',
            description: 'Uygulamaya giriş yap',
            requirementType: 'logins',
            requirementValue: 1,
            expReward: 50,
            coinReward: 5,
            resetType: 'daily'
        },

        // Weekly Missions
        {
            id: 'mission-weekly-messages',
            name: 'Haftalık Konuşmacı',
            description: '200 mesaj gönder',
            requirementType: 'messages',
            requirementValue: 200,
            expReward: 500,
            coinReward: 25,
            resetType: 'weekly'
        },
        {
            id: 'mission-weekly-voice',
            name: 'Sesli Kanal Ustası',
            description: 'Sesli kanallarda 60 dakika geçir',
            requirementType: 'voice_minutes',
            requirementValue: 60,
            expReward: 400,
            coinReward: 20,
            resetType: 'weekly'
        },
        {
            id: 'mission-weekly-cosmetic',
            name: 'Stil Ustası',
            description: '5 farklı kozmetik kuşan',
            requirementType: 'cosmetic_equip',
            requirementValue: 5,
            expReward: 300,
            coinReward: 15,
            resetType: 'weekly'
        },

        // One-time Missions
        {
            id: 'mission-once-first-purchase',
            name: 'İlk Alışveriş',
            description: 'Mağazadan bir kozmetik satın al',
            requirementType: 'purchases',
            requirementValue: 1,
            expReward: 200,
            coinReward: 50,
            resetType: 'once'
        },
        {
            id: 'mission-once-voice-veteran',
            name: 'Ses Ustası',
            description: 'Sesli kanallarda toplam 300 dakika geçir',
            requirementType: 'voice_minutes',
            requirementValue: 300,
            expReward: 1000,
            coinReward: 100,
            resetType: 'once'
        }
    ],

    isActive: true
};

// ─── HELPERS ───
export const getSeasonDaysRemaining = (season: Season): number => {
    const now = new Date();
    const diff = season.endDate.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export const getSeasonProgress = (currentLevel: number, maxLevel: number): number => {
    return Math.min(100, (currentLevel / maxLevel) * 100);
};

export const getRewardAtLevel = (
    level: number,
    track: 'free' | 'premium',
    season: Season
): BattlePassReward | undefined => {
    const rewards = track === 'free' ? season.freeTrackRewards : season.premiumTrackRewards;
    return rewards.find(r => r.level === level);
};
