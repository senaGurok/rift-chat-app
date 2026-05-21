// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🖼️ PROFILE FRAME PREVIEW
// Component to preview and render profile frames on avatars
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion } from 'framer-motion';
import type { ProfileFrame } from '../../types/cosmetics';
import { RARITY_COLORS } from '../../types/cosmetics';

interface FramePreviewProps {
    frame: ProfileFrame;
    size?: number;
    avatarUrl?: string;
    showRarityGlow?: boolean;
    className?: string;
}

const FramePreview: React.FC<FramePreviewProps> = ({
    frame,
    size = 80,
    avatarUrl = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rift',
    showRarityGlow = true,
    className = ''
}) => {
    const rarityColor = RARITY_COLORS[frame.rarity];

    // Get animation class based on frame type
    const getAnimationClass = (): string => {
        if (frame.frameType === 'static') return '';

        switch (frame.animationType) {
            case 'glow':
                if (frame.glowColor?.includes('82f6')) return 'frame-glow-blue';
                if (frame.glowColor?.includes('4899')) return 'frame-glow-pink';
                if (frame.glowColor?.includes('5cf6')) return 'frame-glow-purple';
                if (frame.glowColor?.includes('bf24')) return 'frame-glow-gold';
                return 'frame-glow-purple';
            case 'pulse':
                return 'frame-pulse';
            case 'rotate':
                return 'frame-rotate-gradient';
            case 'rainbow':
            case 'holographic':
                return 'frame-holographic';
            case 'particle':
                if (frame.particleType === 'fire') return 'frame-fire';
                if (frame.particleType === 'lightning') return 'frame-electric';
                return 'frame-breathing';
            default:
                return 'frame-breathing';
        }
    };

    const frameStyle: React.CSSProperties = {
        width: size,
        height: size,
        position: 'relative',
        ...frame.cssProperties
    };

    // Add glow based on rarity
    if (showRarityGlow && frame.rarity !== 'common') {
        frameStyle.boxShadow = `0 0 ${size / 4}px ${rarityColor.glow}`;
    }

    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`frame-animated ${getAnimationClass()} ${className}`}
            style={frameStyle}
        >
            {/* Avatar Image */}
            <img
                src={avatarUrl}
                alt="Avatar Preview"
                className="w-full h-full object-cover"
                style={{
                    borderRadius: `${frame.borderRadius}%`,
                    transform: frame.cssProperties?.transform as string
                }}
            />

            {/* Particle overlay would go here for particle frames */}
            {frame.frameType === 'particle' && frame.particleCount && (
                <div className="absolute inset-0 pointer-events-none">
                    {/* Particle animation would be handled by a separate component */}
                </div>
            )}
        </motion.div>
    );
};

export default FramePreview;

// ─── FRAME PREVIEW CARD (for store/inventory) ───
interface FramePreviewCardProps {
    frame: ProfileFrame;
    isOwned?: boolean;
    isEquipped?: boolean;
    onClick?: () => void;
    onPreview?: () => void;
    className?: string;
}

export const FramePreviewCard: React.FC<FramePreviewCardProps> = ({
    frame,
    isOwned = false,
    isEquipped = false,
    onClick,
    onPreview,
    className = ''
}) => {
    const rarityColor = RARITY_COLORS[frame.rarity];

    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`
        inventory-item p-4 bg-surface/50 border-2 cursor-pointer
        ${isEquipped ? 'equipped' : ''}
        ${className}
      `}
            style={{
                borderColor: rarityColor.border,
                boxShadow: `0 0 10px ${rarityColor.glow}`
            }}
            onClick={onClick}
        >
            {/* Frame Preview */}
            <div className="flex justify-center mb-3">
                <FramePreview frame={frame} size={64} showRarityGlow={false} />
            </div>

            {/* Name & Rarity */}
            <div className="text-center">
                <h4 className="font-semibold text-sm text-foreground truncate">
                    {frame.name}
                </h4>
                <p
                    className="text-xs capitalize mt-1"
                    style={{ color: rarityColor.text }}
                >
                    {frame.rarity}
                </p>
            </div>

            {/* Price or Owned status */}
            <div className="mt-2 text-center">
                {isOwned ? (
                    <span className="text-xs text-success font-medium">
                        {isEquipped ? '✓ Kullanılıyor' : 'Sahip'}
                    </span>
                ) : (
                    <span className="text-xs text-muted-foreground">
                        🪙 {frame.coinPrice}
                    </span>
                )}
            </div>

            {/* Quick Preview Button */}
            {onPreview && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onPreview();
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-surface/80 
                     flex items-center justify-center text-xs opacity-0 
                     group-hover:opacity-100 transition-opacity"
                >
                    👁
                </button>
            )}
        </motion.div>
    );
};
