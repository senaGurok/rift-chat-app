// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🖼️ PROFILE FRAME DEFINITIONS (45+ Frames)
// Premium profile frame cosmetics organized by tier
// ═══════════════════════════════════════════════════════════════

import type { ProfileFrame, RarityLevel, MembershipTier } from '../../types/cosmetics';

// ─── HELPER: Create Frame ───
const createFrame = (
    id: string,
    name: string,
    rarity: RarityLevel,
    requiredTier: MembershipTier | undefined,
    coinPrice: number,
    config: Partial<ProfileFrame>
): ProfileFrame => ({
    id,
    type: 'profile_frame',
    name,
    rarity,
    requiredTier,
    isPurchasable: true,
    coinPrice,
    isLimited: false,
    isActive: true,
    frameType: 'static',
    borderWidth: 4,
    borderStyle: 'solid',
    borderRadius: 50,
    animationType: 'none',
    animationSpeed: 'medium',
    glowEnabled: false,
    ...config
});

// ═══════════════════════════════════════════════════════════════
// 🆓 FREE TIER FRAMES (10 Frames)
// ═══════════════════════════════════════════════════════════════

export const FREE_FRAMES: ProfileFrame[] = [
    createFrame('basic-circle', 'Temel Daire', 'common', undefined, 0, {
        borderColor: '#6b7280',
        cssProperties: { border: '3px solid #6b7280', borderRadius: '50%' }
    }),

    createFrame('basic-square', 'Temel Kare', 'common', undefined, 0, {
        borderRadius: 12,
        borderColor: '#6b7280',
        cssProperties: { border: '3px solid #6b7280', borderRadius: '12px' }
    }),

    createFrame('blue-ring', 'Mavi Halka', 'common', undefined, 50, {
        borderColor: '#3b82f6',
        glowEnabled: true,
        glowColor: '#3b82f6',
        glowIntensity: 10,
        cssProperties: {
            border: '4px solid #3b82f6',
            borderRadius: '50%',
            boxShadow: '0 0 10px rgba(59, 130, 246, 0.3)'
        }
    }),

    createFrame('green-nature', 'Doğa Yeşili', 'common', undefined, 50, {
        borderColor: '#10b981',
        glowEnabled: true,
        glowColor: '#10b981',
        cssProperties: {
            border: '4px solid #10b981',
            borderRadius: '50%',
            boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)'
        }
    }),

    createFrame('sunset-gradient', 'Gün Batımı', 'uncommon', undefined, 100, {
        frameType: 'static',
        gradientColors: ['#f59e0b', '#ef4444'],
        gradientAngle: 135,
        gradientType: 'linear',
        cssProperties: {
            border: '4px solid transparent',
            borderRadius: '50%',
            background: 'linear-gradient(#1a1a2e, #1a1a2e) padding-box, linear-gradient(135deg, #f59e0b, #ef4444) border-box'
        }
    }),

    createFrame('ocean-gradient', 'Okyanus', 'uncommon', undefined, 100, {
        gradientColors: ['#06b6d4', '#3b82f6'],
        gradientAngle: 135,
        gradientType: 'linear',
        cssProperties: {
            border: '4px solid transparent',
            borderRadius: '50%',
            background: 'linear-gradient(#1a1a2e, #1a1a2e) padding-box, linear-gradient(135deg, #06b6d4, #3b82f6) border-box'
        }
    }),

    createFrame('double-border', 'Çift Çizgi', 'uncommon', undefined, 75, {
        borderWidth: 2,
        borderColor: '#6b7280',
        cssProperties: {
            border: '2px solid #6b7280',
            borderRadius: '50%',
            outline: '3px solid #9ca3af',
            outlineOffset: '3px'
        }
    }),

    createFrame('dashed-circle', 'Kesik Çizgi', 'common', undefined, 25, {
        borderStyle: 'dashed',
        borderColor: '#6b7280',
        cssProperties: { border: '3px dashed #6b7280', borderRadius: '50%' }
    }),

    createFrame('soft-shadow', 'Yumuşak Gölge', 'uncommon', undefined, 75, {
        borderColor: '#4b5563',
        cssProperties: {
            border: '3px solid #4b5563',
            borderRadius: '50%',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)'
        }
    }),

    createFrame('rounded-square', 'Yuvarlatılmış Kare', 'common', undefined, 25, {
        borderRadius: 25,
        borderColor: '#6b7280',
        cssProperties: { border: '4px solid #6b7280', borderRadius: '25%' }
    })
];

