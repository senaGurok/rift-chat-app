// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🖼️ BANNER PREVIEW COMPONENT
// Renders banner cosmetics with gradient, animation, and overlays
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion } from 'framer-motion';
import type { Banner } from '../../types/cosmetics';
import { RARITY_COLORS } from '../../types/cosmetics';

interface BannerPreviewProps {
    banner: Banner;
    width?: number | string;
    height?: number;
    showRarityGlow?: boolean;
    className?: string;
}

const BannerPreview: React.FC<BannerPreviewProps> = ({
    banner,
    width = '100%',
    height = 120,
    showRarityGlow = true,
    className = ''
}) => {
    const rarityColor = RARITY_COLORS[banner.rarity];

    // Build gradient background
    const getBackground = (): string => {
        if (banner.imageUrl) {
            return `url(${banner.imageUrl})`;
        }

        if (banner.gradientColors && banner.gradientColors.length > 0) {
            const type = banner.gradientType || 'linear';
            const angle = banner.gradientAngle || 135;
            const colors = banner.gradientColors.join(', ');

            if (type === 'radial') {
                return `radial-gradient(circle, ${colors})`;
            } else if (type === 'conic') {
                return `conic-gradient(from ${angle}deg, ${colors})`;
            }
            return `linear-gradient(${angle}deg, ${colors})`;
        }

        return 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
    };

    // Get animation class
    const getAnimationClass = (): string => {
        if (banner.bannerType === 'static') return '';

        switch (banner.animationType) {
            case 'wave':
                return 'banner-wave';
            case 'parallax':
                return 'banner-parallax';
            case 'particles':
                return 'banner-particles';
            case 'aurora':
                return 'banner-aurora';
            case 'matrix':
                return 'banner-matrix';
            case 'fire':
                return 'banner-fire';
            case 'galaxy':
                return 'banner-galaxy';
            default:
                return '';
        }
    };

    // Overlay pattern
    const getOverlayPattern = (): React.CSSProperties | undefined => {
        if (!banner.overlayPattern) return undefined;

        switch (banner.overlayPattern) {
            case 'dots':
                return {
                    backgroundImage: `radial-gradient(circle, rgba(255,255,255,${banner.overlayOpacity || 0.1}) 1px, transparent 1px)`,
                    backgroundSize: '10px 10px'
                };
            case 'lines':
                return {
                    backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,${banner.overlayOpacity || 0.05}), rgba(255,255,255,${banner.overlayOpacity || 0.05}) 1px, transparent 1px, transparent 4px)`,
                };
            case 'grid':
                return {
                    backgroundImage: `
            linear-gradient(rgba(255,255,255,${banner.overlayOpacity || 0.05}) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,${banner.overlayOpacity || 0.05}) 1px, transparent 1px)
          `,
                    backgroundSize: '20px 20px'
                };
            case 'noise':
                return {
                    opacity: banner.overlayOpacity || 0.1,
                    filter: 'url(#noise)'
                };
            default:
                return undefined;
        }
    };

    const bannerStyle: React.CSSProperties = {
        width,
        height,
        background: getBackground(),
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '12px',
        ...(showRarityGlow && banner.rarity !== 'common' ? {
            boxShadow: `0 0 20px ${rarityColor.glow}, 0 0 40px ${rarityColor.glow}`
        } : {})
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`${getAnimationClass()} ${className}`}
            style={bannerStyle}
        >
            {/* Overlay Pattern */}
            {banner.overlayPattern && (
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={getOverlayPattern()}
                />
            )}

            {/* Video Banner */}
            {banner.videoUrl && (
                <video
                    src={banner.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                />
            )}

            {/* Rarity Border Glow */}
            {showRarityGlow && banner.rarity !== 'common' && (
                <div
                    className="absolute inset-0 pointer-events-none rounded-[12px]"
                    style={{
                        border: `2px solid ${rarityColor.border}`,
                        boxShadow: `inset 0 0 20px ${rarityColor.glow}`
                    }}
                />
            )}
        </motion.div>
    );
};

export default BannerPreview;

// ─── BANNER PREVIEW CARD ───
interface BannerPreviewCardProps {
    banner: Banner;
    isOwned?: boolean;
    isEquipped?: boolean;
    onClick?: () => void;
    onPreview?: () => void;
    className?: string;
}

export const BannerPreviewCard: React.FC<BannerPreviewCardProps> = ({
    banner,
    isOwned = false,
    isEquipped = false,
    onClick,
    onPreview,
    className = ''
}) => {
    const rarityColor = RARITY_COLORS[banner.rarity];

    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`
        inventory-item p-3 bg-surface/50 border-2 cursor-pointer rounded-xl
        ${isEquipped ? 'equipped' : ''}
        ${className}
      `}
            style={{
                borderColor: rarityColor.border,
                boxShadow: `0 0 10px ${rarityColor.glow}`
            }}
            onClick={onClick}
        >
            {/* Banner Preview */}
            <BannerPreview banner={banner} height={80} showRarityGlow={false} />

            {/* Name & Rarity */}
            <div className="mt-2 text-center">
                <h4 className="font-semibold text-sm text-foreground truncate">
                    {banner.name}
                </h4>
                <p
                    className="text-xs capitalize mt-0.5"
                    style={{ color: rarityColor.text }}
                >
                    {banner.rarity}
                </p>
            </div>

            {/* Status */}
            <div className="mt-2 text-center">
                {isOwned ? (
                    <span className="text-xs text-success font-medium">
                        {isEquipped ? '✓ Kullanılıyor' : 'Sahip'}
                    </span>
                ) : (
                    <span className="text-xs text-muted-foreground">
                        🪙 {banner.coinPrice}
                    </span>
                )}
            </div>
        </motion.div>
    );
};
