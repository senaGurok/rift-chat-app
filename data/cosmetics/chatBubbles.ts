// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 💬 CHAT BUBBLES DATA
// Chat message bubble cosmetic styles
// ═══════════════════════════════════════════════════════════════

import type { MembershipTier } from '../../types/cosmetics';

export interface ChatBubble {
    id: string;
    type: 'chat_bubble';
    name: string;
    description: string;
    requiredTier?: MembershipTier;
    coinPrice: number;

    // Style
    style: 'default' | 'gradient' | 'glass' | 'neon' | 'animated';
    background?: string;
    gradient?: string;
    borderStyle?: string;
    borderRadius?: string;

    // Effects
    animated: boolean;
    particles?: string;
    effect?: string;

    // CSS class
    cssClass: string;
}

export const CHAT_BUBBLES: ChatBubble[] = [
    // ─── FREE TIER ───
    {
        id: 'bubble-default',
        type: 'chat_bubble',
        name: 'Varsayılan',
        description: 'Standart sohbet balonu',
        coinPrice: 0,
        style: 'default',
        background: 'hsl(var(--muted))',
        borderRadius: '12px',
        animated: false,
        cssClass: 'bubble-default'
    },
    {
        id: 'bubble-rounded',
        type: 'chat_bubble',
        name: 'Yuvarlak',
        description: 'Daha yuvarlak köşeler',
        coinPrice: 25,
        style: 'default',
        background: 'hsl(var(--muted))',
        borderRadius: '20px',
        animated: false,
        cssClass: 'bubble-rounded'
    },
    {
        id: 'bubble-sharp',
        type: 'chat_bubble',
        name: 'Keskin',
        description: 'Keskin köşeli modern tasarım',
        coinPrice: 25,
        style: 'default',
        background: 'hsl(var(--muted))',
        borderRadius: '4px',
        animated: false,
        cssClass: 'bubble-sharp'
    },

    // ─── RIFT+ TIER ───
    {
        id: 'bubble-gradient-blue',
        type: 'chat_bubble',
        name: 'Mavi Gradient',
        description: 'Şık mavi gradient arka plan',
        requiredTier: 'rift_plus',
        coinPrice: 75,
        style: 'gradient',
        gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
        borderRadius: '12px',
        animated: false,
        cssClass: 'bubble-gradient-blue'
    },
    {
        id: 'bubble-gradient-purple',
        type: 'chat_bubble',
        name: 'Mor Gradient',
        description: 'Mistik mor gradient',
        requiredTier: 'rift_plus',
        coinPrice: 75,
        style: 'gradient',
        gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
        borderRadius: '12px',
        animated: false,
        cssClass: 'bubble-gradient-purple'
    },
    {
        id: 'bubble-glass',
        type: 'chat_bubble',
        name: 'Cam',
        description: 'Şeffaf cam efekti',
        requiredTier: 'rift_plus',
        coinPrice: 100,
        style: 'glass',
        background: 'rgba(255, 255, 255, 0.1)',
        borderStyle: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '16px',
        animated: false,
        effect: 'backdrop-blur',
        cssClass: 'bubble-glass'
    },
    {
        id: 'bubble-neon',
        type: 'chat_bubble',
        name: 'Neon',
        description: 'Parlayan neon kenarlık',
        requiredTier: 'rift_plus',
        coinPrice: 125,
        style: 'neon',
        background: 'rgba(0, 0, 0, 0.8)',
        borderStyle: '2px solid #8b5cf6',
        borderRadius: '12px',
        animated: true,
        effect: 'neon-glow',
        cssClass: 'bubble-neon'
    },

    // ─── RIFT PRO TIER ───
    {
        id: 'bubble-fire',
        type: 'chat_bubble',
        name: 'Ateş',
        description: 'Ateşli kenarlıklar',
        requiredTier: 'rift_pro',
        coinPrice: 200,
        style: 'animated',
        gradient: 'linear-gradient(135deg, #ff4500, #ff8c00)',
        borderRadius: '12px',
        animated: true,
        particles: 'fire-edges',
        effect: 'fire-glow',
        cssClass: 'bubble-fire'
    },
    {
        id: 'bubble-ice',
        type: 'chat_bubble',
        name: 'Buz',
        description: 'Buzlu kristal efekti',
        requiredTier: 'rift_pro',
        coinPrice: 200,
        style: 'animated',
        gradient: 'linear-gradient(135deg, #67e8f9, #a5f3fc)',
        borderRadius: '12px',
        animated: true,
        particles: 'frost-crystals',
        effect: 'frost-glow',
        cssClass: 'bubble-ice'
    },
    {
        id: 'bubble-electric',
        type: 'chat_bubble',
        name: 'Elektrik',
        description: 'Elektrik kıvılcımları',
        requiredTier: 'rift_pro',
        coinPrice: 225,
        style: 'animated',
        gradient: 'linear-gradient(135deg, #fde047, #fef08a)',
        borderRadius: '12px',
        animated: true,
        particles: 'sparks',
        effect: 'electric-pulse',
        cssClass: 'bubble-electric'
    },
    {
        id: 'bubble-nature',
        type: 'chat_bubble',
        name: 'Doğa',
        description: 'Yaprak ve çiçek efekti',
        requiredTier: 'rift_pro',
        coinPrice: 200,
        style: 'animated',
        gradient: 'linear-gradient(135deg, #22c55e, #16a34a)',
        borderRadius: '16px',
        animated: true,
        particles: 'leaves',
        effect: 'nature-glow',
        cssClass: 'bubble-nature'
    },

    // ─── RIFT ULTIMATE TIER ───
    {
        id: 'bubble-holographic',
        type: 'chat_bubble',
        name: 'Holografik',
        description: 'Renk değiştiren holografik efekt',
        requiredTier: 'rift_ultimate',
        coinPrice: 350,
        style: 'animated',
        gradient: 'linear-gradient(135deg, #ff0080, #ff8c00, #40e0d0)',
        borderRadius: '12px',
        animated: true,
        effect: 'holographic-shift',
        cssClass: 'bubble-holographic'
    },
    {
        id: 'bubble-galaxy',
        type: 'chat_bubble',
        name: 'Galaksi',
        description: 'Kozmik galaksi arka planı',
        requiredTier: 'rift_ultimate',
        coinPrice: 400,
        style: 'animated',
        gradient: 'radial-gradient(ellipse at center, #1a1a2e, #16213e, #0f0f23)',
        borderRadius: '16px',
        animated: true,
        particles: 'stars',
        effect: 'galaxy-swirl',
        cssClass: 'bubble-galaxy'
    },
    {
        id: 'bubble-rainbow',
        type: 'chat_bubble',
        name: 'Gökkuşağı',
        description: 'Akan gökkuşağı renkleri',
        requiredTier: 'rift_ultimate',
        coinPrice: 450,
        style: 'animated',
        gradient: 'linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6)',
        borderRadius: '12px',
        animated: true,
        effect: 'rainbow-flow',
        cssClass: 'bubble-rainbow'
    },
    {
        id: 'bubble-void',
        type: 'chat_bubble',
        name: 'Boşluk',
        description: 'Karanlık boyut portalı',
        requiredTier: 'rift_ultimate',
        coinPrice: 500,
        style: 'animated',
        gradient: 'radial-gradient(circle, #581c87, #0c0a09)',
        borderRadius: '16px',
        animated: true,
        particles: 'void',
        effect: 'void-portal',
        cssClass: 'bubble-void'
    }
];

// ─── HELPERS ───
export const CHAT_BUBBLES_BY_ID = CHAT_BUBBLES.reduce(
    (acc, bubble) => ({ ...acc, [bubble.id]: bubble }),
    {} as Record<string, ChatBubble>
);

export const getChatBubblesByTier = (tier?: MembershipTier): ChatBubble[] => {
    const tierLevel: Record<MembershipTier, number> = {
        free: 0,
        rift_plus: 1,
        rift_pro: 2,
        rift_ultimate: 3
    };

    const userLevel = tier ? tierLevel[tier] : 0;

    return CHAT_BUBBLES.filter(bubble => {
        if (!bubble.requiredTier) return true;
        return tierLevel[bubble.requiredTier] <= userLevel;
    });
};
