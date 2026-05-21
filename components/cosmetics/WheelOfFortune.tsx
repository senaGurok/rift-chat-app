// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎡 WHEEL OF FORTUNE COMPONENT
// Animated spinning wheel with rewards
// ═══════════════════════════════════════════════════════════════

import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, Sparkles, Gift, Coins } from 'lucide-react';
import { WHEEL_REWARDS, WHEEL_CONFIG, selectWheelReward } from '../../data/cosmetics/chanceGames';
import type { WheelReward } from '../../data/cosmetics/chanceGames';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';

interface WheelOfFortuneProps {
    freeSpinsRemaining?: number;
    onSpin?: (result: WheelReward) => void;
    className?: string;
}

const WheelOfFortune: React.FC<WheelOfFortuneProps> = ({
    freeSpinsRemaining = 1,
    onSpin,
    className = ''
}) => {
    const { coins, spendCoins, addCoins } = useCosmeticsStore();
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [result, setResult] = useState<WheelReward | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [localFreeSpins, setLocalFreeSpins] = useState(freeSpinsRemaining);

    const activeRewards = useMemo(() =>
        WHEEL_REWARDS.filter(r => r.weight > 0).sort((a, b) => a.displayOrder - b.displayOrder),
        []
    );

    const segmentAngle = 360 / activeRewards.length;
    const canSpinFree = localFreeSpins > 0;
    const canSpinPaid = coins >= WHEEL_CONFIG.extraSpinCost;

    const handleSpin = useCallback(async (useFree: boolean) => {
        if (isSpinning) return;

        if (useFree && localFreeSpins <= 0) return;
        if (!useFree && !spendCoins(WHEEL_CONFIG.extraSpinCost)) return;

        setIsSpinning(true);
        setShowResult(false);

        // Select result
        const selectedReward = selectWheelReward(activeRewards);
        const rewardIndex = activeRewards.findIndex(r => r.id === selectedReward.id);

        // Calculate final rotation (multiple full spins + landing on reward)
        const targetAngle = rewardIndex * segmentAngle;
        const fullSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full rotations
        const finalRotation = rotation + (fullSpins * 360) + (360 - targetAngle) + (segmentAngle / 2);

        setRotation(finalRotation);

        // Wait for spin
        await new Promise(r => setTimeout(r, WHEEL_CONFIG.spinDuration));

        setResult(selectedReward);
        setIsSpinning(false);
        setShowResult(true);

        // Update free spins
        if (useFree) {
            setLocalFreeSpins(prev => prev - 1);
        }

        // Handle reward
        if (selectedReward.rewardType === 'coins' && selectedReward.rewardValue) {
            addCoins(selectedReward.rewardValue);
        } else if (selectedReward.rewardType === 'free_spin') {
            setLocalFreeSpins(prev => prev + 1);
        } else if (selectedReward.rewardType === 'jackpot' && selectedReward.rewardValue) {
            addCoins(selectedReward.rewardValue);
        }

        onSpin?.(selectedReward);

        // Hide result after delay
        await new Promise(r => setTimeout(r, 3000));
        setShowResult(false);
    }, [isSpinning, localFreeSpins, coins, spendCoins, activeRewards, segmentAngle, rotation, addCoins, onSpin]);

    return (
        <div className={`flex flex-col items-center ${className}`}>
            {/* Wheel Container */}
            <div className="relative w-80 h-80">
                {/* Pointer */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
                    <div
                        className="w-0 h-0 border-l-[20px] border-r-[20px] border-t-[30px] border-l-transparent border-r-transparent"
                        style={{ borderTopColor: '#ef4444' }}
                    />
                </div>

                {/* Wheel */}
                <motion.div
                    className="w-full h-full rounded-full relative overflow-hidden"
                    style={{
                        rotate: rotation,
                        boxShadow: '0 0 30px rgba(139, 92, 246, 0.5), inset 0 0 20px rgba(0,0,0,0.3)'
                    }}
                    animate={{ rotate: rotation }}
                    transition={{
                        duration: WHEEL_CONFIG.spinDuration / 1000,
                        ease: [0.17, 0.67, 0.12, 0.99] // Custom easing for spin effect
                    }}
                >
                    {/* Segments */}
                    {activeRewards.map((reward, index) => {
                        const startAngle = index * segmentAngle;

                        return (
                            <div
                                key={reward.id}
                                className="absolute w-1/2 h-1/2 origin-bottom-right"
                                style={{
                                    transform: `rotate(${startAngle}deg)`,
                                    left: '50%',
                                    top: 0,
                                    transformOrigin: '0% 100%'
                                }}
                            >
                                <div
                                    className="w-full h-full flex items-center justify-center"
                                    style={{
                                        background: reward.segmentColor,
                                        clipPath: `polygon(0 0, 100% 0, 100% 100%)`
                                    }}
                                >
                                    <span
                                        className="text-white text-2xl"
                                        style={{
                                            transform: `rotate(${segmentAngle / 2}deg) translateY(-30px)`
                                        }}
                                    >
                                        {reward.icon}
                                    </span>
                                </div>
                            </div>
                        );
                    })}

                    {/* Center */}
                    <div
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg z-10"
                    >
                        <RotateCw className={`text-white ${isSpinning ? 'animate-spin' : ''}`} size={32} />
                    </div>
                </motion.div>
            </div>

            {/* Result Popup */}
            <AnimatePresence>
                {showResult && result && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl z-20"
                    >
                        <div className="bg-surface p-6 rounded-2xl text-center shadow-2xl border border-border">
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 0.5, repeat: Infinity }}
                                className="text-6xl mb-4"
                            >
                                {result.icon}
                            </motion.div>
                            <h3 className="text-xl font-bold text-foreground">{result.name}</h3>
                            {result.rewardType === 'jackpot' && (
                                <motion.p
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ duration: 0.3, repeat: Infinity }}
                                    className="text-2xl font-bold text-amber-400 mt-2"
                                >
                                    🎉 JACKPOT! 🎉
                                </motion.p>
                            )}
                            {result.rewardType === 'coins' && (
                                <p className="text-lg text-amber-400 mt-2 flex items-center justify-center gap-2">
                                    <Coins size={20} />
                                    +{result.rewardValue} Coin
                                </p>
                            )}
                            {result.rewardType === 'free_spin' && (
                                <p className="text-lg text-primary mt-2">
                                    +1 Ücretsiz Çevirme!
                                </p>
                            )}
                            {result.rewardType === 'nothing' && (
                                <p className="text-muted-foreground mt-2">
                                    Bir dahaki sefere şansını dene!
                                </p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Spin Info */}
            <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                    Ücretsiz çevirme: <span className="text-primary font-bold">{localFreeSpins}</span>
                </p>
            </div>

            {/* Spin Buttons */}
            <div className="mt-4 flex gap-4">
                {/* Free Spin */}
                <motion.button
                    whileHover={{ scale: canSpinFree && !isSpinning ? 1.05 : 1 }}
                    whileTap={{ scale: canSpinFree && !isSpinning ? 0.95 : 1 }}
                    onClick={() => handleSpin(true)}
                    disabled={!canSpinFree || isSpinning}
                    className={`
            px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors
            ${canSpinFree && !isSpinning
                            ? 'bg-primary text-white hover:bg-primary/90'
                            : 'bg-muted text-muted-foreground cursor-not-allowed'}
          `}
                >
                    <Gift size={20} />
                    Ücretsiz Çevir
                </motion.button>

                {/* Paid Spin */}
                <motion.button
                    whileHover={{ scale: canSpinPaid && !isSpinning ? 1.05 : 1 }}
                    whileTap={{ scale: canSpinPaid && !isSpinning ? 0.95 : 1 }}
                    onClick={() => handleSpin(false)}
                    disabled={!canSpinPaid || isSpinning}
                    className={`
            px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors
            ${canSpinPaid && !isSpinning
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'bg-muted text-muted-foreground cursor-not-allowed'}
          `}
                >
                    🪙 {WHEEL_CONFIG.extraSpinCost} Coin ile Çevir
                </motion.button>
            </div>

            {/* Spinning indicator */}
            {isSpinning && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 flex items-center gap-2 text-primary"
                >
                    <Sparkles className="animate-spin" size={16} />
                    <span>Çark dönüyor...</span>
                </motion.div>
            )}
        </div>
    );
};

export default WheelOfFortune;
