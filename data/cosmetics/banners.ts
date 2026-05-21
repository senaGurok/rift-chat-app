// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🎨 BANNER DEFINITIONS (30+ Banners)
// Premium profile banner cosmetics organized by tier
// ═══════════════════════════════════════════════════════════════

import type { Banner, RarityLevel, MembershipTier } from '../../types/cosmetics';

// ─── HELPER: Create Banner ───
const createBanner = (
    id: string,
    name: string,
    rarity: RarityLevel,
    requiredTier: MembershipTier | undefined,
    coinPrice: number,
    config: Partial<Banner>
): Banner => ({
    id,
    type: 'banner',
    name,
    rarity,
    requiredTier,
    isPurchasable: true,
    coinPrice,
    isLimited: false,
    isActive: true,
    bannerType: 'static',
    animationType: 'none',
    aspectRatio: '3:1',
    ...config
});

// ═══════════════════════════════════════════════════════════════
// 🆓 FREE & STATIC BANNERS (10 Banners)
// ═══════════════════════════════════════════════════════════════

export const STATIC_BANNERS: Banner[] = [
    createBanner('solid-midnight', 'Gece Yarısı', 'common', undefined, 0, {
        gradientColors: ['#1e1b4b', '#312e81'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)' }
    }),

    createBanner('solid-ocean', 'Okyanus Mavisi', 'common', undefined, 50, {
        gradientColors: ['#0c4a6e', '#0369a1'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%)' }
    }),

    createBanner('solid-forest', 'Orman Yeşili', 'common', undefined, 50, {
        gradientColors: ['#14532d', '#166534'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #14532d 0%, #166534 100%)' }
    }),

    createBanner('solid-sunset', 'Gün Batımı', 'uncommon', undefined, 75, {
        gradientColors: ['#7c2d12', '#c2410c'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 100%)' }
    }),

    createBanner('solid-royal', 'Kraliyet Moru', 'uncommon', undefined, 75, {
        gradientColors: ['#581c87', '#7c3aed'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #581c87 0%, #7c3aed 100%)' }
    }),

    createBanner('gradient-aurora', 'Aurora Borealis', 'rare', undefined, 150, {
        gradientColors: ['#10b981', '#3b82f6', '#8b5cf6'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 50%, #8b5cf6 100%)' }
    }),

    createBanner('gradient-fire', 'Ateş', 'rare', undefined, 150, {
        gradientColors: ['#ef4444', '#f97316', '#fbbf24'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #ef4444 0%, #f97316 50%, #fbbf24 100%)' }
    }),

    createBanner('gradient-neon', 'Neon Gece', 'rare', undefined, 150, {
        gradientColors: ['#ec4899', '#8b5cf6', '#3b82f6'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%)' }
    }),

    createBanner('gradient-tropical', 'Tropikal', 'rare', undefined, 125, {
        gradientColors: ['#059669', '#0891b2', '#7c3aed'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #059669 0%, #0891b2 50%, #7c3aed 100%)' }
    }),

    createBanner('gradient-cotton', 'Pamuk Şeker', 'uncommon', undefined, 100, {
        gradientColors: ['#f472b6', '#c084fc', '#818cf8'],
        gradientType: 'linear',
        gradientAngle: 135,
        cssProperties: { background: 'linear-gradient(135deg, #f472b6 0%, #c084fc 50%, #818cf8 100%)' }
    })
];

// ═══════════════════════════════════════════════════════════════
// 💎 RIFT+ ANIMATED BANNERS (10 Banners)
// ═══════════════════════════════════════════════════════════════

export const RIFT_PLUS_BANNERS: Banner[] = [
    createBanner('animated-wave', 'Dalga', 'rare', 'rift_plus', 200, {
        bannerType: 'animated',
        animationType: 'wave',
        gradientColors: ['#0ea5e9', '#3b82f6'],
        cssProperties: { background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)' }
    }),

    createBanner('animated-particles', 'Parçacıklar', 'rare', 'rift_plus', 225, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#1a1a2e', '#2d2d44'],
        animationConfig: { count: 50, colors: ['#ffffff'], speed: 1 }
    }),

    createBanner('animated-aurora-plus', 'Kutup Işıkları', 'epic', 'rift_plus', 350, {
        bannerType: 'animated',
        animationType: 'aurora',
        gradientColors: ['#0f0f1a', '#1a1a2e'],
        animationConfig: { colors: ['#10b981', '#3b82f6'], speed: 8 }
    }),

    createBanner('animated-stars', 'Yıldızlı Gece', 'epic', 'rift_plus', 300, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#0a0a1a', '#1e1b4b'],
        animationConfig: { count: 100, colors: ['#ffffff', '#fbbf24'], speed: 0.5 }
    }),

    createBanner('animated-pulse', 'Nabız', 'rare', 'rift_plus', 200, {
        bannerType: 'animated',
        animationType: 'wave',
        gradientColors: ['#8b5cf6', '#ec4899']
    }),

    createBanner('animated-shimmer', 'Parıltı', 'rare', 'rift_plus', 175, {
        bannerType: 'animated',
        gradientColors: ['#3b82f6', '#60a5fa', '#3b82f6']
    }),

    createBanner('animated-rain', 'Yağmur', 'rare', 'rift_plus', 200, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#1f2937', '#374151'],
        animationConfig: { count: 80, colors: ['#60a5fa'], speed: 3 }
    }),

    createBanner('animated-snow', 'Kar', 'rare', 'rift_plus', 200, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#1e3a5f', '#3b5998'],
        animationConfig: { count: 60, colors: ['#ffffff', '#e0e7ff'], speed: 1.5 }
    }),

    createBanner('animated-clouds', 'Bulutlar', 'rare', 'rift_plus', 175, {
        bannerType: 'animated',
        animationType: 'parallax',
        gradientColors: ['#0ea5e9', '#38bdf8']
    }),

    createBanner('animated-gradient-flow', 'Akan Gradient', 'epic', 'rift_plus', 300, {
        bannerType: 'animated',
        gradientColors: ['#ec4899', '#8b5cf6', '#3b82f6', '#ec4899']
    })
];

// ═══════════════════════════════════════════════════════════════
// 🔥 RIFT PRO & ULTIMATE BANNERS (15 Banners)
// ═══════════════════════════════════════════════════════════════

export const PREMIUM_BANNERS: Banner[] = [
    createBanner('animated-matrix', 'Matrix', 'epic', 'rift_pro', 500, {
        bannerType: 'animated',
        animationType: 'matrix',
        gradientColors: ['#000000', '#0a0a0a'],
        animationConfig: { colors: ['#22c55e'], speed: 2 },
        overlayPattern: 'lines',
        overlayOpacity: 0.03
    }),

    createBanner('animated-fire-pro', 'Cehennem Ateşi', 'legendary', 'rift_pro', 750, {
        bannerType: 'animated',
        animationType: 'fire',
        gradientColors: ['#1a0a00', '#2d1a00'],
        animationConfig: { count: 100, colors: ['#ef4444', '#f97316', '#fbbf24'] }
    }),

    createBanner('animated-galaxy-pro', 'Galaksi', 'legendary', 'rift_pro', 800, {
        bannerType: 'animated',
        animationType: 'galaxy',
        gradientColors: ['#1e1b4b', '#0f0f1a'],
        animationConfig: { count: 200, colors: ['#8b5cf6', '#ec4899', '#3b82f6', '#ffffff'] }
    }),

    createBanner('animated-lightning', 'Fırtına', 'mythic', 'rift_pro', 900, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#1f2937', '#111827'],
        animationConfig: { count: 5, colors: ['#fde047', '#ffffff'] }
    }),

    createBanner('animated-sakura', 'Sakura Yağmuru', 'mythic', 'rift_ultimate', 1000, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#fce7f3', '#fbcfe8'],
        animationConfig: { count: 30, colors: ['#f9a8d4', '#f472b6', '#ec4899'] }
    }),

    createBanner('animated-holographic', 'Holografik', 'exclusive', 'rift_ultimate', 1500, {
        bannerType: 'animated',
        gradientColors: ['#ff0080', '#ff8c00', '#40e0d0', '#7b68ee', '#ff6347', '#00fa9a', '#ff0080']
    }),

    createBanner('animated-void', 'Boşluk', 'exclusive', 'rift_ultimate', 1750, {
        bannerType: 'animated',
        gradientColors: ['#000000', '#0a0a1a', '#1e1b4b'],
        animationConfig: { count: 40, colors: ['#8b5cf6', '#ec4899'] }
    }),

    createBanner('animated-cosmic', 'Kozmik', 'mythic', 'rift_ultimate', 1250, {
        bannerType: 'animated',
        animationType: 'galaxy',
        gradientColors: ['#0a0a2e', '#1e1b4b', '#581c87'],
        animationConfig: { count: 150, colors: ['#ffffff', '#fbbf24', '#ec4899'] }
    }),

    createBanner('animated-dragon-fire', 'Ejderha Ateşi', 'mythic', 'rift_ultimate', 1250, {
        bannerType: 'animated',
        animationType: 'fire',
        gradientColors: ['#0a1a10', '#0f2f1a'],
        animationConfig: { count: 80, colors: ['#10b981', '#22c55e', '#4ade80'] }
    }),

    createBanner('animated-ice-cave', 'Buz Mağarası', 'legendary', 'rift_pro', 750, {
        bannerType: 'animated',
        animationType: 'particles',
        gradientColors: ['#0c4a6e', '#164e63'],
        animationConfig: { count: 40, colors: ['#67e8f9', '#a5f3fc', '#cffafe'] }
    }),

    createBanner('animated-neon-city', 'Neon Şehir', 'legendary', 'rift_pro', 700, {
        bannerType: 'animated',
        gradientColors: ['#0f0f1a', '#1a1a2e'],
        animationConfig: { colors: ['#ec4899', '#8b5cf6', '#3b82f6', '#22d3ee'] }
    }),

    createBanner('animated-blood-moon', 'Kan Ayı', 'mythic', 'rift_ultimate', 1100, {
        bannerType: 'animated',
        gradientColors: ['#1a0a0a', '#2d1a1a'],
        animationConfig: { colors: ['#ef4444', '#dc2626', '#b91c1c'] }
    }),

    createBanner('animated-northern-lights', 'Kuzey Işıkları', 'legendary', 'rift_pro', 800, {
        bannerType: 'animated',
        animationType: 'aurora',
        gradientColors: ['#0a0a2e', '#0f2f3f'],
        animationConfig: { colors: ['#10b981', '#06b6d4', '#8b5cf6'], speed: 6 }
    }),

    createBanner('animated-rainbow', 'Gökkuşağı', 'exclusive', 'rift_ultimate', 1500, {
        bannerType: 'animated',
        gradientColors: ['#ef4444', '#f97316', '#fbbf24', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899']
    }),

    createBanner('animated-cyber', 'Siber', 'legendary', 'rift_pro', 700, {
        bannerType: 'animated',
        gradientColors: ['#0a0a1a', '#1a1a2e'],
        overlayPattern: 'grid',
        overlayOpacity: 0.1,
        animationConfig: { colors: ['#22d3ee', '#3b82f6'] }
    })
];

// ═══════════════════════════════════════════════════════════════
// 📦 ALL BANNERS EXPORT
// ═══════════════════════════════════════════════════════════════

export const ALL_BANNERS: Banner[] = [
    ...STATIC_BANNERS,
    ...RIFT_PLUS_BANNERS,
    ...PREMIUM_BANNERS
];

export const BANNERS_BY_ID: Record<string, Banner> = ALL_BANNERS.reduce((acc, banner) => {
    acc[banner.id] = banner;
    return acc;
}, {} as Record<string, Banner>);
