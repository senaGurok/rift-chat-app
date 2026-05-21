// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🎰 CHANCE GAMES DATA
// Mystery Box and Wheel of Fortune configurations
// ═══════════════════════════════════════════════════════════════

import type { RarityLevel } from '../../types/cosmetics';

// ─── MYSTERY BOX ───
export interface MysteryBox {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: RarityLevel;
    previewImage?: string;
    openAnimation: string;
    coinPrice: number;
    realPrice?: number;
    lootTable: LootItem[];
    guaranteedRarity?: RarityLevel;
    isLimited: boolean;
    maxPurchases?: number;
    purchaseLimitPerUser?: number;
    isActive: boolean;
}

export interface LootItem {
    cosmeticId: string;
    weight: number;
    guaranteed?: boolean;
}

export const MYSTERY_BOXES: MysteryBox[] = [
    {
        id: 'box-common',
        name: 'Temel Kutu',
        description: 'Yaygın ve nadir değil kozmetikler içerir',
        icon: '📦',
        rarity: 'common',
        openAnimation: 'box-open-basic',
        coinPrice: 50,
        lootTable: [
            { cosmeticId: 'random-common', weight: 70 },
            { cosmeticId: 'random-uncommon', weight: 25 },
            { cosmeticId: 'random-rare', weight: 5 }
        ],
        isLimited: false,
        isActive: true
    },
    {
        id: 'box-rare',
        name: 'Nadir Kutu',
        description: 'En az nadir kozmetik garantili',
        icon: '🎁',
        rarity: 'rare',
        openAnimation: 'box-open-rare',
        coinPrice: 150,
        lootTable: [
            { cosmeticId: 'random-rare', weight: 60 },
            { cosmeticId: 'random-epic', weight: 30 },
            { cosmeticId: 'random-legendary', weight: 10 }
        ],
        guaranteedRarity: 'rare',
        isLimited: false,
        isActive: true
    },
    {
        id: 'box-epic',
        name: 'Epik Kutu',
        description: 'En az epik kozmetik garantili',
        icon: '✨',
        rarity: 'epic',
        openAnimation: 'box-open-epic',
        coinPrice: 350,
        lootTable: [
            { cosmeticId: 'random-epic', weight: 60 },
            { cosmeticId: 'random-legendary', weight: 30 },
            { cosmeticId: 'random-mythic', weight: 10 }
        ],
        guaranteedRarity: 'epic',
        isLimited: false,
        isActive: true
    },
    {
        id: 'box-legendary',
        name: 'Efsanevi Kutu',
        description: 'En az efsanevi kozmetik garantili!',
        icon: '👑',
        rarity: 'legendary',
        openAnimation: 'box-open-legendary',
        coinPrice: 750,
        lootTable: [
            { cosmeticId: 'random-legendary', weight: 70 },
            { cosmeticId: 'random-mythic', weight: 25 },
            { cosmeticId: 'random-exclusive', weight: 5 }
        ],
        guaranteedRarity: 'legendary',
        isLimited: true,
        purchaseLimitPerUser: 5,
        isActive: true
    },
    {
        id: 'box-seasonal-winter',
        name: 'Kış Sezonu Kutusu',
        description: 'Özel kış temalı kozmetikler',
        icon: '❄️',
        rarity: 'epic',
        openAnimation: 'box-open-winter',
        coinPrice: 400,
        lootTable: [
            { cosmeticId: 'frame-ice-static', weight: 30 },
            { cosmeticId: 'frame-snowflake', weight: 30 },
            { cosmeticId: 'banner-winter', weight: 25 },
            { cosmeticId: 'effect-frost', weight: 15 }
        ],
        isLimited: true,
        maxPurchases: 1000,
        isActive: true
    }
];

// ─── WHEEL OF FORTUNE ───
export interface WheelReward {
    id: string;
    name: string;
    rewardType: 'coins' | 'cosmetic' | 'mystery_box' | 'nothing' | 'jackpot' | 'free_spin' | 'material';
    rewardValue?: number;
    rewardCosmeticId?: string;
    rewardBoxId?: string;
    rewardMaterialId?: string;
    weight: number;
    segmentColor: string;
    icon: string;
    displayOrder: number;
}

