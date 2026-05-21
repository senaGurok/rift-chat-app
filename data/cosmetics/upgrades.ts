// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// ⬆️ UPGRADE MATERIALS & LEVELS
// Cosmetic upgrade system data
// ═══════════════════════════════════════════════════════════════

import type { RarityLevel } from '../../types/cosmetics';

export type CosmeticLevel = 'base' | 'enhanced' | 'superior' | 'legendary' | 'mythic';

export interface UpgradeMaterial {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: RarityLevel;
    dropSource: 'daily' | 'achievement' | 'purchase' | 'event' | 'mystery_box' | 'milestone';
    dropRate?: number;
}

export interface LevelConfig {
    level: CosmeticLevel;
    name: string;
    color: string;
    expRequired: number;
    bonuses: string[];
    materialsRequired: { materialId: string; quantity: number }[];
    coinsRequired: number;
}

// ─── UPGRADE MATERIALS ───
export const UPGRADE_MATERIALS: UpgradeMaterial[] = [
    {
        id: 'sparkle-dust',
        name: 'Parıltı Tozu',
        description: 'Temel yükseltme malzemesi. Günlük ödüllerden kazanılır.',
        icon: '✨',
        rarity: 'common',
        dropSource: 'daily',
        dropRate: 0.8
    },
    {
        id: 'energy-crystal',
        name: 'Enerji Kristali',
        description: 'Orta seviye yükseltme malzemesi. Başarımlardan kazanılır.',
        icon: '💎',
        rarity: 'rare',
        dropSource: 'achievement'
    },
    {
        id: 'cosmic-essence',
        name: 'Kozmik Öz',
        description: 'Nadir yükseltme malzemesi. Etkinliklerden kazanılır.',
        icon: '🌟',
        rarity: 'epic',
        dropSource: 'event'
    },
    {
        id: 'legend-shard',
        name: 'Efsane Parçası',
        description: 'Efsanevi yükseltme malzemesi. Mystery boxlardan çıkar.',
        icon: '👑',
        rarity: 'legendary',
        dropSource: 'mystery_box',
        dropRate: 0.05
    },
    {
        id: 'mythic-ore',
        name: 'Mitik Cevher',
        description: 'En nadir yükseltme malzemesi. Sadece milestone ödüllerinden.',
        icon: '🔥',
        rarity: 'mythic',
        dropSource: 'milestone'
    }
];

// ─── LEVEL CONFIGURATIONS ───
export const LEVEL_CONFIGS: LevelConfig[] = [
    {
        level: 'base',
        name: 'Temel',
        color: '#6b7280',
        expRequired: 0,
        bonuses: [],
        materialsRequired: [],
        coinsRequired: 0
    },
    {
        level: 'enhanced',
        name: 'Geliştirilmiş',
        color: '#22c55e',
        expRequired: 100,
        bonuses: ['subtle_glow'],
        materialsRequired: [
            { materialId: 'sparkle-dust', quantity: 10 }
        ],
        coinsRequired: 50
    },
    {
        level: 'superior',
        name: 'Üstün',
        color: '#3b82f6',
        expRequired: 500,
        bonuses: ['enhanced_glow', 'particle_trail'],
        materialsRequired: [
            { materialId: 'sparkle-dust', quantity: 25 },
            { materialId: 'energy-crystal', quantity: 5 }
        ],
        coinsRequired: 150
    },
    {
        level: 'legendary',
        name: 'Efsanevi',
        color: '#f59e0b',
        expRequired: 2000,
        bonuses: ['golden_aura', 'unique_particles', 'sound_effect'],
        materialsRequired: [
            { materialId: 'sparkle-dust', quantity: 50 },
            { materialId: 'energy-crystal', quantity: 15 },
            { materialId: 'cosmic-essence', quantity: 5 },
            { materialId: 'legend-shard', quantity: 1 }
        ],
        coinsRequired: 500
    },
    {
        level: 'mythic',
        name: 'Mitik',
        color: '#ef4444',
        expRequired: 10000,
        bonuses: ['rainbow_effects', 'custom_animation', 'unique_sound', 'title_unlock'],
        materialsRequired: [
            { materialId: 'sparkle-dust', quantity: 100 },
            { materialId: 'energy-crystal', quantity: 30 },
            { materialId: 'cosmic-essence', quantity: 15 },
            { materialId: 'legend-shard', quantity: 5 },
            { materialId: 'mythic-ore', quantity: 1 }
        ],
        coinsRequired: 2000
    }
];

// ─── EXPERIENCE SOURCES ───
export const EXP_SOURCES = [
    { source: 'equip_time', expPerHour: 1, description: 'Kozmetiği takılı tutma' },
    { source: 'profile_views', expPerView: 0.5, description: 'Profilin görüntülenmesi' },
    { source: 'compliments', expPerCompliment: 5, description: 'Outfit beğenisi alma' },
    { source: 'material_use', expPerMaterial: 10, description: 'Malzeme kullanımı' }
];

// ─── HELPERS ───
export const MATERIALS_BY_ID = UPGRADE_MATERIALS.reduce(
    (acc, mat) => ({ ...acc, [mat.id]: mat }),
    {} as Record<string, UpgradeMaterial>
);

export const LEVEL_BY_NAME = LEVEL_CONFIGS.reduce(
    (acc, config) => ({ ...acc, [config.level]: config }),
    {} as Record<CosmeticLevel, LevelConfig>
);

export const getNextLevel = (current: CosmeticLevel): CosmeticLevel | null => {
    const order: CosmeticLevel[] = ['base', 'enhanced', 'superior', 'legendary', 'mythic'];
    const currentIndex = order.indexOf(current);
    return currentIndex < order.length - 1 ? order[currentIndex + 1] : null;
};

export const canUpgrade = (
    currentLevel: CosmeticLevel,
    currentExp: number,
    materials: Record<string, number>,
    coins: number
): boolean => {
    const nextLevel = getNextLevel(currentLevel);
    if (!nextLevel) return false;

    const config = LEVEL_BY_NAME[nextLevel];
    if (currentExp < config.expRequired) return false;
    if (coins < config.coinsRequired) return false;

    for (const req of config.materialsRequired) {
        if ((materials[req.materialId] || 0) < req.quantity) return false;
    }

    return true;
};
