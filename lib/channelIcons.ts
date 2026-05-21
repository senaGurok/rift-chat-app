// RISK: 🟢 LOW
// Channel icon definitions for text and voice channels

import {
    MessageSquare,
    Megaphone,
    Gamepad2,
    HelpCircle,
    Sparkles,
    BookOpen,
    Image,
    Link,
    Code,
    Music,
    Volume2,
    Radio,
    Users,
    Mic,
    Headphones,
    Podcast,
    Hash,
    Bell,
    Shield,
    Zap,
    Heart,
    Star,
    Globe,
    Folder,
    LucideIcon
} from 'lucide-react';

export interface ChannelIconOption {
    id: string;
    name: string;
    icon: LucideIcon;
}

export const TEXT_CHANNEL_ICONS: ChannelIconOption[] = [
    { id: 'Hash', name: 'Genel', icon: Hash },
    { id: 'MessageSquare', name: 'Sohbet', icon: MessageSquare },
    { id: 'Megaphone', name: 'Duyuru', icon: Megaphone },
    { id: 'Gamepad2', name: 'Oyun', icon: Gamepad2 },
    { id: 'HelpCircle', name: 'Destek', icon: HelpCircle },
    { id: 'Sparkles', name: 'Özel', icon: Sparkles },
    { id: 'BookOpen', name: 'Kurallar', icon: BookOpen },
    { id: 'Image', name: 'Medya', icon: Image },
    { id: 'Link', name: 'Linkler', icon: Link },
    { id: 'Code', name: 'Kod', icon: Code },
    { id: 'Music', name: 'Müzik', icon: Music },
    { id: 'Bell', name: 'Bildirim', icon: Bell },
    { id: 'Shield', name: 'Moderasyon', icon: Shield },
    { id: 'Zap', name: 'Bot', icon: Zap },
    { id: 'Heart', name: 'Topluluk', icon: Heart },
    { id: 'Star', name: 'Öne Çıkan', icon: Star },
    { id: 'Globe', name: 'Global', icon: Globe },
];

export const VOICE_CHANNEL_ICONS: ChannelIconOption[] = [
    { id: 'Volume2', name: 'Genel', icon: Volume2 },
    { id: 'Gamepad2', name: 'Oyun', icon: Gamepad2 },
    { id: 'Music', name: 'Müzik', icon: Music },
    { id: 'Radio', name: 'Yayın', icon: Radio },
    { id: 'Users', name: 'Toplantı', icon: Users },
    { id: 'Mic', name: 'Sohbet', icon: Mic },
    { id: 'Headphones', name: 'Dinleme', icon: Headphones },
    { id: 'Podcast', name: 'Podcast', icon: Podcast },
    { id: 'Sparkles', name: 'Özel', icon: Sparkles },
    { id: 'Zap', name: 'Hızlı', icon: Zap },
];

// Get all icons as a map for quick lookup
export const ALL_CHANNEL_ICONS: Record<string, LucideIcon> = {
    Hash,
    MessageSquare,
    Megaphone,
    Gamepad2,
    HelpCircle,
    Sparkles,
    BookOpen,
    Image,
    Link,
    Code,
    Music,
    Volume2,
    Radio,
    Users,
    Mic,
    Headphones,
    Podcast,
    Bell,
    Shield,
    Zap,
    Heart,
    Star,
    Globe,
    Folder,
};

// Get icon component by name
export const getChannelIcon = (iconName?: string, channelType: 'text' | 'voice' = 'text'): LucideIcon => {
    if (iconName && ALL_CHANNEL_ICONS[iconName]) {
        return ALL_CHANNEL_ICONS[iconName];
    }
    // Default icons
    return channelType === 'voice' ? Volume2 : Hash;
};
