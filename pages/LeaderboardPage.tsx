// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🏆 LEADERBOARD PAGE
// Community rankings and achievements
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, ArrowLeft, Gift, Package, Sparkles, Users } from 'lucide-react';
import { Leaderboard, LeaderboardTabs } from '../components/cosmetics';

interface LeaderboardPageProps {
    onBack?: () => void;
}

// Mock leaderboard categories
const LEADERBOARD_CATEGORIES = [
    { slug: 'collectors', name: 'Koleksiyoncular', icon: 'Package', description: 'En çok kozmetiğe sahip kullanıcılar' },
    { slug: 'cosmetics', name: 'Kozmetik Değeri', icon: 'Gem', description: 'En değerli kozmetik koleksiyonu' },
    { slug: 'gifters', name: 'Cömertler', icon: 'Gift', description: 'En çok hediye gönderenler' },
    { slug: 'season', name: 'Sezon Puanı', icon: 'Trophy', description: 'Bu sezon en çok puan kazananlar' },
    { slug: 'social', name: 'Popülerlik', icon: 'Users', description: 'En beğenilen profiller' }
];

// Mock users for leaderboard
const generateMockEntries = (category: string) => {
    const names = ['xStana', 'ProGamer', 'CoolUser', 'RiftMaster', 'StarPlayer',
        'DiamondKing', 'LegendHunter', 'PixelArt', 'NightOwl', 'SunRiser',
        'MoonWalker', 'CloudNine', 'FireStorm', 'IceQueen', 'ThunderBolt'];

    return names.map((name, i) => ({
        userId: `user-${i}`,
        username: name,
        score: Math.floor(10000 - (i * 500) + Math.random() * 200),
        rank: i + 1,
        previousRank: i + 1 + Math.floor(Math.random() * 3 - 1),
        rankChange: Math.floor(Math.random() * 3 - 1),
        tier: ['rift_ultimate', 'rift_pro', 'rift_plus', 'free'][Math.floor(Math.random() * 4)]
    }));
};

const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ onBack }) => {
    const [activeCategory, setActiveCategory] = useState('collectors');

    const currentCategory = LEADERBOARD_CATEGORIES.find(c => c.slug === activeCategory) || LEADERBOARD_CATEGORIES[0];
    const entries = useMemo(() => generateMockEntries(activeCategory), [activeCategory]);

    return (
        <div className="flex-1 flex flex-col bg-background overflow-hidden">
            {/* Header */}
            <div className="shrink-0 p-6 border-b border-border bg-gradient-to-r from-amber-500/10 via-transparent to-purple-500/10">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="p-2 hover:bg-white/5 rounded-xl transition-colors"
                            >
                                <ArrowLeft size={20} className="text-muted-foreground" />
                            </button>
                        )}
                        <div className="p-3 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-500/20">
                            <Trophy className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Liderlik Tablosu</h1>
                            <p className="text-muted-foreground text-sm">Toplulukta yerini gör, zirveye tırman!</p>
                        </div>
                    </div>

                    {/* Season Timer */}
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-surface rounded-xl border border-border">
                        <Crown className="text-amber-400" size={18} />
                        <span className="text-sm text-muted-foreground">Sezon sonu:</span>
                        <span className="font-bold text-foreground">45 gün</span>
                    </div>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="shrink-0 px-6 pt-4 overflow-x-auto">
                <div className="max-w-4xl mx-auto">
                    <LeaderboardTabs
                        categories={LEADERBOARD_CATEGORIES}
                        activeCategory={activeCategory}
                        onCategoryChange={setActiveCategory}
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto">
                    <Leaderboard
                        category={currentCategory}
                        entries={entries}
                        currentUserId="user-7"
                        onUserClick={(userId) => console.log('View profile:', userId)}
                    />

                    {/* Rewards Info */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <RewardCard
                            position={1}
                            icon="🥇"
                            title="1. Sıra"
                            rewards={['Özel Çerçeve', '1000 Coin', 'Efsanevi Kutu']}
                            gradient="from-amber-400 to-yellow-500"
                        />
                        <RewardCard
                            position={2}
                            icon="🥈"
                            title="2. Sıra"
                            rewards={['Nadir Çerçeve', '500 Coin', 'Epik Kutu']}
                            gradient="from-gray-300 to-gray-400"
                        />
                        <RewardCard
                            position={3}
                            icon="🥉"
                            title="3. Sıra"
                            rewards={['Basit Çerçeve', '250 Coin', 'Nadir Kutu']}
                            gradient="from-orange-400 to-orange-600"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── REWARD CARD ───
interface RewardCardProps {
    position: number;
    icon: string;
    title: string;
    rewards: string[];
    gradient: string;
}

const RewardCard: React.FC<RewardCardProps> = ({ position, icon, title, rewards, gradient }) => (
    <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        className="p-4 rounded-2xl bg-surface/50 border border-border hover:border-primary/30 transition-colors"
    >
        <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl shadow-lg`}>
                {icon}
            </div>
            <h3 className="font-bold text-foreground">{title}</h3>
        </div>
        <ul className="space-y-2">
            {rewards.map((reward, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Sparkles size={14} className="text-primary" />
                    {reward}
                </li>
            ))}
        </ul>
    </motion.div>
);

export default LeaderboardPage;
