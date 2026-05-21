// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎖️ BATTLE PASS TRACK COMPONENT
// Displays season battle pass progress and rewards
// ═══════════════════════════════════════════════════════════════

import React, { useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Check, Crown, Gift, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Season, BattlePassReward } from '../../data/seasons/season1';

interface BattlePassTrackProps {
    season: Season;
    currentLevel: number;
    currentExp: number;
    hasPremium: boolean;
    claimedFree: number[];
    claimedPremium: number[];
    onClaimReward?: (level: number, track: 'free' | 'premium') => void;
    onBuyPremium?: () => void;
    className?: string;
}

const BattlePassTrack: React.FC<BattlePassTrackProps> = ({
    season,
    currentLevel,
    currentExp,
    hasPremium,
    claimedFree,
    claimedPremium,
    onClaimReward,
    onBuyPremium,
    className = ''
}) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to current level
    useEffect(() => {
        if (scrollRef.current) {
            const levelElement = scrollRef.current.querySelector(`[data-level="${currentLevel}"]`);
            levelElement?.scrollIntoView({ behavior: 'smooth', inline: 'center' });
        }
    }, [currentLevel]);

    // Combine rewards by level
    const rewardsByLevel = useMemo(() => {
        const levels: Map<number, { free?: BattlePassReward; premium?: BattlePassReward }> = new Map();

        season.freeTrackRewards.forEach(r => {
            const existing = levels.get(r.level) || {};
            levels.set(r.level, { ...existing, free: r });
        });

        season.premiumTrackRewards.forEach(r => {
            const existing = levels.get(r.level) || {};
            levels.set(r.level, { ...existing, premium: r });
        });

        return levels;
    }, [season]);

    // Generate all level numbers (1 to maxLevel)
    const allLevels = useMemo(() =>
        Array.from({ length: season.maxLevel }, (_, i) => i + 1),
        [season.maxLevel]
    );

    const expProgress = (currentExp / season.expPerLevel) * 100;

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -300 : 300;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className={`bg-surface/50 rounded-2xl p-4 ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <Crown className="text-amber-400" />
                        {season.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Seviye {currentLevel} • {Math.floor(expProgress)}% ilerleme
                    </p>
                </div>

                {!hasPremium && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onBuyPremium}
                        className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold flex items-center gap-2"
                    >
                        <Crown size={18} />
                        Premium Al ({season.premiumPassPrice} 🪙)
                    </motion.button>
                )}
            </div>

            {/* Level Progress Bar */}
            <div className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-muted-foreground">Lv.{currentLevel}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-primary to-purple-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${expProgress}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">Lv.{currentLevel + 1}</span>
                </div>
                <p className="text-xs text-center text-muted-foreground">
                    {currentExp} / {season.expPerLevel} EXP
                </p>
            </div>

            {/* Track Scroll Buttons */}
            <div className="relative">
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-background/80 rounded-full shadow-lg hover:bg-background"
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-background/80 rounded-full shadow-lg hover:bg-background"
                >
                    <ChevronRight size={20} />
                </button>

                {/* Track */}
                <div
                    ref={scrollRef}
                    className="overflow-x-auto scrollbar-hide px-8"
                    style={{ scrollBehavior: 'smooth' }}
                >
                    <div className="flex gap-2 py-4" style={{ minWidth: 'max-content' }}>
                        {allLevels.map(level => {
                            const rewards = rewardsByLevel.get(level);
                            const isUnlocked = level <= currentLevel;
                            const isCurrent = level === currentLevel;

                            return (
                                <div
                                    key={level}
                                    data-level={level}
                                    className="flex flex-col items-center"
                                    style={{ minWidth: 80 }}
                                >
                                    {/* Premium Reward */}
                                    <RewardSlot
                                        reward={rewards?.premium}
                                        isUnlocked={isUnlocked && hasPremium}
                                        isClaimed={rewards?.premium ? claimedPremium.includes(level) : false}
                                        isPremiumLocked={!hasPremium}
                                        onClick={() => rewards?.premium && onClaimReward?.(level, 'premium')}
                                    />

                                    {/* Level Marker */}
                                    <div
                                        className={`
                      my-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                      ${isCurrent
                                                ? 'bg-primary text-white ring-2 ring-primary ring-offset-2 ring-offset-background'
                                                : isUnlocked
                                                    ? 'bg-primary/20 text-primary'
                                                    : 'bg-muted text-muted-foreground'}
                    `}
                                    >
                                        {level}
                                    </div>

                                    {/* Free Reward */}
                                    <RewardSlot
                                        reward={rewards?.free}
                                        isUnlocked={isUnlocked}
                                        isClaimed={rewards?.free ? claimedFree.includes(level) : false}
                                        isPremiumLocked={false}
                                        onClick={() => rewards?.free && onClaimReward?.(level, 'free')}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Track Labels */}
            <div className="flex justify-between px-8 mt-2">
                <div className="flex items-center gap-2 text-sm text-amber-400">
                    <Crown size={16} />
                    Premium Track
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Gift size={16} />
                    Ücretsiz Track
                </div>
            </div>
        </div>
    );
};

// ─── REWARD SLOT ───
interface RewardSlotProps {
    reward?: BattlePassReward;
    isUnlocked: boolean;
    isClaimed: boolean;
    isPremiumLocked: boolean;
    onClick?: () => void;
}

const RewardSlot: React.FC<RewardSlotProps> = ({
    reward,
    isUnlocked,
    isClaimed,
    isPremiumLocked,
    onClick
}) => {
    if (!reward) {
        return <div className="w-16 h-16" />; // Empty slot
    }

    const canClaim = isUnlocked && !isClaimed && !isPremiumLocked;

    return (
        <motion.div
            whileHover={canClaim ? { scale: 1.1 } : {}}
            whileTap={canClaim ? { scale: 0.95 } : {}}
            onClick={canClaim ? onClick : undefined}
            className={`
        relative w-16 h-16 rounded-xl flex items-center justify-center text-2xl
        transition-all cursor-pointer
        ${isClaimed
                    ? 'bg-success/20 border-2 border-success'
                    : isPremiumLocked
                        ? 'bg-amber-500/10 border-2 border-amber-500/30'
                        : isUnlocked
                            ? 'bg-primary/20 border-2 border-primary hover:bg-primary/30'
                            : 'bg-muted border-2 border-border'}
      `}
        >
            {reward.icon}

            {/* Claimed checkmark */}
            {isClaimed && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-success rounded-full flex items-center justify-center">
                    <Check size={12} className="text-white" />
                </div>
            )}

            {/* Lock for premium */}
            {isPremiumLocked && !isClaimed && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                    <Lock size={16} className="text-amber-400" />
                </div>
            )}

            {/* Lock for level */}
            {!isUnlocked && !isPremiumLocked && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                    <Lock size={16} className="text-muted-foreground" />
                </div>
            )}

            {/* Claim indicator */}
            {canClaim && (
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rounded-full"
                />
            )}
        </motion.div>
    );
};

export default BattlePassTrack;