// ═══════════════════════════════════════════════════════════════
// 💎 RIFT+ FRAMES (10 Frames)
// ═══════════════════════════════════════════════════════════════

export const RIFT_PLUS_FRAMES: ProfileFrame[] = [
    createFrame('plus-glow-blue', 'Mavi Parıltı', 'rare', 'rift_plus', 150, {
        frameType: 'animated',
        animationType: 'glow',
        borderColor: '#3b82f6',
        glowEnabled: true,
        glowColor: '#3b82f6',
        glowAnimation: true,
        cssProperties: {
            border: '4px solid #3b82f6',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-glow-blue {
        0%, 100% { box-shadow: 0 0 5px #3b82f6, 0 0 10px #3b82f6, 0 0 20px #3b82f6; }
        50% { box-shadow: 0 0 10px #3b82f6, 0 0 20px #3b82f6, 0 0 40px #3b82f6; }
      }
    `
    }),

    createFrame('plus-rotating-gradient', 'Dönen Gradient', 'rare', 'rift_plus', 200, {
        frameType: 'animated',
        animationType: 'rotate',
        gradientColors: ['#3b82f6', '#8b5cf6', '#3b82f6'],
        gradientType: 'conic',
        cssProperties: {
            border: '4px solid transparent',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-rotate-gradient {
        to { --angle: 360deg; }
      }
    `
    }),

    createFrame('plus-pulse-ring', 'Nabız Halkası', 'rare', 'rift_plus', 175, {
        frameType: 'animated',
        animationType: 'pulse',
        borderColor: '#8b5cf6',
        cssProperties: {
            border: '4px solid #8b5cf6',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-pulse-ring {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.7); }
        50% { transform: scale(1.02); box-shadow: 0 0 0 10px rgba(139, 92, 246, 0); }
      }
    `
    }),

    createFrame('plus-aurora', 'Aurora', 'epic', 'rift_plus', 300, {
        frameType: 'animated',
        animationType: 'rainbow',
        gradientColors: ['#10b981', '#3b82f6', '#8b5cf6', '#10b981'],
        cssProperties: {
            border: '4px solid transparent',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-aurora-shift {
        0%, 100% { filter: hue-rotate(0deg); }
        50% { filter: hue-rotate(30deg); }
      }
    `
    }),

    createFrame('plus-neon-border', 'Neon Çerçeve', 'rare', 'rift_plus', 225, {
        frameType: 'animated',
        animationType: 'glow',
        borderColor: '#f0abfc',
        glowEnabled: true,
        glowColor: '#f0abfc',
        cssProperties: {
            border: '3px solid #f0abfc',
            borderRadius: '50%',
            boxShadow: '0 0 5px #f0abfc, 0 0 10px #f0abfc, 0 0 20px #f0abfc, inset 0 0 5px #f0abfc'
        },
        keyframes: `
      @keyframes frame-neon-flicker {
        0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { box-shadow: 0 0 5px #f0abfc, 0 0 10px #f0abfc, 0 0 20px #f0abfc; }
        20%, 24%, 55% { box-shadow: none; }
      }
    `
    }),

    createFrame('plus-diamond', 'Elmas', 'rare', 'rift_plus', 175, {
        frameType: 'static',
        borderRadius: 8,
        gradientColors: ['#60a5fa', '#a78bfa', '#f472b6'],
        cssProperties: {
            border: '4px solid transparent',
            borderRadius: '8px',
            transform: 'rotate(45deg)',
            background: 'linear-gradient(#1a1a2e, #1a1a2e) padding-box, linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6) border-box'
        }
    }),

    createFrame('plus-hexagon', 'Altıgen', 'rare', 'rift_plus', 200, {
        frameType: 'static',
        borderColor: '#3b82f6',
        cssProperties: {
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            border: '4px solid #3b82f6'
        }
    }),

    createFrame('plus-breathing', 'Nefes', 'rare', 'rift_plus', 175, {
        frameType: 'animated',
        animationType: 'pulse',
        borderColor: '#3b82f6',
        cssProperties: {
            border: '4px solid #3b82f6',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-breathing {
        0%, 100% { transform: scale(1); border-color: #3b82f6; }
        50% { transform: scale(1.03); border-color: #8b5cf6; }
      }
    `
    }),

    createFrame('plus-electric', 'Elektrik', 'epic', 'rift_plus', 350, {
        frameType: 'animated',
        animationType: 'glow',
        borderColor: '#22d3ee',
        glowEnabled: true,
        glowColor: '#22d3ee',
        cssProperties: {
            border: '4px solid #22d3ee',
            borderRadius: '50%',
            boxShadow: '0 0 10px #22d3ee'
        },
        keyframes: `
      @keyframes frame-electric-spark {
        0%, 100% { filter: brightness(1); }
        50% { filter: brightness(1.3); }
      }
    `
    }),

    createFrame('plus-glow-pink', 'Pembe Parıltı', 'rare', 'rift_plus', 150, {
        frameType: 'animated',
        animationType: 'glow',
        borderColor: '#ec4899',
        glowEnabled: true,
        glowColor: '#ec4899',
        glowAnimation: true,
        cssProperties: {
            border: '4px solid #ec4899',
            borderRadius: '50%'
        }
    })
];

// ═══════════════════════════════════════════════════════════════
// 👑 RIFT PRO FRAMES (10 Frames)
// ═══════════════════════════════════════════════════════════════

export const RIFT_PRO_FRAMES: ProfileFrame[] = [
    createFrame('pro-holographic', 'Holografik', 'epic', 'rift_pro', 500, {
        frameType: 'animated',
        animationType: 'holographic',
        gradientColors: ['#ff0080', '#ff8c00', '#40e0d0', '#ff0080'],
        borderWidth: 5,
        cssProperties: {
            border: '5px solid transparent',
            borderRadius: '50%'
        },
        keyframes: `
      @keyframes frame-holographic-rotate {
        to { --angle: 360deg; }
      }
    `
    }),

    createFrame('pro-fire-ring', 'Ateş Halkası', 'legendary', 'rift_pro', 750, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'fire',
        particleCount: 20,
        particleConfig: { colors: ['#ff4500', '#ff8c00', '#ffd700'], speed: 2 },
        gradientColors: ['#ff4500', '#ff8c00', '#ffd700'],
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#ff4500',
        cssProperties: {
            border: '5px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(255, 69, 0, 0.5), 0 0 40px rgba(255, 140, 0, 0.3)'
        }
    }),

    createFrame('pro-ice-crystal', 'Buz Kristali', 'legendary', 'rift_pro', 750, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'ice',
        particleCount: 15,
        particleConfig: { colors: ['#67e8f9', '#a5f3fc', '#cffafe'], speed: 1 },
        borderColor: '#67e8f9',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#67e8f9',
        cssProperties: {
            border: '5px solid #67e8f9',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(103, 232, 249, 0.5), inset 0 0 20px rgba(103, 232, 249, 0.2)'
        }
    }),

    createFrame('pro-galaxy', 'Galaksi', 'legendary', 'rift_pro', 800, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'stars',
        particleCount: 30,
        particleConfig: { colors: ['#8b5cf6', '#ec4899', '#3b82f6', '#ffffff'], speed: 0.5 },
        gradientColors: ['#1e1b4b', '#581c87', '#7c3aed', '#1e1b4b'],
        gradientType: 'conic',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#7c3aed',
        cssProperties: {
            border: '5px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 30px rgba(124, 58, 237, 0.4)'
        }
    }),

    createFrame('pro-golden-crown', 'Altın Taç', 'legendary', 'rift_pro', 850, {
        frameType: 'animated',
        animationType: 'glow',
        gradientColors: ['#fbbf24', '#f59e0b', '#d97706', '#fbbf24'],
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#fbbf24',
        glowAnimation: true,
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(251, 191, 36, 0.5)'
        }
    }),

    createFrame('pro-plasma', 'Plazma', 'epic', 'rift_pro', 600, {
        frameType: 'animated',
        animationType: 'rainbow',
        gradientColors: ['#ec4899', '#8b5cf6', '#3b82f6'],
        borderWidth: 5,
        cssProperties: {
            border: '5px solid transparent',
            borderRadius: '50%'
        }
    }),

    createFrame('pro-lightning', 'Şimşek', 'legendary', 'rift_pro', 800, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'lightning',
        particleCount: 5,
        borderColor: '#fde047',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#fde047',
        cssProperties: {
            border: '5px solid #fde047',
            borderRadius: '50%',
            boxShadow: '0 0 15px #fde047, 0 0 30px rgba(253, 224, 71, 0.5)'
        }
    }),

    createFrame('pro-void', 'Boşluk', 'legendary', 'rift_pro', 750, {
        frameType: 'animated',
        animationType: 'pulse',
        gradientColors: ['#581c87', '#1e1b4b', '#581c87'],
        borderWidth: 6,
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: 'inset 0 0 30px rgba(0, 0, 0, 0.8), 0 0 20px rgba(88, 28, 135, 0.5)'
        }
    }),

    createFrame('pro-nature-bloom', 'Çiçek Açımı', 'epic', 'rift_pro', 550, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'petals',
        particleCount: 10,
        particleConfig: { colors: ['#f9a8d4', '#f472b6', '#ec4899'], speed: 1.5 },
        borderColor: '#4ade80',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#4ade80',
        cssProperties: {
            border: '5px solid #4ade80',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(74, 222, 128, 0.4)'
        }
    }),

    createFrame('pro-tech-circuit', 'Teknoloji Devresi', 'epic', 'rift_pro', 500, {
        frameType: 'animated',
        animationType: 'glow',
        borderColor: '#22d3ee',
        borderRadius: 12,
        borderWidth: 4,
        glowEnabled: true,
        glowColor: '#22d3ee',
        cssProperties: {
            border: '4px solid #22d3ee',
            borderRadius: '12px',
            boxShadow: '0 0 15px rgba(34, 211, 238, 0.3)'
        }
    })
];

// ═══════════════════════════════════════════════════════════════
// 🔥 RIFT ULTIMATE FRAMES (15 Frames)
// ═══════════════════════════════════════════════════════════════

export const RIFT_ULTIMATE_FRAMES: ProfileFrame[] = [
    createFrame('ultimate-phoenix', 'Anka Kuşu', 'mythic', 'rift_ultimate', 1500, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'fire',
        particleCount: 25,
        particleConfig: { colors: ['#ff4500', '#ff8c00', '#ffd700'], spread: 360, speed: 2 },
        gradientColors: ['#ff4500', '#ffd700', '#ff4500'],
        gradientType: 'conic',
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#ff4500',
        glowAnimation: true,
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 30px rgba(255, 69, 0, 0.6), 0 0 60px rgba(255, 215, 0, 0.3)'
        }
    }),

    createFrame('ultimate-dragon', 'Ejderha', 'mythic', 'rift_ultimate', 1500, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'fire',
        particleCount: 20,
        particleConfig: { colors: ['#10b981', '#059669', '#047857'] },
        gradientColors: ['#10b981', '#047857', '#065f46', '#10b981'],
        borderWidth: 7,
        glowEnabled: true,
        glowColor: '#10b981',
        cssProperties: {
            border: '7px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 25px rgba(16, 185, 129, 0.5), 0 0 50px rgba(5, 150, 105, 0.3)'
        }
    }),

    createFrame('ultimate-cosmic', 'Kozmik', 'mythic', 'rift_ultimate', 1750, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'stars',
        particleCount: 50,
        particleConfig: { colors: ['#8b5cf6', '#ec4899', '#3b82f6', '#fbbf24'] },
        gradientColors: ['#8b5cf6', '#ec4899', '#3b82f6', '#8b5cf6'],
        gradientType: 'conic',
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#8b5cf6',
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 40px rgba(139, 92, 246, 0.4), 0 0 80px rgba(236, 72, 153, 0.2)'
        }
    }),

    createFrame('ultimate-dimensional', 'Boyutsal', 'exclusive', 'rift_ultimate', 2500, {
        frameType: 'animated',
        animationType: 'holographic',
        gradientColors: ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981'],
        borderWidth: 8,
        cssProperties: {
            border: '8px solid transparent',
            borderRadius: '50%'
        }
    }),

    createFrame('ultimate-rainbow-aura', 'Gökkuşağı Aurası', 'exclusive', 'rift_ultimate', 2000, {
        frameType: 'particle',
        animationType: 'rainbow',
        particleType: 'sparkle',
        particleCount: 30,
        gradientColors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444'],
        gradientType: 'conic',
        borderWidth: 6,
        glowEnabled: true,
        glowAnimation: true,
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(239, 68, 68, 0.3), 0 0 40px rgba(34, 197, 94, 0.3), 0 0 60px rgba(59, 130, 246, 0.3)'
        }
    }),

    createFrame('ultimate-black-hole', 'Kara Delik', 'exclusive', 'rift_ultimate', 2500, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'void',
        particleCount: 40,
        particleConfig: { inward: true },
        gradientColors: ['#581c87', '#0c0a09'],
        gradientType: 'radial',
        borderWidth: 8,
        glowEnabled: true,
        glowColor: '#581c87',
        cssProperties: {
            border: '8px solid transparent',
            borderRadius: '50%',
            boxShadow: 'inset 0 0 50px rgba(0, 0, 0, 0.9), 0 0 30px rgba(88, 28, 135, 0.5)'
        }
    }),

    createFrame('ultimate-sakura', 'Sakura', 'mythic', 'rift_ultimate', 1250, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'petals',
        particleCount: 25,
        particleConfig: { colors: ['#fce7f3', '#fbcfe8', '#f9a8d4'] },
        borderColor: '#f9a8d4',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#f9a8d4',
        cssProperties: {
            border: '5px solid #f9a8d4',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(249, 168, 212, 0.4)'
        }
    }),

    createFrame('ultimate-thunder-god', 'Gök Tanrısı', 'exclusive', 'rift_ultimate', 2250, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'lightning',
        particleCount: 8,
        borderColor: '#fde047',
        borderWidth: 7,
        glowEnabled: true,
        glowColor: '#fde047',
        glowAnimation: true,
        cssProperties: {
            border: '7px solid #fde047',
            borderRadius: '50%',
            boxShadow: '0 0 30px #fde047, 0 0 60px rgba(253, 224, 71, 0.5)'
        }
    }),

    createFrame('ultimate-ocean-deity', 'Okyanus Tanrısı', 'mythic', 'rift_ultimate', 1500, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'ice',
        particleCount: 20,
        gradientColors: ['#0ea5e9', '#0284c7', '#0369a1', '#0ea5e9'],
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#0ea5e9',
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 25px rgba(14, 165, 233, 0.5)'
        }
    }),

    createFrame('ultimate-shadow-monarch', 'Gölge Hükümdarı', 'exclusive', 'rift_ultimate', 2000, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'void',
        particleCount: 15,
        gradientColors: ['#1f2937', '#111827', '#030712'],
        borderWidth: 7,
        cssProperties: {
            border: '7px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 40px rgba(0, 0, 0, 0.8), inset 0 0 20px rgba(0, 0, 0, 0.5)'
        }
    }),

    createFrame('ultimate-crystal-heart', 'Kristal Kalp', 'mythic', 'rift_ultimate', 1250, {
        frameType: 'particle',
        animationType: 'pulse',
        particleType: 'hearts',
        particleCount: 12,
        particleConfig: { colors: ['#f472b6', '#ec4899', '#db2777'] },
        borderColor: '#ec4899',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#ec4899',
        cssProperties: {
            border: '5px solid #ec4899',
            borderRadius: '50%',
            boxShadow: '0 0 20px rgba(236, 72, 153, 0.5)'
        }
    }),

    createFrame('ultimate-time-lord', 'Zaman Lordu', 'exclusive', 'rift_ultimate', 2250, {
        frameType: 'animated',
        animationType: 'rotate',
        gradientColors: ['#fbbf24', '#f59e0b', '#b45309'],
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#f59e0b',
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 30px rgba(245, 158, 11, 0.5)'
        }
    }),

    createFrame('ultimate-nature-spirit', 'Doğa Ruhu', 'mythic', 'rift_ultimate', 1250, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'petals',
        particleCount: 20,
        particleConfig: { colors: ['#4ade80', '#22c55e', '#16a34a', '#fbbf24'] },
        borderColor: '#4ade80',
        borderWidth: 5,
        glowEnabled: true,
        glowColor: '#4ade80',
        cssProperties: {
            border: '5px solid #4ade80',
            borderRadius: '50%',
            boxShadow: '0 0 25px rgba(74, 222, 128, 0.4), 0 0 50px rgba(34, 197, 94, 0.2)'
        }
    }),

    createFrame('ultimate-star-guardian', 'Yıldız Koruyucusu', 'exclusive', 'rift_ultimate', 2000, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'stars',
        particleCount: 10,
        gradientColors: ['#fbbf24', '#f59e0b', '#fbbf24'],
        borderWidth: 6,
        glowEnabled: true,
        glowColor: '#fbbf24',
        cssProperties: {
            border: '6px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 30px rgba(251, 191, 36, 0.5), 0 0 60px rgba(245, 158, 11, 0.3)'
        }
    }),

    createFrame('ultimate-void-walker', 'Boşluk Gezgini', 'exclusive', 'rift_ultimate', 2500, {
        frameType: 'particle',
        animationType: 'particle',
        particleType: 'void',
        particleCount: 8,
        gradientColors: ['#581c87', '#7c3aed', '#a855f7', '#581c87'],
        gradientType: 'conic',
        borderWidth: 8,
        glowEnabled: true,
        glowColor: '#7c3aed',
        cssProperties: {
            border: '8px solid transparent',
            borderRadius: '50%',
            boxShadow: '0 0 40px rgba(139, 92, 246, 0.5), inset 0 0 30px rgba(88, 28, 135, 0.3)'
        }
    })
];

// ═══════════════════════════════════════════════════════════════
// 📦 ALL FRAMES EXPORT
// ═══════════════════════════════════════════════════════════════

export const ALL_FRAMES: ProfileFrame[] = [
    ...FREE_FRAMES,
    ...RIFT_PLUS_FRAMES,
    ...RIFT_PRO_FRAMES,
    ...RIFT_ULTIMATE_FRAMES
];

// Frame by ID lookup
export const FRAMES_BY_ID: Record<string, ProfileFrame> = ALL_FRAMES.reduce((acc, frame) => {
    acc[frame.id] = frame;
    return acc;
}, {} as Record<string, ProfileFrame>);

// Get frames by tier
export const getFramesByTier = (tier: MembershipTier | undefined): ProfileFrame[] => {
    return ALL_FRAMES.filter(frame =>
        !frame.requiredTier ||
        (tier && tierLevel(tier) >= tierLevel(frame.requiredTier))
    );
};

// Tier level helper
const tierLevel = (tier: MembershipTier): number => {
    const levels: Record<MembershipTier, number> = {
        free: 0,
        rift_plus: 1,
        rift_pro: 2,
        rift_ultimate: 3
    };
    return levels[tier];
};
