// RISK: 🟢 LOW
import React from 'react';
import { Shield, Zap, Star, Code, Diamond, Bug, Heart, Crown, Award } from 'lucide-react';
import { RiftTier, BadgeType } from '../../types';

interface BadgeProps {
  type: BadgeType | RiftTier;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

const Badge: React.FC<BadgeProps> = ({ type, size = 'md', showTooltip = true }) => {
  const sizeClass = size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  
  const badgeConfig: Record<string, { icon: any; color: string; bg?: string; tooltip: string; glow?: boolean }> = {
    // Tiers
    [RiftTier.STANDARD]: { icon: null, color: '', tooltip: 'Standard' },
    [RiftTier.PLUS]: { icon: Star, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', tooltip: 'Rift Plus' },
    [RiftTier.PRO]: { icon: Zap, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20', tooltip: 'Rift Pro' },
    [RiftTier.ULTRA]: { icon: Diamond, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', tooltip: 'Rift Ultra', glow: true },
    
    // Special Badges
    'staff': { icon: Shield, color: 'text-primary', bg: 'bg-primary/10 border-primary/20', tooltip: 'Rift Yetkilisi', glow: true },
    'developer': { icon: Code, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', tooltip: 'Onaylı Geliştirici' },
    'active_developer': { icon: Code, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', tooltip: 'Aktif Geliştirici' },
    'bug_hunter': { icon: Bug, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', tooltip: 'Hata Avcısı' },
    'early_supporter': { icon: Star, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', tooltip: 'Erken Dönem Destekçisi' },
    'premium_early': { icon: Heart, color: 'text-pink-500', bg: 'bg-pink-500/10 border-pink-500/20', tooltip: 'Premium Kurucu' },
    'partner': { icon: Crown, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20', tooltip: 'Rift Partneri', glow: true },
    'hypesquad': { icon: Award, color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/20', tooltip: 'HypeSquad' },
    'rift_og': { icon: Crown, color: 'text-yellow-500', bg: 'bg-yellow-600/10 border-yellow-600/20', tooltip: 'Rift OG (Original Gangster)', glow: true },
    
    // Boosters
    'booster_1': { icon: Zap, color: 'text-pink-300', bg: 'bg-pink-500/5 border-pink-500/10', tooltip: 'Sunucu Takviyesi (1. Ay)' },
    'booster_2': { icon: Zap, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20', tooltip: 'Sunucu Takviyesi (3. Ay)' },
    'booster_3': { icon: Zap, color: 'text-pink-500', bg: 'bg-pink-500/20 border-pink-500/30', tooltip: 'Sunucu Takviyesi (6. Ay+)', glow: true },
  };

  const config = badgeConfig[type];
  if (!config || !config.icon) return null;

  const Icon = config.icon;

  return (
    <div className="group relative cursor-help inline-flex items-center justify-center">
      <div className={`
        ${config.color} ${config.bg || 'bg-white/5 border-white/5'}
        ${config.glow ? 'shadow-[0_0_10px_rgba(var(--tw-shadow-color),0.3)]' : ''}
        p-1 rounded-[6px] border flex items-center justify-center
        hover:scale-110 hover:brightness-110 transition-all duration-200
      `}>
        <Icon className={sizeClass} />
      </div>
      
      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none border border-white/10 z-50 shadow-xl backdrop-blur-md scale-95 group-hover:scale-100 origin-bottom">
          {config.tooltip}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-white/10" />
        </div>
      )}
    </div>
  );
};

export default Badge;