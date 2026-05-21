// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎁 DAILY REWARDS PANEL
// Daily login rewards with streak bonuses and milestone celebrations
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Flame, Check, Lock, Sparkles, Crown, Coins } from 'lucide-react';
import { DAILY_REWARDS } from '../../types/cosmetics';
import { CoinPrice } from './CoinBalance';

interface DailyReward {
    day: number;
    coins: number;
    isMilestone: boolean;
    multiplier: number;
    claimed: boolean;
    isToday: boolean;
    isLocked: boolean;
}

interface DailyRewardsPanelProps {
    currentStreak: number;
    longestStreak: number;
    lastClaimDate?: string;
    onClaim: () => Promise<{ success: boolean; coins?: number; isMilestone?: boolean }>;
    className?: string;
}

const DailyRewardsPanel: React.FC<DailyRewardsPanelProps> = ({
    currentStreak,
    longestStreak,
    lastClaimDate,
    onClaim,
    className = ''
}) => {
    const [claiming, setClaiming] = useState(false);
    const [claimResult, setClaimResult] = useState<{ coins: number; isMilestone: boolean } | null>(null);
    const [showCelebration, setShowCelebration] = useState(false);

    const today = new Date().toDateString();
    const canClaimToday = lastClaimDate !== today;

    // Generate rewards grid (first 7 days, then milestones)
    const rewards = useMemo(() => {
        const result: DailyReward[] = [];

        // Days 1-7
        for (let day = 1; day <= 7; day++) {
            const reward = DAILY_REWARDS.find(r => r.dayNumber === day);
            const claimed = day < currentStreak || (day === currentStreak && !canClaimToday);
            const isToday = day === currentStreak + 1 || (day === 1 && currentStreak === 0);

            result.push({
                day,
                coins: reward?.coinAmount || day * 5,
                isMilestone: reward?.isMilestone || false,
                multiplier: reward?.multiplier || 1,
                claimed,
                isToday: isToday && canClaimToday,
                isLocked: day > currentStreak + 1
            });
        }

        return result;
    }, [currentStreak, canClaimToday]);

    // Milestone rewards (14, 21, 30 days)
    const milestones = useMemo(() => {
        return [14, 21, 30].map(day => {
            const reward = DAILY_REWARDS.find(r => r.dayNumber === day);
            return {
                day,
                coins: reward?.coinAmount || day * 10,
                isMilestone: true,
                multiplier: reward?.multiplier || 1,
                claimed: currentStreak >= day,
                isToday: false,
                isLocked: currentStreak < day - 1
            };
        });
    }, [currentStreak]);

    const handleClaim = async () => {
        if (claiming || !canClaimToday) return;

        setClaiming(true);
        try {
            const result = await onClaim();
            if (result.success) {
                setClaimResult({ coins: result.coins || 0, isMilestone: result.isMilestone || false });
                if (result.isMilestone) {
                    setShowCelebration(true);
                    setTimeout(() => setShowCelebration(false), 3000);
                }
            }
        } finally {
            setClaiming(false);
        }
    };

    return (
        <div className={`bg-surface/50 rounded-2xl border border-border overflow-hidden ${className}`}>
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/20 to-purple-500/20 p-6 border-b border-border">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <Gift className="text-primary" />
                            Günlük Ödüller
                        </h2>
                        <p className="text-muted-foreground text-sm mt-1">
                            Her gün giriş yap, ödül kazan!
                        </p>
                    </div>

                    {/* Streak Display */}
                    <div className="flex items-center gap-4">
                        <div className="text-center">
                            <div className="flex items-center gap-1 text-2xl font-bold text-foreground">
                                <Flame className="text-orange-500" size={24} />
                                {currentStreak}
                            </div>
                            <span className="text-xs text-muted-foreground">Günlük Seri</span>
                        </div>
                        {longestStreak > 0 && (
                            <div className="text-center opacity-60">
                                <div className="text-lg font-semibold text-foreground">{longestStreak}</div>
                                <span className="text-xs text-muted-foreground">En Uzun</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Weekly Rewards Grid */}
            <div className="p-6">
                <div className="grid grid-cols-7 gap-2 mb-6">
                    {rewards.map((reward) => (
                        <RewardDay key={reward.day} reward={reward} />
                    ))}
                </div>

                {/* Milestone Rewards */}
                <div className="mb-6">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Crown size={16} className="text-amber-400" />
                        Milestone Ödülleri
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                        {milestones.map((milestone) => (
                            <MilestoneReward key={milestone.day} reward={milestone} />
                        ))}
                    </div>
                </div>

                {/* Claim Button */}
                <motion.button
                    whileHover={{ scale: canClaimToday ? 1.02 : 1 }}
                    whileTap={{ scale: canClaimToday ? 0.98 : 1 }}
                    onClick={handleClaim}
                    disabled={!canClaimToday || claiming}
                    className={`
            w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-3
            transition-all
            ${canClaimToday
                            ? 'bg-gradient-to-r from-primary to-purple-500 text-white shadow-lg shadow-primary/30 hover:shadow-xl'
                            : 'bg-muted text-muted-foreground cursor-not-allowed'}
          `}
                >
                    {claiming ? (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                            <Sparkles size={24} />
                        </motion.div>
                    ) : canClaimToday ? (
                        <>
                            <Gift size={24} />
                            Günlük Ödülü Al
                        </>
                    ) : (
                        <>
                            <Check size={24} />
                            Bugün Alındı - Yarın Gel!
                        </>
                    )}
                </motion.button>
            </div>

            {/* Claim Result Toast */}
            <AnimatePresence>
                {claimResult && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
                    >
                        <div className={`
              px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3
              ${claimResult.isMilestone
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                : 'bg-success'}
              text-white
            `}>
                            {claimResult.isMilestone && <Crown size={24} />}
                            <Coins size={20} />
                            <span className="font-bold text-lg">+{claimResult.coins} Coin!</span>
                            {claimResult.isMilestone && <span>Milestone Ödülü!</span>}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Milestone Celebration */}
            <AnimatePresence>
                {showCelebration && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-2xl shadow-2xl text-center"
                        >
                            <motion.div
                                animate={{
                                    scale: [1, 1.2, 1],
                                    rotate: [0, 10, -10, 0]
                                }}
                                transition={{ duration: 0.5, repeat: 3 }}
                            >
                                <Crown size={64} className="mx-auto text-white mb-4" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-white mb-2">Milestone Başarısı!</h2>
                            <p className="text-white/80">Mükemmel! Serinle devam et!</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// ─── REWARD DAY ───
interface RewardDayProps {
    reward: DailyReward;
}

const RewardDay: React.FC<RewardDayProps> = ({ reward }) => {
    return (
        <motion.div
            whileHover={{ scale: reward.isLocked ? 1 : 1.05 }}
            className={`
        relative p-2 rounded-xl text-center transition-all
        ${reward.claimed
                    ? 'bg-success/20 border-2 border-success'
                    : reward.isToday
                        ? 'bg-primary/20 border-2 border-primary animate-pulse'
                        : reward.isLocked
                            ? 'bg-muted/20 border border-border opacity-50'
                            : 'bg-surface border border-border'}
      `}
        >
            {/* Day number */}
            <div className="text-xs font-medium text-muted-foreground mb-1">
                Gün {reward.day}
            </div>

            {/* Status icon */}
            <div className="w-8 h-8 mx-auto mb-1 rounded-full flex items-center justify-center">
                {reward.claimed ? (
                    <Check size={16} className="text-success" />
                ) : reward.isLocked ? (
                    <Lock size={14} className="text-muted-foreground" />
                ) : reward.isToday ? (
                    <Gift size={16} className="text-primary" />
                ) : (
                    <Coins size={14} className="text-amber-400" />
                )}
            </div>

            {/* Reward amount */}
            <div className={`text-xs font-semibold ${reward.isToday ? 'text-primary' : 'text-foreground'}`}>
                {reward.coins}
            </div>

            {/* Milestone indicator */}
            {reward.isMilestone && (
                <div className="absolute -top-1 -right-1">
                    <Crown size={12} className="text-amber-400" />
                </div>
            )}
        </motion.div>
    );
};

// ─── MILESTONE REWARD ───
interface MilestoneRewardProps {
    reward: DailyReward;
}

const MilestoneReward: React.FC<MilestoneRewardProps> = ({ reward }) => {
    return (
        <div className={`
      p-4 rounded-xl text-center border-2 transition-all
      ${reward.claimed
                ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500'
                : reward.isLocked
                    ? 'bg-muted/20 border-border opacity-50'
                    : 'bg-surface/50 border-amber-500/30'}
    `}>
            <div className="flex items-center justify-center gap-1 mb-2">
                <Crown size={16} className={reward.claimed ? 'text-amber-400' : 'text-muted-foreground'} />
                <span className="font-bold text-foreground">{reward.day} Gün</span>
            </div>

            <div className={`
        text-lg font-bold flex items-center justify-center gap-1
        ${reward.claimed ? 'text-amber-400' : 'text-muted-foreground'}
      `}>
                <Coins size={16} />
                {Math.floor(reward.coins * reward.multiplier)}
            </div>

            {reward.multiplier > 1 && (
                <div className="text-xs text-success mt-1">
                    {reward.multiplier}x Bonus!
                </div>
            )}

            {reward.claimed && (
                <div className="mt-2">
                    <Check size={16} className="mx-auto text-success" />
                </div>
            )}
        </div>
    );
};

export default DailyRewardsPanel;
