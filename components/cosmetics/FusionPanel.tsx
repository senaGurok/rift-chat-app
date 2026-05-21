// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🔮 FUSION PANEL COMPONENT
// Cosmetic crafting/fusion interface
// ═══════════════════════════════════════════════════════════════

import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Plus, X, Check, AlertTriangle, Loader } from 'lucide-react';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';
import { FUSION_RECIPES, FUSION_CATALYSTS, type FusionRecipe, type FusionCatalyst } from '../../data/cosmetics/fusion';
import { RARITY_COLORS } from '../../types/cosmetics';

interface FusionPanelProps {
    onFusionComplete?: (success: boolean, resultId?: string) => void;
    className?: string;
}

type FusionPhase = 'idle' | 'gathering' | 'fusing' | 'result';

const FusionPanel: React.FC<FusionPanelProps> = ({
    onFusionComplete,
    className = ''
}) => {
    const { inventory, coins, spendCoins, getCosmeticById, addToInventory, removeFromInventory } = useCosmeticsStore();

    const [selectedRecipe, setSelectedRecipe] = useState<FusionRecipe | null>(null);
    const [selectedCatalyst, setSelectedCatalyst] = useState<FusionCatalyst | null>(null);
    const [inputItems, setInputItems] = useState<string[]>([]);
    const [phase, setPhase] = useState<FusionPhase>('idle');
    const [result, setResult] = useState<{ success: boolean; cosmeticId?: string } | null>(null);

    // Filter available recipes
    const availableRecipes = useMemo(() =>
        FUSION_RECIPES.filter(r => r.isActive),
        []
    );

    // Get owned items that can be used
    const ownedItems = useMemo(() =>
        inventory.filter(i => !i.isEquipped),
        [inventory]
    );

    // Calculate success rate with catalyst
    const effectiveSuccessRate = useMemo(() => {
        if (!selectedRecipe) return 0;
        const bonus = selectedCatalyst?.successBonus || 0;
        return Math.min(100, selectedRecipe.successRate + bonus);
    }, [selectedRecipe, selectedCatalyst]);

    // Check if can fuse
    const canFuse = useMemo(() => {
        if (!selectedRecipe) return false;
        if (phase !== 'idle') return false;

        // Check coins
        const totalCost = selectedRecipe.requiredCoins + (selectedCatalyst?.coinPrice || 0);
        if (coins < totalCost) return false;

        // Check items (simplified - should match required cosmetics)
        if (inputItems.length === 0) return false;

        return true;
    }, [selectedRecipe, selectedCatalyst, coins, inputItems, phase]);

    const handleFuse = useCallback(async () => {
        if (!canFuse || !selectedRecipe) return;

        const totalCost = selectedRecipe.requiredCoins + (selectedCatalyst?.coinPrice || 0);
        if (!spendCoins(totalCost)) return;

        // Start fusion
        setPhase('gathering');
        await new Promise(r => setTimeout(r, 1000));

        setPhase('fusing');
        await new Promise(r => setTimeout(r, 2000));

        // Calculate success
        const roll = Math.random() * 100;
        const success = roll <= effectiveSuccessRate;

        if (success) {
            // Remove input items
            inputItems.forEach(itemId => removeFromInventory(itemId));

            // Add result
            addToInventory({
                id: crypto.randomUUID(),
                userId: 'current-user',
                cosmeticId: selectedRecipe.resultCosmeticId,
                acquiredAt: new Date(),
                acquiredVia: 'achievement', // Crafted
                isEquipped: false,
                isTradeable: true
            });

            setResult({ success: true, cosmeticId: selectedRecipe.resultCosmeticId });
        } else {
            // Handle failure
            if (selectedRecipe.failResult === 'refund_partial') {
                // Return some coins
                // addCoins(Math.floor(totalCost * 0.5));
            }
            setResult({ success: false });
        }

        setPhase('result');
        onFusionComplete?.(success, success ? selectedRecipe.resultCosmeticId : undefined);

        // Reset after delay
        await new Promise(r => setTimeout(r, 3000));
        setPhase('idle');
        setResult(null);
        setInputItems([]);
    }, [canFuse, selectedRecipe, selectedCatalyst, spendCoins, effectiveSuccessRate, inputItems, removeFromInventory, addToInventory, onFusionComplete]);

    const addInputItem = (itemId: string) => {
        if (inputItems.length < 4 && !inputItems.includes(itemId)) {
            setInputItems([...inputItems, itemId]);
        }
    };

    const removeInputItem = (itemId: string) => {
        setInputItems(inputItems.filter(id => id !== itemId));
    };

    return (
        <div className={`bg-surface/50 rounded-2xl p-6 ${className}`}>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-xl">
                    <Sparkles className="text-primary" size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-foreground">Kozmetik Birleştirme</h2>
                    <p className="text-sm text-muted-foreground">Kozmetiklerini birleştirerek yeni öğeler yarat</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Recipe Selection */}
                <div>
                    <h3 className="font-semibold text-foreground mb-3">Tarifler</h3>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                        {availableRecipes.map(recipe => {
                            const resultCosmetic = getCosmeticById(recipe.resultCosmeticId);
                            const rarityColor = resultCosmetic?.rarity ? RARITY_COLORS[resultCosmetic.rarity] : RARITY_COLORS.rare;

                            return (
                                <motion.div
                                    key={recipe.id}
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => setSelectedRecipe(recipe)}
                                    className={`
                    p-3 rounded-xl border-2 cursor-pointer transition-all
                    ${selectedRecipe?.id === recipe.id
                                            ? 'border-primary bg-primary/10'
                                            : 'border-border hover:border-primary/50'}
                  `}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                                            style={{ background: `${rarityColor.border}20`, border: `1px solid ${rarityColor.border}` }}
                                        >
                                            ✨
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-foreground">{recipe.name}</p>
                                            <p className="text-xs text-muted-foreground">{recipe.description}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium" style={{ color: rarityColor.text }}>
                                                %{recipe.successRate}
                                            </p>
                                            <p className="text-xs text-amber-400">🪙 {recipe.requiredCoins}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Fusion Area */}
                <div>
                    {/* Input Slots */}
                    <h3 className="font-semibold text-foreground mb-3">Malzemeler</h3>
                    <div className="grid grid-cols-4 gap-2 mb-4">
                        {Array.from({ length: 4 }).map((_, i) => {
                            const itemId = inputItems[i];
                            const item = itemId ? inventory.find(inv => inv.id === itemId) : null;
                            const cosmetic = item ? getCosmeticById(item.cosmeticId) : null;

                            return (
                                <motion.div
                                    key={i}
                                    whileHover={{ scale: 1.05 }}
                                    className={`
                    relative aspect-square rounded-xl border-2 border-dashed flex items-center justify-center
                    ${itemId ? 'border-primary bg-primary/10' : 'border-border bg-muted/20'}
                  `}
                                >
                                    {itemId && cosmetic ? (
                                        <>
                                            <span className="text-2xl">✨</span>
                                            <button
                                                onClick={() => removeInputItem(itemId)}
                                                className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center"
                                            >
                                                <X size={12} />
                                            </button>
                                        </>
                                    ) : (
                                        <Plus className="text-muted-foreground" size={20} />
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Catalyst */}
                    <h3 className="font-semibold text-foreground mb-3">Katalist (Opsiyonel)</h3>
                    <div className="flex gap-2 mb-4">
                        {FUSION_CATALYSTS.map(catalyst => (
                            <motion.button
                                key={catalyst.id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedCatalyst(
                                    selectedCatalyst?.id === catalyst.id ? null : catalyst
                                )}
                                className={`
                  flex-1 p-2 rounded-xl border-2 text-center transition-all
                  ${selectedCatalyst?.id === catalyst.id
                                        ? 'border-primary bg-primary/10'
                                        : 'border-border hover:border-primary/50'}
                `}
                            >
                                <span className="text-xl">{catalyst.icon}</span>
                                <p className="text-xs font-medium text-foreground mt-1">{catalyst.name}</p>
                                <p className="text-xs text-success">+{catalyst.successBonus}%</p>
                                <p className="text-xs text-amber-400">🪙 {catalyst.coinPrice}</p>
                            </motion.button>
                        ))}
                    </div>

                    {/* Success Rate */}
                    {selectedRecipe && (
                        <div className="mb-4 p-3 bg-muted/30 rounded-xl">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Başarı Şansı</span>
                                <span className={`font-bold ${effectiveSuccessRate >= 80 ? 'text-success' : effectiveSuccessRate >= 50 ? 'text-amber-400' : 'text-destructive'}`}>
                                    %{effectiveSuccessRate}
                                </span>
                            </div>
                            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-destructive via-amber-400 to-success"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${effectiveSuccessRate}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Fuse Button */}
                    <motion.button
                        whileHover={canFuse ? { scale: 1.02 } : {}}
                        whileTap={canFuse ? { scale: 0.98 } : {}}
                        onClick={handleFuse}
                        disabled={!canFuse}
                        className={`
              w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors
              ${canFuse
                                ? 'bg-gradient-to-r from-primary to-purple-500 text-white hover:opacity-90'
                                : 'bg-muted text-muted-foreground cursor-not-allowed'}
            `}
                    >
                        {phase === 'idle' && (
                            <>
                                <Sparkles size={20} />
                                Birleştir
                            </>
                        )}
                        {phase === 'gathering' && (
                            <>
                                <Loader className="animate-spin" size={20} />
                                Malzemeler toplanıyor...
                            </>
                        )}
                        {phase === 'fusing' && (
                            <>
                                <Sparkles className="animate-pulse" size={20} />
                                Birleştiriliyor...
                            </>
                        )}
                        {phase === 'result' && result?.success && (
                            <>
                                <Check size={20} />
                                Başarılı!
                            </>
                        )}
                        {phase === 'result' && !result?.success && (
                            <>
                                <AlertTriangle size={20} />
                                Başarısız
                            </>
                        )}
                    </motion.button>
                </div>
            </div>

            {/* Available Items (for selection) */}
            <div className="mt-6">
                <h3 className="font-semibold text-foreground mb-3">Envanterdeki Öğeler</h3>
                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-[150px] overflow-y-auto">
                    {ownedItems.map(item => {
                        const cosmetic = getCosmeticById(item.cosmeticId);
                        const isSelected = inputItems.includes(item.id);
                        const rarityColor = cosmetic?.rarity ? RARITY_COLORS[cosmetic.rarity] : RARITY_COLORS.common;

                        return (
                            <motion.div
                                key={item.id}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => isSelected ? removeInputItem(item.id) : addInputItem(item.id)}
                                className={`
                  aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-all
                  ${isSelected ? 'ring-2 ring-primary' : ''}
                `}
                                style={{
                                    background: `${rarityColor.border}20`,
                                    border: `1px solid ${rarityColor.border}`
                                }}
                            >
                                <span className="text-lg">✨</span>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default FusionPanel;
