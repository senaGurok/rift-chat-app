// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🔮 FUSION RECIPES & CATALYSTS
// Cosmetic crafting/fusion system data
// ═══════════════════════════════════════════════════════════════

import type { RarityLevel, MembershipTier } from '../../types/cosmetics';

export interface FusionRecipe {
    id: string;
    name: string;
    description: string;
    resultCosmeticId: string;

    // Requirements
    requiredCosmetics: { cosmeticId: string; quantity: number }[];
    requiredCoins: number;
    requiredTier?: MembershipTier;

    // Success
    successRate: number; // 0-100
    failResult: 'refund_partial' | 'nothing' | 'random_lower';

    // Limits
    isLimited: boolean;
    maxCrafts?: number;
    currentCrafts: number;

    isActive: boolean;
}

export interface FusionCatalyst {
    id: string;
    name: string;
    description: string;
    icon: string;
    successBonus: number; // %
    coinPrice: number;
}

// ─── CATALYSTS ───
export const FUSION_CATALYSTS: FusionCatalyst[] = [
    {
        id: 'luck-charm',
        name: 'Şans Tılsımı',
        description: 'Birleştirme başarı şansını %10 artırır',
        icon: '🍀',
        successBonus: 10,
        coinPrice: 50
    },
    {
        id: 'master-essence',
        name: 'Usta Özü',
        description: 'Birleştirme başarı şansını %25 artırır',
        icon: '✨',
        successBonus: 25,
        coinPrice: 150
    },
    {
        id: 'guaranteed-seal',
        name: 'Garanti Mührü',
        description: 'Birleştirmeyi %100 başarılı yapar',
        icon: '🔮',
        successBonus: 100,
        coinPrice: 500
    }
];

// ─── FUSION RECIPES ───
export const FUSION_RECIPES: FusionRecipe[] = [
    // Common -> Uncommon
    {
        id: 'fusion-3common-uncommon',
        name: 'Üç Parçanın Birliği',
        description: '3 yaygın çerçeveyi nadir değil çerçeveye dönüştür',
        resultCosmeticId: 'frame-uncommon-random',
        requiredCosmetics: [{ cosmeticId: 'any-common-frame', quantity: 3 }],
        requiredCoins: 50,
        successRate: 100,
        failResult: 'refund_partial',
        isLimited: false,
        currentCrafts: 0,
        isActive: true
    },

    // Uncommon -> Rare
    {
        id: 'fusion-3uncommon-rare',
        name: 'Nadir Birleşim',
        description: '3 nadir değil çerçeveyi nadir çerçeveye dönüştür',
        resultCosmeticId: 'frame-rare-random',
        requiredCosmetics: [{ cosmeticId: 'any-uncommon-frame', quantity: 3 }],
        requiredCoins: 150,
        successRate: 90,
        failResult: 'refund_partial',
        isLimited: false,
        currentCrafts: 0,
        isActive: true
    },

    // Rare -> Epic
    {
        id: 'fusion-3rare-epic',
        name: 'Epik Dönüşüm',
        description: '3 nadir çerçeveyi epik çerçeveye dönüştür',
        resultCosmeticId: 'frame-epic-random',
        requiredCosmetics: [{ cosmeticId: 'any-rare-frame', quantity: 3 }],
        requiredCoins: 300,
        requiredTier: 'rift_plus',
        successRate: 75,
        failResult: 'random_lower',
        isLimited: false,
        currentCrafts: 0,
        isActive: true
    },

    // Epic -> Legendary
    {
        id: 'fusion-3epic-legendary',
        name: 'Efsanevi Yaratım',
        description: '3 epik çerçeveyi efsanevi çerçeveye dönüştür',
        resultCosmeticId: 'frame-legendary-random',
        requiredCosmetics: [{ cosmeticId: 'any-epic-frame', quantity: 3 }],
        requiredCoins: 500,
        requiredTier: 'rift_pro',
        successRate: 50,
        failResult: 'random_lower',
        isLimited: false,
        currentCrafts: 0,
        isActive: true
    },

    // Special fusion - Phoenix Frame
    {
        id: 'fusion-phoenix-frame',
        name: 'Anka Doğuşu',
        description: 'Ateş ve altın çerçevelerini birleştirerek Anka Çerçevesi yarat',
        resultCosmeticId: 'frame-phoenix-legendary',
        requiredCosmetics: [
            { cosmeticId: 'frame-fire-epic', quantity: 1 },
            { cosmeticId: 'frame-gold-epic', quantity: 1 },
            { cosmeticId: 'any-legendary-frame', quantity: 1 }
        ],
        requiredCoins: 1000,
        requiredTier: 'rift_ultimate',
        successRate: 60,
        failResult: 'random_lower',
        isLimited: true,
        maxCrafts: 100,
        currentCrafts: 0,
        isActive: true
    }
];

// ─── HELPERS ───
export const FUSION_RECIPES_BY_ID = FUSION_RECIPES.reduce(
    (acc, recipe) => ({ ...acc, [recipe.id]: recipe }),
    {} as Record<string, FusionRecipe>
);

export const FUSION_CATALYSTS_BY_ID = FUSION_CATALYSTS.reduce(
    (acc, catalyst) => ({ ...acc, [catalyst.id]: catalyst }),
    {} as Record<string, FusionCatalyst>
);
