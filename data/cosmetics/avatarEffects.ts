// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// ✨ AVATAR EFFECTS DEFINITIONS
// Aura and glow effects for user avatars
// ═══════════════════════════════════════════════════════════════

import type { RarityLevel, MembershipTier } from '../../types/cosmetics';

export interface AvatarEffect {
    id: string;
    type: 'avatar_effect';
    name: string;
    description: string;
    rarity: RarityLevel;
    requiredTier?: MembershipTier;
    isPurchasable: boolean;
    coinPrice: number;
    isLimited: boolean;
    isActive: boolean;

    // Effect properties
    effectType: 'aura' | 'glow' | 'sparkle' | 'ring' | 'particles';
    colors: string[];
    animated: boolean;
    animationType?: 'pulse' | 'rotate' | 'breathe' | 'rainbow' | 'wave';
    animationSpeed?: 'slow' | 'medium' | 'fast';
    intensity: 'subtle' | 'medium' | 'strong';
    cssProperties?: Record<string, string | number>;
    keyframes?: string;
}

// Helper to create avatar effect
const createAvatarEffect = (
    id: string,
    name: string,
    rarity: RarityLevel,
    requiredTier: MembershipTier | undefined,
    coinPrice: number,
    config: Partial<AvatarEffect>
): AvatarEffect => ({
    id,
    type: 'avatar_effect',
    name,
    description: config.description || `${name} efekti`,
    rarity,
    requiredTier,
    isPurchasable: true,
    coinPrice,
    isLimited: false,
    isActive: true,
    effectType: 'glow',
    colors: ['#8b5cf6'],
    animated: false,
    intensity: 'medium',
    ...config
});

// ═══════════════════════════════════════════════════════════════
// 📦 AVATAR EFFECTS
// ═══════════════════════════════════════════════════════════════

