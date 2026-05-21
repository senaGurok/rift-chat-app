// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🏅 BADGE COMPONENT
// Renders user badges with animations and tiers
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { motion } from 'framer-motion';
import type { MembershipTier } from '../../types/cosmetics';

export interface Badge {
    id: string;
    name: string;
    description?: string;
    category: 'staff' | 'membership' | 'special' | 'achievement' | 'event';
    icon: string;
    iconUrl?: string;
    color?: string;
    gradientColors?: string[];
    animated?: boolean;
    glow?: boolean;
    tierRequired?: MembershipTier;
}

interface BadgeProps {
    badge: Badge;
    size?: 'sm' | 'md' | 'lg';
    showTooltip?: boolean;
    className?: string;
}

const BADGE_SIZES = {
    sm: { icon: 16, container: 24 },
    md: { icon: 20, container: 32 },
    lg: { icon: 28, container: 44 }
};

const BadgeComponent: React.FC<BadgeProps> = ({
    badge,
    size = 'md',
    showTooltip = true,
    className = ''
}) => {
    const { icon: iconSize, container: containerSize } = BADGE_SIZES[size];

    // Background style
    const getBgStyle = (): React.CSSProperties => {
        if (badge.gradientColors && badge.gradientColors.length > 1) {
            return {
                background: `linear-gradient(135deg, ${badge.gradientColors.join(', ')})`
            };
        }
        if (badge.color) {
            return { background: `${badge.color}20`, borderColor: badge.color };
        }
        return { background: 'hsl(var(--muted))' };
    };

    // Glow effect
    const glowStyle = badge.glow && badge.color ? {
        boxShadow: `0 0 10px ${badge.color}60, 0 0 20px ${badge.color}30`
    } : {};

    return (
        <motion.div
            className={`
        relative inline-flex items-center justify-center rounded-full
        ${badge.animated ? 'badge-animated' : ''}
        ${className}
      `}
            style={{
                width: containerSize,
                height: containerSize,
                ...getBgStyle(),
                ...glowStyle,
                border: badge.color ? `1px solid ${badge.color}40` : '1px solid hsl(var(--border))'
            }}
            whileHover={{ scale: 1.1 }}
            title={showTooltip ? `${badge.name}${badge.description ? `: ${badge.description}` : ''}` : undefined}
        >
            {badge.iconUrl ? (
                <img
                    src={badge.iconUrl}
                    alt={badge.name}
                    style={{ width: iconSize, height: iconSize }}
                    className="object-contain"
                />
            ) : (
                <span style={{ fontSize: iconSize * 0.8 }}>{badge.icon}</span>
            )}
        </motion.div>
    );
};

export default BadgeComponent;

// ─── BADGE ROW ───
interface BadgeRowProps {
    badges: Badge[];
    max?: number;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export const BadgeRow: React.FC<BadgeRowProps> = ({
    badges,
    max = 5,
    size = 'sm',
    className = ''
}) => {
    const displayBadges = badges.slice(0, max);
    const remaining = badges.length - max;

    return (
        <div className={`flex items-center gap-1 ${className}`}>
            {displayBadges.map((badge) => (
                <BadgeComponent key={badge.id} badge={badge} size={size} />
            ))}
            {remaining > 0 && (
                <span className="text-xs text-muted-foreground ml-1">
                    +{remaining}
                </span>
            )}
        </div>
    );
};

// ─── STAFF BADGES ───
export const STAFF_BADGES: Badge[] = [
    { id: 'founder', name: 'Kurucu', category: 'staff', icon: '👑', color: '#fbbf24', animated: true, glow: true },
    { id: 'developer', name: 'Geliştirici', category: 'staff', icon: '⚡', color: '#8b5cf6', animated: true },
    { id: 'moderator', name: 'Moderatör', category: 'staff', icon: '🛡️', color: '#3b82f6' },
    { id: 'support', name: 'Destek', category: 'staff', icon: '💬', color: '#10b981' }
];

// ─── MEMBERSHIP BADGES ───
export const MEMBERSHIP_BADGES: Badge[] = [
    { id: 'rift_plus', name: 'Rift+', category: 'membership', icon: '💎', color: '#3b82f6', tierRequired: 'rift_plus' },
    { id: 'rift_pro', name: 'Rift Pro', category: 'membership', icon: '👑', color: '#8b5cf6', tierRequired: 'rift_pro', animated: true },
    { id: 'rift_ultimate', name: 'Rift Ultimate', category: 'membership', icon: '🔥', color: '#f59e0b', tierRequired: 'rift_ultimate', animated: true, glow: true },
    { id: 'lifetime', name: 'Lifetime', category: 'membership', icon: '⭐', gradientColors: ['#ef4444', '#fbbf24', '#22c55e'], tierRequired: 'rift_ultimate', animated: true, glow: true }
];
