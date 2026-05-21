// RISK: 🟢 LOW
import React, { useState, useEffect, useMemo } from 'react';
import { UserStatus, RiftTier } from '../../types';
import { Smartphone } from 'lucide-react';
import { CosmeticRenderer } from './CosmeticEffects';

interface AvatarProps {
  src?: string;
  username?: string;
  status?: UserStatus;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  tier?: RiftTier;
  decoration?: string;
  isMobile?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  typing?: boolean;
}

const SIZE_MAP = {
  xs: 'w-5 h-5 text-[9px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-20 h-20 text-xl',
  '2xl': 'w-24 h-24 text-2xl',
  '3xl': 'w-32 h-32 text-3xl',
};

const SIZE_PX = {
  xs: 20,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 80,
  '2xl': 96,
  '3xl': 128,
};

const STATUS_COLOR = {
  [UserStatus.ONLINE]: 'bg-success',
  [UserStatus.IDLE]: 'bg-warning',
  [UserStatus.DND]: 'bg-danger',
  [UserStatus.INVISIBLE]: 'bg-foreground-faint',
  [UserStatus.OFFLINE]: 'bg-foreground-faint',
};

/**
 * Premium color generator - creates aesthetic, balanced colors from username
 * Random but deterministic - same username always gets same color
 */
const generateAvatarColor = (username: string) => {
  // Generate deterministic seed from username
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
    hash = hash & hash;
  }

  // Generate a pleasant hue (0-360)
  const hue = Math.abs(hash) % 360;

  // Keep saturation moderate (25-45%) for professional look
  const saturation = 25 + (Math.abs(hash >> 8) % 20);

  // Keep lightness in dark-medium range (25-40%) for elegance
  const lightness = 25 + (Math.abs(hash >> 16) % 15);

  // Create a subtle gradient with slightly different secondary color
  const secondaryHue = (hue + 15) % 360;
  const secondaryLightness = lightness + 8;

  return {
    primary: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
    secondary: `hsl(${secondaryHue}, ${saturation - 5}%, ${secondaryLightness}%)`,
  };
};

const Avatar: React.FC<AvatarProps> = ({
  src,
  username = 'User',
  status,
  size = 'md',
  tier,
  decoration,
  isMobile,
  className = '',
  onClick,
  typing
}) => {
  const [imgError, setImgError] = useState(false);
  const [decorationError, setDecorationError] = useState(false);
  const sizeClass = SIZE_MAP[size];
  const sizePx = SIZE_PX[size];
  const isLarge = ['xl', '2xl', '3xl'].includes(size);

  // Check if URL is a DiceBear placeholder - use premium fallback instead
  const isDiceBear = src?.includes('dicebear.com') || src?.includes('avataaars');
  const effectiveSrc = isDiceBear ? undefined : src;

  // Use fallback avatar (no image source or DiceBear)
  const useFallback = !effectiveSrc || imgError;

  // Reset error state when src changes
  useEffect(() => {
    setImgError(false);
    setDecorationError(false);
  }, [src, decoration]);

  const statusSize = isLarge ? 'w-6 h-6 border-4' : size === 'xs' ? 'w-2 h-2 border-1' : 'w-3.5 h-3.5 border-[2.5px]';
  const statusOffset = isLarge ? 'bottom-1 right-1' : 'bottom-[-2px] right-[-2px]';

  // Determine Decoration Source - only show decorations for real images
  let decUrl = null;
  let isFx = false;

  // Don't show decorations for fallback avatars
  if (decoration && !useFallback) {
    if (decoration.startsWith('fx:')) {
      isFx = true;
    } else if (decoration.startsWith('http')) {
      decUrl = decoration;
    }
  }

  // Memoize color
  const colors = useMemo(() => generateAvatarColor(username), [username]);

  // Get first initial
  const initial = username.charAt(0).toUpperCase();

  // Calculate font size based on avatar size
  const fontSize = Math.round(sizePx * 0.45);

  // Premium Fallback Avatar - Aesthetic, subtle, professional
  const FallbackAvatar = (
    <div
      className="relative w-full h-full rounded-full flex items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
      }}
    >
      {/* Subtle noise texture for depth */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Subtle inner highlight */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.08) 0%, transparent 55%)',
        }}
      />

      {/* Initial letter - clean styling */}
      <span
        className="relative text-white/95 font-medium select-none z-10"
        style={{
          fontSize,
          fontFamily: "'Inter', -apple-system, sans-serif",
          fontWeight: 500,
          textShadow: '0 1px 3px rgba(0,0,0,0.15)',
        }}
      >
        {initial}
      </span>
    </div>
  );

  // Base Avatar Element (with image or fallback)
  const AvatarImage = (
    <div className={`
      relative w-full h-full rounded-full flex items-center justify-center overflow-hidden
      ${effectiveSrc && !imgError ? 'bg-surface-elevated' : ''}
      ${tier === RiftTier.ULTRA && !decoration && effectiveSrc && !imgError ? 'ring-2 ring-primary ring-offset-2 ring-offset-background shadow-glow' : ''}
      ${typing && effectiveSrc && !imgError ? 'animate-bounce' : ''}
    `}>
      {effectiveSrc && !imgError ? (
        <img
          src={effectiveSrc}
          alt={username}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        FallbackAvatar
      )}
    </div>
  );

  return (
    <div
      onClick={onClick}
      className={`relative inline-block shrink-0 ${sizeClass} ${className} ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Container: For real images with FX decoration, wrap with renderer */}
      {isFx && !useFallback ? (
        <CosmeticRenderer id={decoration!} type="avatar_decoration" className="w-full h-full rounded-full">
          {AvatarImage}
        </CosmeticRenderer>
      ) : (
        AvatarImage
      )}

      {/* Legacy Image Decoration (Overlay) - with fallback for 404s */}
      {decUrl && !decorationError && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] pointer-events-none z-10">
          <img
            src={decUrl}
            alt=""
            className="w-full h-full object-contain"
            onError={() => setDecorationError(true)}
          />
        </div>
      )}

      {/* Status Indicator */}
      {status && (
        <div className={`absolute ${statusOffset} z-20`}>
          {isMobile ? (
            <div className={`bg-background rounded px-0.5 border-[2.5px] border-background ${status === UserStatus.ONLINE ? 'text-success' : 'text-foreground-muted'}`}>
              <Smartphone size={isLarge ? 20 : 12} fill="currentColor" />
            </div>
          ) : (
            <div className={`
              ${statusSize} rounded-full border-background
              ${STATUS_COLOR[status]}
              ${status === UserStatus.IDLE ? 'after:content-[""] after:block after:w-2 after:h-2 after:bg-background after:rounded-full after:absolute after:top-0 after:left-0' : ''} 
            `}>
              {status === UserStatus.DND && (
                <div className="w-full h-0.5 bg-background absolute top-1/2 -translate-y-1/2 rounded-full" />
              )}
              {status === UserStatus.IDLE && (
                <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-background rounded-full m-[1px]" />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Avatar;