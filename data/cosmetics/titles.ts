// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🏆 TITLES/UNVANLAR DEFINITIONS
// Collectible title cosmetics for user profiles
// ═══════════════════════════════════════════════════════════════

import type { RarityLevel, MembershipTier } from '../../types/cosmetics';

export interface Title {
    id: string;
    type: 'title';
    name: string;
    description: string;
    rarity: RarityLevel;
    requiredTier?: MembershipTier;
    isPurchasable: boolean;
    coinPrice: number;
    isLimited: boolean;
    isActive: boolean;

    // Title specific
    category: 'general' | 'achievement' | 'premium' | 'special' | 'event' | 'fun';
    requirement?: string;
    displayText?: string; // If different from name
    color?: string;
    gradient?: string[];
    animated?: boolean;
    icon?: string;
}

// Helper
const createTitle = (
    id: string,
    name: string,
    description: string,
    rarity: RarityLevel,
    category: Title['category'],
    config: Partial<Title> = {}
): Title => ({
    id,
    type: 'title',
    name,
    description,
    rarity,
    category,
    isPurchasable: category !== 'achievement' && category !== 'special',
    coinPrice: config.coinPrice || 0,
    isLimited: config.isLimited || false,
    isActive: true,
    ...config
});

// ═══════════════════════════════════════════════════════════════
// 📦 TITLES DATA
// ═══════════════════════════════════════════════════════════════

