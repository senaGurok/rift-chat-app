// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎰 MYSTERY BOX COMPONENT
// Animated mystery box opening experience
// ═══════════════════════════════════════════════════════════════

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Sparkles, Lock } from 'lucide-react';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';
import { MYSTERY_BOXES, MYSTERY_BOX_ANIMATION, selectFromLootTable } from '../../data/cosmetics/chanceGames';
import type { MysteryBox as MysteryBoxType } from '../../data/cosmetics/chanceGames';
import { RARITY_COLORS } from '../../types/cosmetics';

interface MysteryBoxProps {
    box: MysteryBoxType;
    onOpen?: (resultCosmeticId: string) => void;
    className?: string;
}

type OpeningPhase = 'idle' | 'anticipation' | 'opening' | 'reveal' | 'celebration';

const MysteryBox: React.FC<MysteryBoxProps> = ({
    box,
    onOpen,
    className = ''
}) => {
    const { coins, spendCoins, getCosmeticById, addToInventory } = useCosmeticsStore();
    const [phase, setPhase] = useState<OpeningPhase>('idle');
    const [result, setResult] = useState<{ cosmeticId: string; rarity: string } | null>(null);

    const canAfford = coins >= box.coinPrice;

    const handleOpen = useCallback(async () => {
        if (phase !== 'idle' || !canAfford) return;

        // Spend coins
        const success = spendCoins(box.coinPrice);
        if (!success) return;

        // Select random result
        const resultCosmeticId = selectFromLootTable(box.lootTable);
        const cosmetic = getCosmeticById(resultCosmeticId);
        const resultRarity = cosmetic?.rarity || box.guaranteedRarity || 'common';

        // Start animation sequence
        setPhase('anticipation');

        await new Promise(r => setTimeout(r, MYSTERY_BOX_ANIMATION.phases[0].duration));
        setPhase('opening');

        await new Promise(r => setTimeout(r, MYSTERY_BOX_ANIMATION.phases[1].duration));
        setResult({ cosmeticId: resultCosmeticId, rarity: resultRarity });
        setPhase('reveal');

        await new Promise(r => setTimeout(r, MYSTERY_BOX_ANIMATION.phases[2].duration));
        setPhase('celebration');

        // Add to inventory
        addToInventory({
            id: crypto.randomUUID(),
            userId: 'current-user',
            cosmeticId: resultCosmeticId,
            acquiredAt: new Date(),
            acquiredVia: 'purchase',
            isEquipped: false,
            isTradeable: true
        });

        onOpen?.(resultCosmeticId);

        await new Promise(r => setTimeout(r, MYSTERY_BOX_ANIMATION.phases[3].duration));
        setPhase('idle');
        setResult(null);
    }, [phase, canAfford, box, spendCoins, getCosmeticById, addToInventory, onOpen]);

    const rarityColor = box.rarity ? RARITY_COLORS[box.rarity] : RARITY_COLORS.rare;
    const resultRarityColor = result?.rarity ? RARITY_COLORS[result.rarity as keyof typeof RARITY_COLORS] : null;

    return (
        <motion.div
            className={`relative flex flex-col items-center ${className}`}
            animate={phase === 'anticipation' ? { x: [-2, 2, -2, 2, 0] } : {}}
            transition={{ duration: 0.1, repeat: phase === 'anticipation' ? Infinity : 0 }}
        >
            {/* Box Container */}
            <motion.div
                className="relative w-40 h-40 cursor-pointer"
                onClick={handleOpen}
                whileHover={phase === 'idle' && canAfford ? { scale: 1.05 } : {}}
                whileTap={phase === 'idle' && canAfford ? { scale: 0.98 } : {}}
            >
                {/* Box Base */}
                <motion.div
                    className="absolute inset-0 rounded-2xl flex items-center justify-center text-6xl"
                    style={{
                        background: `linear-gradient(135deg, ${rarityColor.border}40, ${rarityColor.border}20)`,
                        border: `3px solid ${rarityColor.border}`,
                        boxShadow: phase !== 'idle' ? `0 0 30px ${rarityColor.glow}` : `0 0 15px ${rarityColor.glow}`
                    }}
                    animate={{
                        rotateY: phase === 'opening' ? 180 : 0,
                        scale: phase === 'celebration' ? [1, 1.1, 1] : 1
                    }}
                    transition={{ duration: 0.5 }}
                >
                    {phase === 'idle' && box.icon}
                    {phase === 'anticipation' && '✨'}
                    {phase === 'opening' && '💫'}
                </motion.div>

                {/* Lid (opens during 'opening' phase) */}
                <AnimatePresence>
                    {phase === 'opening' && (
                        <motion.div
                            className="absolute -top-8 left-0 right-0 h-8"
                            initial={{ rotateX: 0, y: 0 }}
                            animate={{ rotateX: -120, y: -20 }}
                            exit={{ opacity: 0 }}
                            style={{
                                background: rarityColor.border,
                                borderRadius: '8px 8px 0 0',
                                transformOrigin: 'bottom'
                            }}
                        />
                    )}
                </AnimatePresence>

                {/* Result Reveal */}
                <AnimatePresence>
                    {(phase === 'reveal' || phase === 'celebration') && result && (
                        <motion.div
                            initial={{ scale: 0, y: 50, opacity: 0 }}
                            animate={{ scale: 1, y: -20, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            <motion.div
                                className="w-24 h-24 rounded-xl flex items-center justify-center text-4xl"
                                style={{
                                    background: resultRarityColor ? `linear-gradient(135deg, ${resultRarityColor.border}60, ${resultRarityColor.border}30)` : undefined,
                                    border: resultRarityColor ? `2px solid ${resultRarityColor.border}` : undefined,
                                    boxShadow: resultRarityColor ? `0 0 40px ${resultRarityColor.glow}` : undefined
                                }}
                                animate={phase === 'celebration' ? { rotate: [0, 5, -5, 0] } : {}}
                                transition={{ duration: 0.5, repeat: Infinity }}
                            >
                                🎁
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Particles during reveal */}
                {(phase === 'reveal' || phase === 'celebration') && (
                    <div className="absolute inset-0 pointer-events-none">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-2 h-2 rounded-full"
                                style={{
                                    background: resultRarityColor?.border || '#fbbf24',
                                    left: '50%',
                                    top: '50%'
                                }}
                                initial={{ x: 0, y: 0, opacity: 1 }}
                                animate={{
                                    x: Math.cos((i / 12) * Math.PI * 2) * 80,
                                    y: Math.sin((i / 12) * Math.PI * 2) * 80,
                                    opacity: 0
                                }}
                                transition={{ duration: 1, repeat: Infinity, delay: i * 0.05 }}
                            />
                        ))}
                    </div>
                )}

                {/* Lock overlay if can't afford */}
                {!canAfford && phase === 'idle' && (
                    <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                        <Lock className="text-muted-foreground" size={32} />
                    </div>
                )}
            </motion.div>

            {/* Box Info */}
            <div className="mt-4 text-center">
                <h3 className="font-bold text-foreground">{box.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{box.description}</p>
                <div className="mt-2 flex items-center justify-center gap-2">
                    <span className="text-lg">🪙</span>
                    <span className={`font-bold ${canAfford ? 'text-foreground' : 'text-destructive'}`}>
                        {box.coinPrice}
                    </span>
                </div>
                {box.guaranteedRarity && (
                    <p className="text-xs mt-1" style={{ color: RARITY_COLORS[box.guaranteedRarity].text }}>
                        Minimum {box.guaranteedRarity} garantili
                    </p>
                )}
            </div>

            {/* Open Button */}
            {phase === 'idle' && (
                <motion.button
                    whileHover={{ scale: canAfford ? 1.05 : 1 }}
                    whileTap={{ scale: canAfford ? 0.95 : 1 }}
                    onClick={handleOpen}
                    disabled={!canAfford}
                    className={`
            mt-4 px-6 py-2 rounded-xl font-bold transition-colors
            ${canAfford
                            ? 'bg-primary text-white hover:bg-primary/90'
                            : 'bg-muted text-muted-foreground cursor-not-allowed'}
          `}
                >
                    Aç
                </motion.button>
            )}

            {/* Opening indicator */}
            {phase !== 'idle' && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 flex items-center gap-2 text-primary"
                >
                    <Sparkles className="animate-spin" size={16} />
                    <span className="font-medium">
                        {phase === 'anticipation' && 'Hazırlanıyor...'}
                        {phase === 'opening' && 'Açılıyor...'}
                        {phase === 'reveal' && 'Tebrikler!'}
                        {phase === 'celebration' && '🎉'}
                    </span>
                </motion.div>
            )}
        </motion.div>
    );
};

export default MysteryBox;

// ─── MYSTERY BOX GRID ───
interface MysteryBoxGridProps {
    onOpen?: (boxId: string, resultCosmeticId: string) => void;
    className?: string;
}

export const MysteryBoxGrid: React.FC<MysteryBoxGridProps> = ({
    onOpen,
    className = ''
}) => {
    const activeBoxes = MYSTERY_BOXES.filter(b => b.isActive);

    return (
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 ${className}`}>
            {activeBoxes.map(box => (
                <MysteryBox
                    key={box.id}
                    box={box}
                    onOpen={(resultId) => onOpen?.(box.id, resultId)}
                />
            ))}
        </div>
    );
};