export const AVATAR_EFFECTS: AvatarEffect[] = [
    // ─── RIFT+ EFFECTS ───
    createAvatarEffect('effect-sparkle-subtle', 'Hafif Işıltı', 'rare', 'rift_plus', 200, {
        description: 'Avatarınız etrafında hafif ışıltılar',
        effectType: 'sparkle',
        colors: ['#ffffff', '#fef08a', '#fde047'],
        animated: true,
        animationType: 'pulse',
        animationSpeed: 'slow',
        intensity: 'subtle'
    }),

    createAvatarEffect('effect-glow-soft', 'Yumuşak Parıltı', 'rare', 'rift_plus', 175, {
        description: 'Avatarınız yumuşak bir ışıkla çevrelenir',
        effectType: 'glow',
        colors: ['#3b82f6'],
        animated: true,
        animationType: 'breathe',
        animationSpeed: 'slow',
        intensity: 'subtle',
        cssProperties: {
            boxShadow: '0 0 15px rgba(59, 130, 246, 0.4), 0 0 30px rgba(59, 130, 246, 0.2)'
        }
    }),

    createAvatarEffect('effect-ring-pulse', 'Nabız Halkası', 'rare', 'rift_plus', 225, {
        description: 'Avatarınız etrafında nabız atan halka',
        effectType: 'ring',
        colors: ['#8b5cf6'],
        animated: true,
        animationType: 'pulse',
        animationSpeed: 'medium',
        intensity: 'medium'
    }),

    // ─── RIFT PRO EFFECTS ───
    createAvatarEffect('effect-aura-blue', 'Mavi Aura', 'epic', 'rift_pro', 400, {
        description: 'Mistik mavi aura efekti',
        effectType: 'aura',
        colors: ['#3b82f6', '#60a5fa', '#93c5fd'],
        animated: true,
        animationType: 'breathe',
        animationSpeed: 'medium',
        intensity: 'medium',
        cssProperties: {
            boxShadow: '0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(59, 130, 246, 0.3), 0 0 60px rgba(59, 130, 246, 0.1)'
        }
    }),

    createAvatarEffect('effect-aura-purple', 'Mor Aura', 'epic', 'rift_pro', 400, {
        description: 'Büyülü mor aura efekti',
        effectType: 'aura',
        colors: ['#8b5cf6', '#a78bfa', '#c4b5fd'],
        animated: true,
        animationType: 'breathe',
        animationSpeed: 'medium',
        intensity: 'medium',
        cssProperties: {
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.5), 0 0 40px rgba(139, 92, 246, 0.3), 0 0 60px rgba(139, 92, 246, 0.1)'
        }
    }),

    createAvatarEffect('effect-particles-gold', 'Altın Parçacıklar', 'epic', 'rift_pro', 500, {
        description: 'Altın parçacıklar avatarınız etrafında döner',
        effectType: 'particles',
        colors: ['#fbbf24', '#f59e0b', '#d97706'],
        animated: true,
        animationType: 'rotate',
        animationSpeed: 'medium',
        intensity: 'medium'
    }),

    // ─── RIFT ULTIMATE EFFECTS ───
    createAvatarEffect('effect-aura-fire', 'Ateş Aurası', 'legendary', 'rift_ultimate', 800, {
        description: 'Ateşli aura - sizi ısıtır, düşmanları korkutur!',
        effectType: 'aura',
        colors: ['#ff4500', '#ff6b35', '#ff8c00', '#ffd700'],
        animated: true,
        animationType: 'wave',
        animationSpeed: 'fast',
        intensity: 'strong',
        cssProperties: {
            boxShadow: '0 0 25px rgba(255, 69, 0, 0.6), 0 0 50px rgba(255, 140, 0, 0.4), 0 0 75px rgba(255, 215, 0, 0.2)'
        }
    }),

    createAvatarEffect('effect-aura-ice', 'Buz Aurası', 'legendary', 'rift_ultimate', 800, {
        description: 'Kristal buz aurası - soğukkanlılığın simgesi',
        effectType: 'aura',
        colors: ['#67e8f9', '#a5f3fc', '#cffafe', '#ffffff'],
        animated: true,
        animationType: 'breathe',
        animationSpeed: 'slow',
        intensity: 'strong',
        cssProperties: {
            boxShadow: '0 0 25px rgba(103, 232, 249, 0.6), 0 0 50px rgba(165, 243, 252, 0.4), 0 0 75px rgba(207, 250, 254, 0.2)'
        }
    }),

    createAvatarEffect('effect-aura-rainbow', 'Gökkuşağı Aurası', 'mythic', 'rift_ultimate', 1200, {
        description: 'Tüm renklerin dansı - efsanevi aura',
        effectType: 'aura',
        colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'],
        animated: true,
        animationType: 'rainbow',
        animationSpeed: 'medium',
        intensity: 'strong'
    }),

    createAvatarEffect('effect-aura-void', 'Boşluk Aurası', 'exclusive', 'rift_ultimate', 2000, {
        description: 'Karanlığın gücü - nadir ve güçlü',
        effectType: 'aura',
        colors: ['#581c87', '#7c3aed', '#0c0a09'],
        animated: true,
        animationType: 'pulse',
        animationSpeed: 'slow',
        intensity: 'strong',
        cssProperties: {
            boxShadow: '0 0 30px rgba(88, 28, 135, 0.7), 0 0 60px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(88, 28, 135, 0.3)'
        }
    }),

    createAvatarEffect('effect-cosmic-dust', 'Kozmik Toz', 'mythic', 'rift_ultimate', 1500, {
        description: 'Yıldız tozu avatarınızı çevreler',
        effectType: 'particles',
        colors: ['#8b5cf6', '#ec4899', '#3b82f6', '#fbbf24', '#ffffff'],
        animated: true,
        animationType: 'rotate',
        animationSpeed: 'slow',
        intensity: 'strong'
    }),

    createAvatarEffect('effect-phoenix-glow', 'Phoenix Parıltısı', 'exclusive', 'rift_ultimate', 1800, {
        description: 'Anka kuşunun ateşi - yeniden doğuşun simgesi',
        effectType: 'aura',
        colors: ['#ff4500', '#ffd700', '#ff8c00'],
        animated: true,
        animationType: 'wave',
        animationSpeed: 'medium',
        intensity: 'strong',
        cssProperties: {
            boxShadow: '0 0 30px rgba(255, 69, 0, 0.6), 0 0 60px rgba(255, 215, 0, 0.4), 0 0 90px rgba(255, 140, 0, 0.2)'
        }
    })
];

// ID ile avatar effect bul
export const AVATAR_EFFECTS_BY_ID: Record<string, AvatarEffect> = AVATAR_EFFECTS.reduce(
    (acc, effect) => ({ ...acc, [effect.id]: effect }),
    {}
);

// Tier'a göre filtreleme
export const getAvatarEffectsByTier = (tier: MembershipTier | undefined): AvatarEffect[] => {
    const tierLevel: Record<MembershipTier, number> = {
        free: 0,
        rift_plus: 1,
        rift_pro: 2,
        rift_ultimate: 3
    };

    const userLevel = tier ? tierLevel[tier] : 0;

    return AVATAR_EFFECTS.filter(effect => {
        if (!effect.requiredTier) return true;
        return tierLevel[effect.requiredTier] <= userLevel;
    });
};
