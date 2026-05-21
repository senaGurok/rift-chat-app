// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🏆 LEADERBOARD COMPONENT
// Displays ranking tables with podium and user rows
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, TrendingUp, TrendingDown, Minus, Crown, Package, Gem, Sparkles, Gift, Award } from 'lucide-react';

interface LeaderboardEntry {
    userId: string;
    username: string;
    avatarUrl?: string;
    score: number;
    rank: number;
    previousRank?: number;
    rankChange?: number;
    tier?: string;
}

interface LeaderboardCategory {
    slug: string;
    name: string;
    icon: string;
    description: string;
}

interface LeaderboardProps {
    category: LeaderboardCategory;
    entries: LeaderboardEntry[];
    currentUserId?: string;
    onUserClick?: (userId: string) => void;
    className?: string;
}

const CATEGORY_ICONS: Record<string, typeof Trophy> = {
    Trophy: Trophy,
    Package: Package,
    Gem: Gem,
    Sparkles: Sparkles,
    Gift: Gift,
    Award: Award
};

const Leaderboard: React.FC<LeaderboardProps> = ({
    category,
    entries,
    currentUserId,
    onUserClick,
    className = ''
}) => {
    const topThree = entries.slice(0, 3);
    const rest = entries.slice(3, 50);
    const currentUserEntry = entries.find(e => e.userId === currentUserId);
    const currentUserRank = currentUserEntry?.rank;

    const CategoryIcon = CATEGORY_ICONS[category.icon] || Trophy;

    return (
        <div className={`bg-surface/50 rounded-2xl overflow-hidden ${className}`}>
            {/* Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                        <CategoryIcon className="text-primary" size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-foreground">{category.name}</h2>
                        <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                </div>
            </div>

            {/* Podium - Top 3 */}
            <LeaderboardPodium topThree={topThree} onUserClick={onUserClick} />

            {/* Rest of the list */}
            <div className="max-h-[400px] overflow-y-auto">
                {rest.map((entry, index) => (
                    <LeaderboardRow
                        key={entry.userId}
                        entry={entry}
                        isCurrentUser={entry.userId === currentUserId}
                        onClick={() => onUserClick?.(entry.userId)}
                    />
                ))}
            </div>

            {/* Current user (sticky bottom if not in top 50) */}
            {currentUserEntry && (currentUserRank || 0) > 50 && (
                <div className="border-t border-border bg-primary/5">
                    <LeaderboardRow
                        entry={currentUserEntry}
                        isCurrentUser={true}
                        onClick={() => onUserClick?.(currentUserEntry.userId)}
                    />
                </div>
            )}
        </div>
    );
};

// ─── PODIUM ───
interface PodiumProps {
    topThree: LeaderboardEntry[];
    onUserClick?: (userId: string) => void;
}

export const LeaderboardPodium: React.FC<PodiumProps> = ({
    topThree,
    onUserClick
}) => {
    const [first, second, third] = topThree;

    const podiumConfig = [
        { entry: second, position: 2, height: 80, color: '#c0c0c0', emoji: '🥈' },
        { entry: first, position: 1, height: 100, color: '#ffd700', emoji: '🥇' },
        { entry: third, position: 3, height: 60, color: '#cd7f32', emoji: '🥉' }
    ];

    return (
        <div className="p-6 flex items-end justify-center gap-4">
            {podiumConfig.map(({ entry, position, height, color, emoji }) => (
                entry && (
                    <motion.div
                        key={position}
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: position * 0.1 }}
                        className="flex flex-col items-center cursor-pointer"
                        onClick={() => onUserClick?.(entry.userId)}
                    >
                        {/* Avatar */}
                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="relative mb-2"
                        >
                            <div
                                className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-2xl overflow-hidden"
                                style={{
                                    border: `3px solid ${color}`,
                                    boxShadow: position === 1 ? `0 0 20px ${color}60` : undefined
                                }}
                            >
                                {entry.avatarUrl ? (
                                    <img src={entry.avatarUrl} alt={entry.username} className="w-full h-full object-cover" />
                                ) : (
                                    entry.username.charAt(0).toUpperCase()
                                )}
                            </div>
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-xl">
                                {emoji}
                            </span>
                        </motion.div>

                        {/* Name */}
                        <p className="font-semibold text-foreground text-sm truncate max-w-[80px]">
                            {entry.username}
                        </p>

                        {/* Score */}
                        <p className="text-xs text-muted-foreground">
                            {entry.score.toLocaleString()}
                        </p>

                        {/* Podium block */}
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height }}
                            transition={{ delay: 0.3, duration: 0.5 }}
                            className="w-20 mt-2 rounded-t-lg flex items-center justify-center"
                            style={{
                                background: `linear-gradient(to top, ${color}40, ${color}20)`,
                                borderTop: `3px solid ${color}`
                            }}
                        >
                            <span className="text-2xl font-bold" style={{ color }}>
                                {position}
                            </span>
                        </motion.div>
                    </motion.div>
                )
            ))}
        </div>
    );
};