export const WHEEL_REWARDS: WheelReward[] = [
    {
        id: 'wheel-5coin',
        name: '5 Coin',
        rewardType: 'coins',
        rewardValue: 5,
        weight: 30,
        segmentColor: '#6b7280',
        icon: '🪙',
        displayOrder: 0
    },
    {
        id: 'wheel-10coin',
        name: '10 Coin',
        rewardType: 'coins',
        rewardValue: 10,
        weight: 25,
        segmentColor: '#22c55e',
        icon: '🪙',
        displayOrder: 1
    },
    {
        id: 'wheel-25coin',
        name: '25 Coin',
        rewardType: 'coins',
        rewardValue: 25,
        weight: 15,
        segmentColor: '#3b82f6',
        icon: '🪙',
        displayOrder: 2
    },
    {
        id: 'wheel-50coin',
        name: '50 Coin',
        rewardType: 'coins',
        rewardValue: 50,
        weight: 10,
        segmentColor: '#8b5cf6',
        icon: '🪙',
        displayOrder: 3
    },
    {
        id: 'wheel-100coin',
        name: '100 Coin',
        rewardType: 'coins',
        rewardValue: 100,
        weight: 5,
        segmentColor: '#f59e0b',
        icon: '🪙',
        displayOrder: 4
    },
    {
        id: 'wheel-nothing',
        name: 'Boş',
        rewardType: 'nothing',
        weight: 10,
        segmentColor: '#1f2937',
        icon: '❌',
        displayOrder: 5
    },
    {
        id: 'wheel-respin',
        name: 'Tekrar Çevir',
        rewardType: 'free_spin',
        rewardValue: 1,
        weight: 4,
        segmentColor: '#ec4899',
        icon: '🔄',
        displayOrder: 6
    },
    {
        id: 'wheel-jackpot',
        name: 'JACKPOT!',
        rewardType: 'jackpot',
        rewardValue: 1000,
        weight: 1,
        segmentColor: '#ef4444',
        icon: '🎰',
        displayOrder: 7
    }
];

// ─── WHEEL CONFIGURATION ───
export const WHEEL_CONFIG = {
    freeSpinsPerDay: 1,
    extraSpinCost: 25, // Coins
    jackpotGuaranteeAfter: 100, // 100 çevirişte garanti jackpot
    spinDuration: 4000, // ms

    // Premium tier bonuses
    tierBonuses: {
        free: { extraSpins: 0, jackpotBonus: 0 },
        rift_plus: { extraSpins: 1, jackpotBonus: 100 },
        rift_pro: { extraSpins: 2, jackpotBonus: 250 },
        rift_ultimate: { extraSpins: 3, jackpotBonus: 500 }
    }
};

// ─── MYSTERY BOX ANIMATION CONFIG ───
export const MYSTERY_BOX_ANIMATION = {
    phases: [
        { name: 'anticipation', duration: 1000, animation: 'box-shake', particles: 'sparkle-burst' },
        { name: 'opening', duration: 800, animation: 'lid-flip', particles: 'energy-release', sound: 'box-open' },
        { name: 'reveal', duration: 1500, animation: 'item-rise', particles: 'rarity-confetti', sound: 'rarity-fanfare' },
        { name: 'celebration', duration: 2000, animation: 'item-spin-showcase', particles: 'continuous-sparkle' }
    ],

    rarityEffects: {
        common: { confettiColor: '#6b7280', fanfare: 'subtle' },
        uncommon: { confettiColor: '#22c55e', fanfare: 'nice' },
        rare: { confettiColor: '#3b82f6', fanfare: 'exciting' },
        epic: { confettiColor: '#8b5cf6', fanfare: 'amazing', screenShake: true },
        legendary: { confettiColor: '#f59e0b', fanfare: 'legendary', screenShake: true, lightBeam: true },
        mythic: { confettiColor: '#ef4444', fanfare: 'mythic', screenShake: true, lightBeam: true, slowMotion: true },
        exclusive: { confettiColor: 'rainbow', fanfare: 'exclusive', screenShake: true, lightBeam: true, slowMotion: true, specialVFX: true }
    }
};

// ─── HELPERS ───
export const MYSTERY_BOXES_BY_ID = MYSTERY_BOXES.reduce(
    (acc, box) => ({ ...acc, [box.id]: box }),
    {} as Record<string, MysteryBox>
);

export const WHEEL_REWARDS_BY_ID = WHEEL_REWARDS.reduce(
    (acc, reward) => ({ ...acc, [reward.id]: reward }),
    {} as Record<string, WheelReward>
);

// Calculate weighted random selection
export const selectFromLootTable = (lootTable: LootItem[]): string => {
    const totalWeight = lootTable.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (const item of lootTable) {
        random -= item.weight;
        if (random <= 0) return item.cosmeticId;
    }

    return lootTable[0].cosmeticId;
};

export const selectWheelReward = (rewards: WheelReward[]): WheelReward => {
    const totalWeight = rewards.reduce((sum, r) => sum + r.weight, 0);
    let random = Math.random() * totalWeight;

    for (const reward of rewards) {
        random -= reward.weight;
        if (random <= 0) return reward;
    }

    return rewards[0];
};
