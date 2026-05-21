// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// ✨ CARD EFFECTS & NAME EFFECTS
// Premium cosmetic effects for profile cards and usernames
// ═══════════════════════════════════════════════════════════════

import type { CardEffect, NameEffect, RarityLevel, MembershipTier } from '../../types/cosmetics';

// ─── CARD EFFECT HELPERS ───
const createCardEffect = (
    id: string,
    name: string,
    rarity: RarityLevel,
    requiredTier: MembershipTier | undefined,
    coinPrice: number,
    config: Partial<CardEffect>
): CardEffect => ({
    id,
    type: 'card_effect',
    name,
    rarity,
    requiredTier,
    isPurchasable: true,
    coinPrice,
    isLimited: false,
    isActive: true,
    effectType: 'glass',
    backgroundType: 'gradient',
    shadowType: 'subtle',
    hoverScale: 1.02,
    hoverRotate: 0,
    hoverGlow: false,
    hoverLift: 4,
    borderGlow: false,
    holographicEnabled: false,
    particleOverlay: false,
    ...config
});

// ─── NAME EFFECT HELPERS ───
const createNameEffect = (
    id: string,
    name: string,
    rarity: RarityLevel,
    requiredTier: MembershipTier | undefined,
    coinPrice: number,
    config: Partial<NameEffect>
): NameEffect => ({
    id,
    type: 'name_effect',
    name,
    rarity,
    requiredTier,
    isPurchasable: true,
    coinPrice,
    isLimited: false,
    isActive: true,
    colorType: 'solid',
    colors: ['#ffffff'],
    animationType: 'none',
    animationSpeed: 'medium',
    textGlow: false,
    ...config
});

// ═══════════════════════════════════════════════════════════════
// 🃏 CARD EFFECTS (15 Effects)
// ═══════════════════════════════════════════════════════════════