// ─── ROW ───
interface RowProps {
    entry: LeaderboardEntry;
    isCurrentUser: boolean;
    onClick: () => void;
}

const LeaderboardRow: React.FC<RowProps> = ({
    entry,
    isCurrentUser,
    onClick
}) => {
    const rankChange = entry.rankChange || 0;

    return (
        <motion.div
            whileHover={{ backgroundColor: 'rgba(139, 92, 246, 0.05)' }}
            onClick={onClick}
            className={`
        flex items-center gap-4 px-4 py-3 cursor-pointer border-b border-border/50
        ${isCurrentUser ? 'bg-primary/10' : ''}
      `}
        >
            {/* Rank */}
            <div className="w-8 text-center">
                <span className={`font-bold ${isCurrentUser ? 'text-primary' : 'text-foreground'}`}>
                    {entry.rank}
                </span>
            </div>

            {/* Rank Change */}
            <div className="w-6">
                {rankChange > 0 && (
                    <TrendingUp size={16} className="text-success" />
                )}
                {rankChange < 0 && (
                    <TrendingDown size={16} className="text-destructive" />
                )}
                {rankChange === 0 && (
                    <Minus size={16} className="text-muted-foreground" />
                )}
            </div>

            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                {entry.avatarUrl ? (
                    <img src={entry.avatarUrl} alt={entry.username} className="w-full h-full object-cover" />
                ) : (
                    <span className="text-sm font-medium">{entry.username.charAt(0).toUpperCase()}</span>
                )}
            </div>

            {/* Username */}
            <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${isCurrentUser ? 'text-primary' : 'text-foreground'}`}>
                    {entry.username}
                </p>
                {entry.tier && (
                    <p className="text-xs text-muted-foreground">{entry.tier}</p>
                )}
            </div>

            {/* Score */}
            <div className="text-right">
                <span className="font-bold text-foreground">
                    {entry.score.toLocaleString()}
                </span>
            </div>
        </motion.div>
    );
};

export default Leaderboard;

// ─── LEADERBOARD TABS ───
interface LeaderboardTabsProps {
    categories: LeaderboardCategory[];
    activeCategory: string;
    onCategoryChange: (slug: string) => void;
    className?: string;
}

export const LeaderboardTabs: React.FC<LeaderboardTabsProps> = ({
    categories,
    activeCategory,
    onCategoryChange,
    className = ''
}) => {
    return (
        <div className={`flex gap-2 overflow-x-auto scrollbar-hide ${className}`}>
            {categories.map(cat => {
                const Icon = CATEGORY_ICONS[cat.icon] || Trophy;
                const isActive = cat.slug === activeCategory;

                return (
                    <motion.button
                        key={cat.slug}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onCategoryChange(cat.slug)}
                        className={`
              px-4 py-2 rounded-xl flex items-center gap-2 whitespace-nowrap transition-colors
              ${isActive
                                ? 'bg-primary text-white'
                                : 'bg-surface hover:bg-muted text-foreground'}
            `}
                    >
                        <Icon size={16} />
                        {cat.name}
                    </motion.button>
                );
            })}
        </div>
    );
};
