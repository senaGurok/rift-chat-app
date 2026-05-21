// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 👤 PROFILE COSMETICS WRAPPER
// Wraps avatar/profile components with cosmetic effects
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion } from 'framer-motion';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';
import FramePreview from './FramePreview';
import BannerPreview from './BannerPreview';
import NameEffectRenderer from './NameEffectRenderer';
import CardEffectRenderer from './CardEffectRenderer';
import { ParticleRendererSafe } from './ParticleRenderer';
import { TierBadgeInline } from './TierBadge';
import type { ProfileFrame, Banner, NameEffect, CardEffect, MembershipTier } from '../../types/cosmetics';

// ─── COSMETIC AVATAR ───
interface CosmeticAvatarProps {
    src: string;
    alt?: string;
    size?: number;
    frame?: ProfileFrame;
    showParticles?: boolean;
    className?: string;
}

export const CosmeticAvatar: React.FC<CosmeticAvatarProps> = ({
    src,
    alt = 'Avatar',
    size = 80,
    frame,
    showParticles = true,
    className = ''
}) => {
    if (!frame) {
        return (
            <img
                src={src}
                alt={alt}
                className={`rounded-full object-cover ${className}`}
                style={{ width: size, height: size }}
            />
        );
    }

    return (
        <div
            className={`relative ${className}`}
            style={{ width: size, height: size }}
        >
            {/* Frame */}
            <FramePreview frame={frame} size={size} avatarUrl={src} />

            {/* Particles */}
            {showParticles && frame.particleType && frame.particleCount && (
                <ParticleRendererSafe
                    type={frame.particleType}
                    count={frame.particleCount}
                    colors={frame.particleConfig?.colors || frame.gradientColors || ['#8b5cf6']}
                    speed={frame.particleConfig?.speed}
                    inward={frame.particleConfig?.inward}
                />
            )}
        </div>
    );
};

// ─── COSMETIC PROFILE CARD ───
interface CosmeticProfileCardProps {
    children: React.ReactNode;
    cardEffect?: CardEffect;
    className?: string;
}

export const CosmeticProfileCard: React.FC<CosmeticProfileCardProps> = ({
    children,
    cardEffect,
    className = ''
}) => {
    if (!cardEffect) {
        return <div className={className}>{children}</div>;
    }

    return (
        <CardEffectRenderer effect={cardEffect} className={className}>
            {children}
        </CardEffectRenderer>
    );
};

// ─── COSMETIC USERNAME ───
interface CosmeticUsernameProps {
    username: string;
    nameEffect?: NameEffect;
    tier?: MembershipTier;
    showTierBadge?: boolean;
    className?: string;
    as?: 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'p';
}

export const CosmeticUsername: React.FC<CosmeticUsernameProps> = ({
    username,
    nameEffect,
    tier,
    showTierBadge = true,
    className = '',
    as = 'span'
}) => {
    return (
        <span className={`inline-flex items-center gap-1.5 ${className}`}>
            {nameEffect ? (
                <NameEffectRenderer
                    effect={nameEffect}
                    text={username}
                    as={as}
                />
            ) : (
                <span className="font-semibold">{username}</span>
            )}

            {showTierBadge && tier && tier !== 'free' && (
                <TierBadgeInline tier={tier} />
            )}
        </span>
    );
};

// ─── COSMETIC PROFILE BANNER ───
interface CosmeticProfileBannerProps {
    banner?: Banner;
    fallbackGradient?: string;
    height?: number;
    className?: string;
}

export const CosmeticProfileBanner: React.FC<CosmeticProfileBannerProps> = ({
    banner,
    fallbackGradient = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    height = 200,
    className = ''
}) => {
    if (!banner) {
        return (
            <div
                className={`w-full ${className}`}
                style={{
                    height,
                    background: fallbackGradient,
                    borderRadius: '12px'
                }}
            />
        );
    }

    return (
        <BannerPreview
            banner={banner}
            height={height}
            showRarityGlow={false}
            className={className}
        />
    );
};

// ─── EQUIPPED COSMETICS HOOK ───
export const useEquippedCosmetics = () => {
    const {
        getEquippedFrame,
        getEquippedBanner,
        getEquippedCardEffect,
        getEquippedNameEffect,
        userTier
    } = useCosmeticsStore();

    return {
        frame: getEquippedFrame(),
        banner: getEquippedBanner(),
        cardEffect: getEquippedCardEffect(),
        nameEffect: getEquippedNameEffect(),
        tier: userTier
    };
};

// ─── FULL PROFILE WITH COSMETICS ───
interface CosmeticProfileProps {
    avatarUrl: string;
    username: string;
    status?: string;
    bio?: string;
    className?: string;
}

export const CosmeticProfile: React.FC<CosmeticProfileProps> = ({
    avatarUrl,
    username,
    status,
    bio,
    className = ''
}) => {
    const { frame, banner, cardEffect, nameEffect, tier } = useEquippedCosmetics();

    return (
        <CosmeticProfileCard cardEffect={cardEffect} className={`rounded-2xl overflow-hidden ${className}`}>
            {/* Banner */}
            <CosmeticProfileBanner banner={banner} height={120} />

            {/* Avatar - Overlaps banner */}
            <div className="px-4 -mt-12 relative z-10">
                <CosmeticAvatar
                    src={avatarUrl}
                    size={96}
                    frame={frame}
                    className="border-4 border-background"
                />
            </div>

            {/* Info */}
            <div className="p-4 pt-2">
                <CosmeticUsername
                    username={username}
                    nameEffect={nameEffect}
                    tier={tier}
                    className="text-lg"
                />

                {status && (
                    <p className="text-sm text-muted-foreground mt-1">{status}</p>
                )}

                {bio && (
                    <p className="text-sm text-foreground mt-3">{bio}</p>
                )}
            </div>
        </CosmeticProfileCard>
    );
};

export default CosmeticProfile;
