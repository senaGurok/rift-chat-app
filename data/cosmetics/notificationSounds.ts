// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🎵 NOTIFICATION SOUNDS DATA
// Custom notification sound cosmetics
// ═══════════════════════════════════════════════════════════════

import type { MembershipTier } from '../../types/cosmetics';

export interface NotificationSound {
    id: string;
    type: 'notification_sound';
    name: string;
    description: string;
    requiredTier?: MembershipTier;
    coinPrice: number;

    // Audio
    audioUrl: string;
    duration: number; // ms

    // Category
    category: 'default' | 'nature' | 'tech' | 'fantasy' | 'fun';

    // Custom upload (Ultimate only)
    allowUpload?: boolean;
}

export const NOTIFICATION_SOUNDS: NotificationSound[] = [
    // ─── FREE TIER (Default) ───
    {
        id: 'sound-default',
        type: 'notification_sound',
        name: 'Varsayılan',
        description: 'Standart bildirim sesi',
        coinPrice: 0,
        audioUrl: '/sounds/notifications/default.mp3',
        duration: 500,
        category: 'default'
    },
    {
        id: 'sound-soft',
        type: 'notification_sound',
        name: 'Yumuşak',
        description: 'Yumuşak ve sakin bildirim',
        coinPrice: 0,
        audioUrl: '/sounds/notifications/soft.mp3',
        duration: 400,
        category: 'default'
    },
    {
        id: 'sound-classic',
        type: 'notification_sound',
        name: 'Klasik',
        description: 'Klasik ding sesi',
        coinPrice: 0,
        audioUrl: '/sounds/notifications/classic.mp3',
        duration: 300,
        category: 'default'
    },

    // ─── RIFT+ TIER ───
    {
        id: 'sound-chime',
        type: 'notification_sound',
        name: 'Çan',
        description: 'Zarif çan sesi',
        requiredTier: 'rift_plus',
        coinPrice: 50,
        audioUrl: '/sounds/notifications/chime.mp3',
        duration: 600,
        category: 'nature'
    },
    {
        id: 'sound-pop',
        type: 'notification_sound',
        name: 'Pop',
        description: 'Eğlenceli pop sesi',
        requiredTier: 'rift_plus',
        coinPrice: 50,
        audioUrl: '/sounds/notifications/pop.mp3',
        duration: 200,
        category: 'fun'
    },
    {
        id: 'sound-whoosh',
        type: 'notification_sound',
        name: 'Hışırtı',
        description: 'Hızlı hışırtı ses efekti',
        requiredTier: 'rift_plus',
        coinPrice: 50,
        audioUrl: '/sounds/notifications/whoosh.mp3',
        duration: 350,
        category: 'tech'
    },
    {
        id: 'sound-magic',
        type: 'notification_sound',
        name: 'Sihir',
        description: 'Büyülü tınlama',
        requiredTier: 'rift_plus',
        coinPrice: 75,
        audioUrl: '/sounds/notifications/magic.mp3',
        duration: 800,
        category: 'fantasy'
    },

    // ─── RIFT PRO TIER ───
    {
        id: 'sound-epic',
        type: 'notification_sound',
        name: 'Epik',
        description: 'Epik orkestra vuruşu',
        requiredTier: 'rift_pro',
        coinPrice: 100,
        audioUrl: '/sounds/notifications/epic.mp3',
        duration: 1000,
        category: 'fantasy'
    },
    {
        id: 'sound-dragon',
        type: 'notification_sound',
        name: 'Ejderha',
        description: 'Ejderha kükremesi',
        requiredTier: 'rift_pro',
        coinPrice: 125,
        audioUrl: '/sounds/notifications/dragon.mp3',
        duration: 1200,
        category: 'fantasy'
    },
    {
        id: 'sound-thunder',
        type: 'notification_sound',
        name: 'Gök Gürültüsü',
        description: 'Güçlü gök gürültüsü',
        requiredTier: 'rift_pro',
        coinPrice: 100,
        audioUrl: '/sounds/notifications/thunder.mp3',
        duration: 1500,
        category: 'nature'
    },
    {
        id: 'sound-crystal',
        type: 'notification_sound',
        name: 'Kristal',
        description: 'Kristal tınlaması',
        requiredTier: 'rift_pro',
        coinPrice: 100,
        audioUrl: '/sounds/notifications/crystal.mp3',
        duration: 700,
        category: 'fantasy'
    },
    {
        id: 'sound-cyber',
        type: 'notification_sound',
        name: 'Siber',
        description: 'Fütüristik siber ses',
        requiredTier: 'rift_pro',
        coinPrice: 100,
        audioUrl: '/sounds/notifications/cyber.mp3',
        duration: 500,
        category: 'tech'
    },

    // ─── RIFT ULTIMATE TIER ───
    {
        id: 'sound-legendary',
        type: 'notification_sound',
        name: 'Efsanevi',
        description: 'Efsanevi fanfar',
        requiredTier: 'rift_ultimate',
        coinPrice: 200,
        audioUrl: '/sounds/notifications/legendary.mp3',
        duration: 2000,
        category: 'fantasy'
    },
    {
        id: 'sound-cosmic',
        type: 'notification_sound',
        name: 'Kozmik',
        description: 'Uzay ambient sesi',
        requiredTier: 'rift_ultimate',
        coinPrice: 200,
        audioUrl: '/sounds/notifications/cosmic.mp3',
        duration: 1800,
        category: 'tech'
    },
    {
        id: 'sound-victory',
        type: 'notification_sound',
        name: 'Zafer',
        description: 'Zafer fanfarı',
        requiredTier: 'rift_ultimate',
        coinPrice: 250,
        audioUrl: '/sounds/notifications/victory.mp3',
        duration: 2500,
        category: 'fantasy'
    },
    {
        id: 'sound-custom',
        type: 'notification_sound',
        name: 'Özel Yükleme',
        description: 'Kendi sesinizi yükleyin (max 3 saniye)',
        requiredTier: 'rift_ultimate',
        coinPrice: 0,
        audioUrl: '',
        duration: 3000,
        category: 'default',
        allowUpload: true
    }
];

// ─── HELPERS ───
export const NOTIFICATION_SOUNDS_BY_ID = NOTIFICATION_SOUNDS.reduce(
    (acc, sound) => ({ ...acc, [sound.id]: sound }),
    {} as Record<string, NotificationSound>
);

export const getNotificationSoundsByCategory = (category: NotificationSound['category']): NotificationSound[] => {
    return NOTIFICATION_SOUNDS.filter(sound => sound.category === category);
};

export const getNotificationSoundsByTier = (tier?: MembershipTier): NotificationSound[] => {
    const tierLevel: Record<MembershipTier, number> = {
        free: 0,
        rift_plus: 1,
        rift_pro: 2,
        rift_ultimate: 3
    };

    const userLevel = tier ? tierLevel[tier] : 0;

    return NOTIFICATION_SOUNDS.filter(sound => {
        if (!sound.requiredTier) return true;
        return tierLevel[sound.requiredTier] <= userLevel;
    });
};
