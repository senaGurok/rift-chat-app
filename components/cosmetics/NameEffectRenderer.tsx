// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 📛 NAME EFFECT RENDERER
// Renders name effects with gradients, animations, and glows
// ═══════════════════════════════════════════════════════════════

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { NameEffect } from '../../types/cosmetics';

interface NameEffectRendererProps {
    effect: NameEffect;
    text: string;
    className?: string;
    as?: 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'p';
}

const NameEffectRenderer: React.FC<NameEffectRendererProps> = ({
    effect,
    text,
    className = '',
    as: Component = 'span'
}) => {
    // Build text gradient/color style
    const textStyle = useMemo((): React.CSSProperties => {
        const style: React.CSSProperties = {};

        // Color handling
        if (effect.colorType === 'solid' && effect.colors.length > 0) {
            style.color = effect.colors[0];
        } else if (effect.colorType === 'gradient' || effect.colorType === 'rainbow') {
            const angle = effect.gradientAngle || 90;
            const colors = effect.colors.join(', ');
            style.background = `linear-gradient(${angle}deg, ${colors})`;
            style.WebkitBackgroundClip = 'text';
            style.WebkitTextFillColor = 'transparent';
            style.backgroundClip = 'text';
        } else if (effect.colorType === 'animated') {
            style.background = `linear-gradient(90deg, ${effect.colors.join(', ')}, ${effect.colors[0]})`;
            style.backgroundSize = '200% auto';
            style.WebkitBackgroundClip = 'text';
            style.WebkitTextFillColor = 'transparent';
            style.backgroundClip = 'text';
        }

        // Text shadow/glow
        if (effect.textShadow) {
            style.textShadow = effect.textShadow;
        } else if (effect.textGlow && effect.textGlowColor) {
            style.textShadow = `0 0 10px ${effect.textGlowColor}, 0 0 20px ${effect.textGlowColor}, 0 0 30px ${effect.textGlowColor}`;
        }

        // Font customization
        if (effect.fontFamily) {
            style.fontFamily = effect.fontFamily;
        }
        if (effect.fontWeight) {
            style.fontWeight = effect.fontWeight;
        }
        if (effect.letterSpacing) {
            style.letterSpacing = `${effect.letterSpacing}em`;
        }

        return style;
    }, [effect]);

    // Get animation class
    const getAnimationClass = (): string => {
        switch (effect.animationType) {
            case 'wave':
                return 'name-effect-wave';
            case 'bounce':
                return 'name-effect-bounce';
            case 'glow':
                return 'name-effect-glow-pulse';
            case 'typewriter':
                return 'name-effect-typewriter';
            case 'glitch':
                return 'name-effect-glitch';
            default:
                return '';
        }
    };

    // For rainbow animated, add CSS animation
    const animatedStyle = useMemo((): React.CSSProperties => {
        if (effect.colorType === 'animated') {
            return {
                animation: 'rainbow-flow 3s linear infinite'
            };
        }
        return {};
    }, [effect.colorType]);

    // Special rendering for wave animation (letter by letter)
    if (effect.animationType === 'wave') {
        return (
            <Component className={`inline-flex ${className}`} style={textStyle}>
                {text.split('').map((char, index) => (
                    <motion.span
                        key={index}
                        animate={{ y: [0, -3, 0] }}
                        transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: index * 0.05,
                            ease: 'easeInOut'
                        }}
                        style={char === ' ' ? { width: '0.25em' } : {}}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                ))}
            </Component>
        );
    }

    // Glitch effect rendering
    if (effect.animationType === 'glitch') {
        return (
            <Component
                className={`relative inline-block ${className}`}
                style={textStyle}
                data-text={text}
            >
                <span className="name-effect-glitch" data-text={text}>
                    {text}
                </span>
            </Component>
        );
    }

    return (
        <Component
            className={`${getAnimationClass()} ${className}`}
            style={{ ...textStyle, ...animatedStyle }}
        >
            {text}
        </Component>
    );
};

export default NameEffectRenderer;

// ─── NAME EFFECT PREVIEW CARD ───
interface NameEffectPreviewCardProps {
    effect: NameEffect;
    previewText?: string;
    isOwned?: boolean;
    isEquipped?: boolean;
    onClick?: () => void;
    className?: string;
}

export const NameEffectPreviewCard: React.FC<NameEffectPreviewCardProps> = ({
    effect,
    previewText = 'Rift',
    isOwned = false,
    isEquipped = false,
    onClick,
    className = ''
}) => {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`
        p-4 bg-surface/50 border-2 cursor-pointer rounded-xl text-center
        ${isEquipped ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
        ${className}
      `}
            style={{
                borderColor: `hsl(var(--border))`
            }}
            onClick={onClick}
        >
            {/* Preview */}
            <div className="h-12 flex items-center justify-center mb-3">
                <NameEffectRenderer
                    effect={effect}
                    text={previewText}
                    className="text-xl font-bold"
                />
            </div>

            {/* Name */}
            <h4 className="font-semibold text-sm text-foreground truncate">
                {effect.name}
            </h4>

            {/* Type */}
            <p className="text-xs text-muted-foreground mt-1 capitalize">
                {effect.animationType !== 'none' ? effect.animationType : 'Statik'}
            </p>

            {/* Status */}
            <div className="mt-2">
                {isOwned ? (
                    <span className="text-xs text-success font-medium">
                        {isEquipped ? '✓ Kullanılıyor' : 'Sahip'}
                    </span>
                ) : (
                    <span className="text-xs text-muted-foreground">
                        🪙 {effect.coinPrice}
                    </span>
                )}
            </div>
        </motion.div>
    );
};