export const TITLES: Title[] = [
    // ─── GENEL UNVANLAR ───
    createTitle('title-newbie', 'Çaylak', 'Yeni başlayanlar için', 'common', 'general', {
        requirement: 'Kayıt ol',
        coinPrice: 0
    }),

    createTitle('title-regular', 'Müdavim', '30 gün aktif ol', 'uncommon', 'general', {
        requirement: '30 gün aktif üyelik',
        coinPrice: 100
    }),

    createTitle('title-veteran', 'Veteran', 'Bir yıllık üye', 'rare', 'achievement', {
        requirement: '1 yıl üyelik',
        color: '#3b82f6'
    }),

    createTitle('title-ancient', 'Antik', 'İki yıllık üye', 'epic', 'achievement', {
        requirement: '2 yıl üyelik',
        gradient: ['#8b5cf6', '#ec4899']
    }),

    createTitle('title-legend', 'Efsane', 'Üç yıllık üye', 'legendary', 'achievement', {
        requirement: '3 yıl üyelik',
        gradient: ['#fbbf24', '#f59e0b', '#d97706'],
        animated: true
    }),

    // ─── MESAJ BAZLI ───
    createTitle('title-chatter', 'Konuşkan', '1000 mesaj gönder', 'uncommon', 'achievement', {
        requirement: '1000 mesaj',
        icon: '💬'
    }),

    createTitle('title-speaker', 'Hatip', '5000 mesaj gönder', 'rare', 'achievement', {
        requirement: '5000 mesaj',
        icon: '🎤',
        color: '#3b82f6'
    }),

    createTitle('title-wordsmith', 'Söz Ustası', '10000 mesaj gönder', 'epic', 'achievement', {
        requirement: '10000 mesaj',
        icon: '✍️',
        gradient: ['#8b5cf6', '#6366f1']
    }),

    createTitle('title-eloquent', 'Beliğ', '50000 mesaj gönder', 'legendary', 'achievement', {
        requirement: '50000 mesaj',
        icon: '👑',
        gradient: ['#fbbf24', '#f97316'],
        animated: true
    }),

    // ─── PREMİUM UNVANLAR ───
    createTitle('title-supporter', 'Destekçi', 'Rift+ üyesi', 'rare', 'premium', {
        requiredTier: 'rift_plus',
        requirement: 'Rift+ aboneliği',
        color: '#3b82f6',
        coinPrice: 0
    }),

    createTitle('title-champion', 'Şampiyon', 'Rift Pro üyesi', 'epic', 'premium', {
        requiredTier: 'rift_pro',
        requirement: 'Rift Pro aboneliği',
        gradient: ['#8b5cf6', '#6366f1'],
        coinPrice: 0
    }),

    createTitle('title-immortal', 'Ölümsüz', 'Rift Ultimate üyesi', 'legendary', 'premium', {
        requiredTier: 'rift_ultimate',
        requirement: 'Rift Ultimate aboneliği',
        gradient: ['#fbbf24', '#ec4899', '#8b5cf6'],
        animated: true,
        coinPrice: 0
    }),

    createTitle('title-transcendent', 'Aşkın', 'Rift Ultimate Lifetime', 'mythic', 'premium', {
        requiredTier: 'rift_ultimate',
        requirement: 'Rift Ultimate Lifetime satın al',
        gradient: ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981'],
        animated: true,
        coinPrice: 0
    }),

    // ─── ÖZEL UNVANLAR ───
    createTitle('title-pioneer', 'Öncü', 'İlk 100 kullanıcı', 'exclusive', 'special', {
        requirement: 'İlk 100 kullanıcıdan biri ol',
        gradient: ['#fbbf24', '#f59e0b'],
        isLimited: true,
        icon: '🚀'
    }),

    createTitle('title-founder', 'Kurucu', 'İlk 10 kullanıcı', 'exclusive', 'special', {
        requirement: 'İlk 10 kullanıcıdan biri ol',
        gradient: ['#ef4444', '#fbbf24', '#22c55e'],
        isLimited: true,
        animated: true,
        icon: '⭐'
    }),

    createTitle('title-bug-hunter', 'Böcek Avcısı', 'Bug rapor et', 'epic', 'special', {
        requirement: 'Geçerli bir bug raporu gönder',
        icon: '🐛',
        color: '#10b981'
    }),

    createTitle('title-helper', 'Yardımsever', 'Topluluğa yardım et', 'rare', 'special', {
        requirement: 'Topluluk yardımcısı ol',
        icon: '🤝',
        color: '#3b82f6'
    }),

    // ─── EĞLENCE UNVANLARI ───
    createTitle('title-night-owl', 'Gece Kuşu', 'Gece yarısı aktif', 'uncommon', 'fun', {
        requirement: 'Gece 00:00-04:00 arası 10 mesaj at',
        icon: '🦉',
        coinPrice: 75
    }),

    createTitle('title-early-bird', 'Erken Kalkan', 'Sabah aktif', 'uncommon', 'fun', {
        requirement: 'Sabah 05:00-07:00 arası 10 mesaj at',
        icon: '🐦',
        coinPrice: 75
    }),

    createTitle('title-party-animal', 'Parti Hayvanı', 'Sesli kanalları sev', 'rare', 'fun', {
        requirement: '100 sesli kanal katılımı',
        icon: '🎉',
        coinPrice: 150
    }),

    createTitle('title-meme-lord', 'Meme Lordu', 'Komik içerik paylaş', 'rare', 'fun', {
        requirement: '50 resim paylaşımı',
        icon: '😂',
        coinPrice: 200
    }),

    createTitle('title-emoji-master', 'Emoji Ustası', 'Her yere emoji koy', 'uncommon', 'fun', {
        requirement: '500 emoji reaksiyonu ver',
        icon: '🎭',
        coinPrice: 100
    }),

    createTitle('title-shadow', 'Gölge', 'Görünmez ol', 'rare', 'fun', {
        description: 'Invisible modda 100 saat geçir',
        requirement: '100 saat invisible mod',
        icon: '👻',
        coinPrice: 175,
        color: '#6b7280'
    }),

    // ─── EVENT UNVANLARI ───
    createTitle('title-new-year-2026', 'Yeni Yıl 2026', 'Yılbaşı etkinliği', 'rare', 'event', {
        requirement: '2026 Yılbaşı etkinliğine katıl',
        icon: '🎆',
        isLimited: true,
        gradient: ['#fbbf24', '#ef4444']
    }),

    createTitle('title-valentines-2026', 'Aşık', 'Sevgililer günü etkinliği', 'rare', 'event', {
        requirement: '2026 Sevgililer Günü etkinliğine katıl',
        icon: '💝',
        isLimited: true,
        color: '#ec4899'
    }),

    createTitle('title-summer-2026', 'Yaz Çocuğu', 'Yaz etkinliği', 'rare', 'event', {
        requirement: '2026 Yaz etkinliğine katıl',
        icon: '☀️',
        isLimited: true,
        gradient: ['#f97316', '#eab308']
    })
];

// ID ile title bul
export const TITLES_BY_ID: Record<string, Title> = TITLES.reduce(
    (acc, title) => ({ ...acc, [title.id]: title }),
    {}
);

// Kategori bazlı filtreleme
export const getTitlesByCategory = (category: Title['category']): Title[] => {
    return TITLES.filter(title => title.category === category);
};

// Satın alınabilir başlıklar
export const getPurchasableTitles = (): Title[] => {
    return TITLES.filter(title => title.isPurchasable && title.coinPrice > 0);
};

// Başarım başlıkları
export const getAchievementTitles = (): Title[] => {
    return TITLES.filter(title => title.category === 'achievement');
};