export const CARD_EFFECTS: CardEffect[] = [
    // Free
    createCardEffect('glass-subtle', 'Hafif Cam', 'common', undefined, 0, {
        effectType: 'glass',
        backgroundValue: 'rgba(30, 30, 46, 0.6)',
        backgroundBlur: 10,
        cssProperties: {
            background: 'rgba(30, 30, 46, 0.6)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
        }
    }),

    // Rift+
    createCardEffect('glass-frosted', 'Buzlu Cam', 'rare', 'rift_plus', 200, {
        effectType: 'glass',
        backgroundValue: 'rgba(30, 30, 46, 0.8)',
        backgroundBlur: 20,
        shadowType: 'medium',
        cssProperties: {
            background: 'rgba(30, 30, 46, 0.8)',
            backdropFilter: 'blur(20px) saturate(1.5)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }
    }),

    createCardEffect('neon-blue', 'Mavi Neon', 'rare', 'rift_plus', 250, {
        effectType: 'neon',
        borderGlow: true,
        shadowColor: '#3b82f6',
        cssProperties: {
            background: 'rgba(15, 15, 30, 0.9)',
            border: '2px solid #3b82f6',
            boxShadow: '0 0 10px #3b82f6, 0 0 20px rgba(59, 130, 246, 0.5), inset 0 0 20px rgba(59, 130, 246, 0.1)'
        }
    }),

    createCardEffect('neon-pink', 'Pembe Neon', 'rare', 'rift_plus', 250, {
        effectType: 'neon',
        borderGlow: true,
        shadowColor: '#ec4899',
        cssProperties: {
            background: 'rgba(15, 15, 30, 0.9)',
            border: '2px solid #ec4899',
            boxShadow: '0 0 10px #ec4899, 0 0 20px rgba(236, 72, 153, 0.5), inset 0 0 20px rgba(236, 72, 153, 0.1)'
        }
    }),

    createCardEffect('neon-green', 'Yeşil Neon', 'rare', 'rift_plus', 250, {
        effectType: 'neon',
        borderGlow: true,
        shadowColor: '#22c55e',
        cssProperties: {
            background: 'rgba(15, 15, 30, 0.9)',
            border: '2px solid #22c55e',
            boxShadow: '0 0 10px #22c55e, 0 0 20px rgba(34, 197, 94, 0.5)'
        }
    }),

    // Rift Pro
    createCardEffect('holographic-card', 'Holografik Kart', 'epic', 'rift_pro', 500, {
        effectType: 'holographic',
        holographicEnabled: true,
        holographicColors: ['#ff0080', '#40e0d0', '#7b68ee'],
        cssProperties: {
            border: '2px solid rgba(255, 255, 255, 0.3)'
        }
    }),

    createCardEffect('3d-depth', '3D Derinlik', 'epic', 'rift_pro', 450, {
        effectType: '3d',
        shadowType: 'dramatic',
        hoverScale: 1.05,
        hoverLift: 20,
        cssProperties: {
            background: 'rgba(20, 20, 40, 0.95)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4), 0 10px 20px rgba(0, 0, 0, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
        }
    }),

    createCardEffect('breathing-glow', 'Nefes Alan Parıltı', 'epic', 'rift_pro', 400, {
        borderGlow: true,
        borderAnimation: 'breathing',
        cssProperties: {
            background: 'rgba(20, 20, 40, 0.9)',
            border: '2px solid rgba(139, 92, 246, 0.5)'
        }
    }),

    // Rift Ultimate
    createCardEffect('aurora-card', 'Aurora Kartı', 'legendary', 'rift_ultimate', 800, {
        effectType: 'aurora',
        particleOverlay: true,
        particleType: 'sparkle',
        cssProperties: {
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(59, 130, 246, 0.2))'
        }
    }),

    createCardEffect('galaxy-card', 'Galaksi Kartı', 'legendary', 'rift_ultimate', 900, {
        effectType: 'galaxy',
        particleOverlay: true,
        particleType: 'stars',
        cssProperties: {
            background: 'radial-gradient(ellipse at center, #1e1b4b 0%, #0f0f1a 100%)'
        }
    }),

    createCardEffect('fire-card', 'Ateş Kartı', 'mythic', 'rift_ultimate', 1200, {
        effectType: 'aurora',
        particleOverlay: true,
        particleType: 'fire',
        cssProperties: {
            background: 'linear-gradient(180deg, #1a0a00 0%, #2d1a00 100%)',
            border: '2px solid #f97316',
            boxShadow: '0 0 30px rgba(249, 115, 22, 0.4)'
        }
    }),

    createCardEffect('void-card', 'Boşluk Kartı', 'exclusive', 'rift_ultimate', 1500, {
        effectType: 'void',
        particleOverlay: true,
        particleType: 'void',
        cssProperties: {
            background: 'radial-gradient(circle at center, rgba(88, 28, 135, 0.3) 0%, #000 100%)',
            border: '2px solid rgba(139, 92, 246, 0.5)',
            boxShadow: 'inset 0 0 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(88, 28, 135, 0.3)'
        }
    }),

    createCardEffect('ice-card', 'Buz Kartı', 'legendary', 'rift_ultimate', 850, {
        particleOverlay: true,
        particleType: 'ice',
        cssProperties: {
            background: 'linear-gradient(180deg, rgba(103, 232, 249, 0.1), rgba(14, 165, 233, 0.2))',
            border: '2px solid rgba(103, 232, 249, 0.5)',
            boxShadow: '0 0 20px rgba(103, 232, 249, 0.3)'
        }
    }),

    createCardEffect('sakura-card', 'Sakura Kartı', 'mythic', 'rift_ultimate', 1000, {
        particleOverlay: true,
        particleType: 'petals',
        cssProperties: {
            background: 'linear-gradient(180deg, rgba(249, 168, 212, 0.1), rgba(236, 72, 153, 0.15))',
            border: '2px solid rgba(249, 168, 212, 0.5)'
        }
    }),

    createCardEffect('lightning-card', 'Şimşek Kartı', 'mythic', 'rift_ultimate', 1100, {
        particleOverlay: true,
        particleType: 'lightning',
        cssProperties: {
            background: 'linear-gradient(180deg, #1f2937 0%, #111827 100%)',
            border: '2px solid #fde047',
            boxShadow: '0 0 20px rgba(253, 224, 71, 0.3)'
        }
    })
];

// ═══════════════════════════════════════════════════════════════
// 📛 NAME EFFECTS (20 Effects)
// ═══════════════════════════════════════════════════════════════

