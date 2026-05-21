// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🏆 TIER BADGE COMPONENT
// Visual indicator for membership tiers with animations
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion } from 'framer-motion';
import type { MembershipTier } from '../../types/cosmetics';
import { MEMBERSHIP_TIERS } from '../../types/cosmetics';

interface TierBadgeProps {
    tier: MembershipTier;
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
    showIcon?: boolean;
    className?: string;
}

const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5'
};

const TierBadge: React.FC<TierBadgeProps> = ({
    tier,
    size = 'md',
    showLabel = true,
    showIcon = true,
    className = ''
}) => {
    const tierConfig = MEMBERSHIP_TIERS.find(t => t.id === tier);
    if (!tierConfig) return null;

    const tierClasses: Record<MembershipTier, string> = {
        free: 'tier-badge-free',
        rift_plus: 'tier-badge-rift-plus',
        rift_pro: 'tier-badge-rift-pro',
        rift_ultimate: 'tier-badge-rift-ultimate'
    };

    return (
        <motion.span
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`
        tier-badge ${tierClasses[tier]} ${sizeClasses[size]}
        inline-flex items-center gap-1.5 rounded-full font-semibold text-white
        ${className}
      `}
        >
            {showIcon && <span className="text-lg leading-none">{tierConfig.icon}</span>}
            {showLabel && <span>{tierConfig.name}</span>}
        </motion.span>
    );
};

export default TierBadge;

// ─── TIER BADGE INLINE (for chat messages, etc.) ───
interface TierBadgeInlineProps {
    tier: MembershipTier;
    className?: string;
}

export const TierBadgeInline: React.FC<TierBadgeInlineProps> = ({ tier, className = '' }) => {
    const tierConfig = MEMBERSHIP_TIERS.find(t => t.id === tier);
    if (!tierConfig || tier === 'free') return null;

    return (
        <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-xs ${className}`}
            style={{ background: tierConfig.color.gradient }}
            title={tierConfig.name}
        >
            {tierConfig.icon}
        </span>
    );
};

// ─── TIER INDICATOR DOT (minimal) ───
interface TierDotProps {
    tier: MembershipTier;
    size?: number;
    className?: string;
}

export const TierDot: React.FC<TierDotProps> = ({ tier, size = 8, className = '' }) => {
    const tierConfig = MEMBERSHIP_TIERS.find(t => t.id === tier);
    if (!tierConfig || tier === 'free') return null;

    return (
        <span
            className={`inline-block rounded-full ${className}`}
            style={{
                width: size,
                height: size,
                background: tierConfig.color.gradient,
                boxShadow: tierConfig.badge.glow ? `0 0 ${size}px ${tierConfig.color.primary}` : undefined
            }}
        />
    );
};
