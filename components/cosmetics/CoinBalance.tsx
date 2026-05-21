// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🪙 COIN BALANCE DISPLAY
// Component to show user's Rift Coin balance
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Plus } from 'lucide-react';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';

interface CoinBalanceProps {
    size?: 'sm' | 'md' | 'lg';
    showAddButton?: boolean;
    onAddClick?: () => void;
    className?: string;
}

const sizeConfig = {
    sm: { iconSize: 14, textSize: 'text-xs', padding: 'px-2 py-1' },
    md: { iconSize: 16, textSize: 'text-sm', padding: 'px-3 py-1.5' },
    lg: { iconSize: 20, textSize: 'text-base', padding: 'px-4 py-2' }
};

const CoinBalance: React.FC<CoinBalanceProps> = ({
    size = 'md',
    showAddButton = false,
    onAddClick,
    className = ''
}) => {
    const coins = useCosmeticsStore((state) => state.coins);
    const config = sizeConfig[size];

    return (
        <div className={`inline-flex items-center gap-2 ${className}`}>
            <motion.div
                className={`coin-display ${config.padding} ${config.textSize}`}
                whileHover={{ scale: 1.02 }}
            >
                <Coins size={config.iconSize} className="text-amber-400" />
                <AnimatePresence mode="wait">
                    <motion.span
                        key={coins}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="font-semibold"
                    >
                        {coins.toLocaleString('tr-TR')}
                    </motion.span>
                </AnimatePresence>
            </motion.div>

            {showAddButton && (
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onAddClick}
                    className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 
                     flex items-center justify-center text-primary hover:bg-primary/30 
                     transition-colors"
                >
                    <Plus size={14} />
                </motion.button>
            )}
        </div>
    );
};

export default CoinBalance;

// ─── COIN CHANGE ANIMATION ───
interface CoinChangeProps {
    amount: number;
    type: 'earn' | 'spend';
    onComplete?: () => void;
}

export const CoinChangeAnimation: React.FC<CoinChangeProps> = ({
    amount,
    type,
    onComplete
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: type === 'earn' ? 10 : -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: type === 'earn' ? -20 : 20 }}
            onAnimationComplete={onComplete}
            className={`
        fixed z-50 font-bold text-lg flex items-center gap-1
        ${type === 'earn' ? 'text-success' : 'text-error'}
      `}
        >
            {type === 'earn' ? '+' : '-'}
            <Coins size={16} className="text-amber-400" />
            {amount}
        </motion.div>
    );
};

// ─── INLINE COIN DISPLAY (for prices) ───
interface CoinPriceProps {
    amount: number;
    originalAmount?: number; // For showing discounts
    size?: 'sm' | 'md';
    className?: string;
}

export const CoinPrice: React.FC<CoinPriceProps> = ({
    amount,
    originalAmount,
    size = 'md',
    className = ''
}) => {
    const hasDiscount = originalAmount && originalAmount > amount;

    return (
        <span className={`inline-flex items-center gap-1 ${className}`}>
            <Coins size={size === 'sm' ? 12 : 14} className="text-amber-400" />
            {hasDiscount && (
                <span className="line-through text-muted-foreground text-xs">
                    {originalAmount}
                </span>
            )}
            <span className={`font-semibold ${hasDiscount ? 'text-success' : 'text-foreground'} 
                        ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
                {amount}
            </span>
        </span>
    );
};