export const NAME_EFFECTS: NameEffect[] = [
    // Free Solid Colors
    createNameEffect('name-default', 'Varsayılan', 'common', undefined, 0, {
        colors: ['#ffffff']
    }),
    createNameEffect('name-blue', 'Mavi', 'common', undefined, 25, {
        colors: ['#3b82f6']
    }),
    createNameEffect('name-green', 'Yeşil', 'common', undefined, 25, {
        colors: ['#10b981']
    }),
    createNameEffect('name-red', 'Kırmızı', 'common', undefined, 25, {
        colors: ['#ef4444']
    }),
    createNameEffect('name-purple', 'Mor', 'common', undefined, 25, {
        colors: ['#8b5cf6']
    }),
    createNameEffect('name-pink', 'Pembe', 'common', undefined, 25, {
        colors: ['#ec4899']
    }),
    createNameEffect('name-gold', 'Altın', 'uncommon', undefined, 75, {
        colors: ['#fbbf24']
    }),

    // Rift+ Gradients
    createNameEffect('name-gradient-sunset', 'Gün Batımı Gradient', 'rare', 'rift_plus', 150, {
        colorType: 'gradient',
        colors: ['#f97316', '#ef4444', '#ec4899'],
        cssProperties: {
            background: 'linear-gradient(90deg, #f97316, #ef4444, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
        }
    }),

    createNameEffect('name-gradient-ocean', 'Okyanus Gradient', 'rare', 'rift_plus', 150, {
        colorType: 'gradient',
        colors: ['#06b6d4', '#3b82f6', '#8b5cf6'],
        cssProperties: {
            background: 'linear-gradient(90deg, #06b6d4, #3b82f6, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
        }
    }),

    createNameEffect('name-gradient-nature', 'Doğa Gradient', 'rare', 'rift_plus', 150, {
        colorType: 'gradient',
        colors: ['#22c55e', '#10b981', '#14b8a6'],
        cssProperties: {
            background: 'linear-gradient(90deg, #22c55e, #10b981, #14b8a6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
        }
    }),

    // Rift Pro Animated
    createNameEffect('name-animated-rainbow', 'Animasyonlu Gökkuşağı', 'epic', 'rift_pro', 400, {
        colorType: 'animated',
        animationType: 'wave',
        colors: ['#ef4444', '#f97316', '#fbbf24', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899']
    }),

    createNameEffect('name-glow-blue', 'Mavi Parıltı', 'epic', 'rift_pro', 350, {
        colorType: 'solid',
        colors: ['#60a5fa'],
        textGlow: true,
        textGlowColor: '#3b82f6',
        cssProperties: {
            color: '#60a5fa',
            textShadow: '0 0 10px #3b82f6, 0 0 20px #3b82f6, 0 0 30px #3b82f6'
        }
    }),

    createNameEffect('name-glow-pink', 'Pembe Parıltı', 'epic', 'rift_pro', 350, {
        colorType: 'solid',
        colors: ['#f472b6'],
        textGlow: true,
        textGlowColor: '#ec4899',
        cssProperties: {
            color: '#f472b6',
            textShadow: '0 0 10px #ec4899, 0 0 20px #ec4899, 0 0 30px #ec4899'
        }
    }),

    createNameEffect('name-glow-green', 'Yeşil Parıltı', 'epic', 'rift_pro', 350, {
        colorType: 'solid',
        colors: ['#4ade80'],
        textGlow: true,
        textGlowColor: '#22c55e'
    }),

    // Rift Ultimate Special
    createNameEffect('name-holographic', 'Holografik İsim', 'legendary', 'rift_ultimate', 750, {
        colorType: 'animated',
        animationType: 'wave',
        colors: ['#ff0080', '#ff8c00', '#40e0d0', '#7b68ee']
    }),

    createNameEffect('name-fire', 'Ateş İsim', 'legendary', 'rift_ultimate', 700, {
        colorType: 'animated',
        colors: ['#fbbf24', '#f97316', '#ef4444']
    }),

    createNameEffect('name-glitch', 'Glitch İsim', 'mythic', 'rift_ultimate', 900, {
        colorType: 'animated',
        animationType: 'glitch',
        colors: ['#22d3ee', '#ff0080', '#00ff00']
    }),

    createNameEffect('name-wave', 'Dalga İsim', 'mythic', 'rift_ultimate', 850, {
        colorType: 'animated',
        animationType: 'wave',
        colors: ['#3b82f6', '#8b5cf6']
    }),

    createNameEffect('name-typewriter', 'Daktilo İsim', 'exclusive', 'rift_ultimate', 1200, {
        colorType: 'solid',
        animationType: 'typewriter',
        colors: ['#22d3ee']
    })
];

// ═══════════════════════════════════════════════════════════════
// 📦 EXPORTS
// ═══════════════════════════════════════════════════════════════

export const CARD_EFFECTS_BY_ID: Record<string, CardEffect> = CARD_EFFECTS.reduce((acc, effect) => {
    acc[effect.id] = effect;
    return acc;
}, {} as Record<string, CardEffect>);

export const NAME_EFFECTS_BY_ID: Record<string, NameEffect> = NAME_EFFECTS.reduce((acc, effect) => {
    acc[effect.id] = effect;
    return acc;
}, {} as Record<string, NameEffect>);
