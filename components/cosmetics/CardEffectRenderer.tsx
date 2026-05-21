// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// ✨ CARD EFFECT RENDERER
// Renders card cosmetic effects like holographic, glass, neon
// ═══════════════════════════════════════════════════════════════

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { CardEffect } from '../../types/cosmetics';
import { RARITY_COLORS } from '../../types/cosmetics';

interface CardEffectRendererProps {
    effect: CardEffect;
    children: React.ReactNode;
    className?: string;
    interactive?: boolean;
}

const CardEffectRenderer: React.FC<CardEffectRendererProps> = ({
    effect,
    children,
    className = '',
    interactive = true
}) => {
    const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });

    // Handle mouse move for 3D/holographic effects
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!interactive) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setMousePosition({ x, y });
    };

    const handleMouseLeave = () => {
        setMousePosition({ x: 0.5, y: 0.5 });
    };

    // Build card styles based on effect type
    const cardStyle = useMemo((): React.CSSProperties => {
        const style: React.CSSProperties = {
            position: 'relative',
            overflow: 'hidden'
        };

        // Background
        if (effect.backgroundType === 'solid' && effect.backgroundValue) {
            style.background = effect.backgroundValue;
        } else if (effect.backgroundType === 'gradient' && effect.backgroundValue) {
            style.background = effect.backgroundValue;
        }

        // Backdrop blur (glassmorphism)
        if (effect.backgroundBlur && effect.backgroundBlur > 0) {
            style.backdropFilter = `blur(${effect.backgroundBlur}px)`;
            style.WebkitBackdropFilter = `blur(${effect.backgroundBlur}px)`;
        }

        // Border styles
        if (effect.borderStyle) {
            style.border = effect.borderStyle;
        }

        // Shadow
        switch (effect.shadowType) {
            case 'subtle':
                style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                break;
            case 'medium':
                style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
                break;
            case 'dramatic':
                style.boxShadow = '0 8px 40px rgba(0,0,0,0.25)';
                break;
            case 'neon':
                style.boxShadow = `0 0 20px ${effect.shadowColor || '#8b5cf6'}, 0 0 40px ${effect.shadowColor || '#8b5cf6'}`;
                break;
        }

        return style;
    }, [effect]);

    // Get effect-specific class
    const getEffectClass = (): string => {
        switch (effect.effectType) {
            case 'glass':
                return 'card-effect-glass';
            case 'holographic':
                return 'card-effect-holographic';
            case 'neon':
                return 'card-effect-neon';
            case '3d':
                return 'card-effect-3d';
            case 'aurora':
                return 'card-effect-aurora';
            case 'galaxy':
                return 'card-effect-galaxy';
            case 'fire':
                return 'card-effect-fire';
            case 'void':
                return 'card-effect-void';
            default:
                return '';
        }
    };

    // Calculate 3D transform based on mouse position
    const transform3D = useMemo(() => {
        if (effect.effectType !== '3d' && effect.effectType !== 'holographic') return {};

        const rotateX = (mousePosition.y - 0.5) * -20;
        const rotateY = (mousePosition.x - 0.5) * 20;

        return {
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            transition: 'transform 0.1s ease-out'
        };
    }, [mousePosition, effect.effectType]);

    // Holographic overlay gradient
    const holographicOverlay = useMemo(() => {
        if (!effect.holographicEnabled) return null;

        const colors = effect.holographicColors || ['#ff0080', '#ff8c00', '#40e0d0'];
        const angle = mousePosition.x * 360;

        return (
            <div
                className="absolute inset-0 pointer-events-none opacity-30 mix-blend-overlay"
                style={{
                    background: `linear-gradient(${angle}deg, ${colors.join(', ')})`,
                    transition: 'background 0.1s ease-out'
                }}
            />
        );
    }, [effect.holographicEnabled, effect.holographicColors, mousePosition]);

    // Hover animations
    const hoverAnimation = interactive ? {
        whileHover: {
            scale: effect.hoverScale,
            rotate: effect.hoverRotate,
            y: -effect.hoverLift,
            boxShadow: effect.hoverGlow && effect.shadowColor
                ? `0 0 30px ${effect.shadowColor}, 0 0 60px ${effect.shadowColor}`
                : undefined
        }
    } : {};

    return (
        <motion.div
            className={`${getEffectClass()} rounded-xl ${className}`}
            style={{ ...cardStyle, ...transform3D }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            {...hoverAnimation}
        >
            {holographicOverlay}

            {/* Border glow animation */}
            {effect.borderGlow && (
                <div
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{
                        border: `2px solid ${effect.shadowColor || '#8b5cf6'}`,
                        boxShadow: `inset 0 0 10px ${effect.shadowColor || '#8b5cf6'}`,
                        animation: effect.borderAnimation ? 'border-glow-pulse 2s ease-in-out infinite' : undefined
                    }}
                />
            )}

            {/* Particle overlay */}
            {effect.particleOverlay && (
                <div className="absolute inset-0 pointer-events-none card-particles" />
            )}

            {children}
        </motion.div>
    );
};

export default CardEffectRenderer;

// ─── CARD EFFECT PREVIEW ───
interface CardEffectPreviewCardProps {
    effect: CardEffect;
    isOwned?: boolean;
    isEquipped?: boolean;
    onClick?: () => void;
    className?: string;
}

export const CardEffectPreviewCard: React.FC<CardEffectPreviewCardProps> = ({
    effect,
    isOwned = false,
    isEquipped = false,
    onClick,
    className = ''
}) => {
    const rarityColor = RARITY_COLORS[effect.rarity];

    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`cursor-pointer ${className}`}
            onClick={onClick}
        >
            <CardEffectRenderer effect={effect} interactive={false}>
                <div
                    className="p-4 rounded-xl text-center"
                    style={{
                        border: `2px solid ${rarityColor.border}`,
                        boxShadow: `0 0 10px ${rarityColor.glow}`
                    }}
                >
                    {/* Effect Icon */}
                    <div className="w-12 h-12 mx-auto mb-3 rounded-lg flex items-center justify-center text-2xl"
                        style={{ background: `linear-gradient(135deg, ${rarityColor.border}40, transparent)` }}
                    >
                        ✨
                    </div>

                    {/* Name */}
                    <h4 className="font-semibold text-sm text-foreground truncate">
                        {effect.name}
                    </h4>

                    {/* Type */}
                    <p className="text-xs capitalize mt-1" style={{ color: rarityColor.text }}>
                        {effect.effectType}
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
                </div>
            </CardEffectRenderer>
        </motion.div>
    );
};
