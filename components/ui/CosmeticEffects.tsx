// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';

// --- TYPE DEFINITIONS ---
export type EffectType = 'avatar_decoration' | 'profile_effect' | 'banner';

interface CosmeticProps {
  id: string; // e.g., 'fx:neon_storm', 'fx:fire_ring'
  children?: React.ReactNode;
  className?: string;
  intensity?: number;
}

// --- RENDERER ENGINE ---

export const CosmeticRenderer: React.FC<CosmeticProps & { type: EffectType }> = ({ id, children, className = '', type }) => {
  if (!id || !id.startsWith('fx:')) return <>{children}</>;

  const effectId = id.replace('fx:', '');

  switch (type) {
    case 'avatar_decoration':
      return <AvatarDecoration effect={effectId} className={className}>{children}</AvatarDecoration>;
    case 'profile_effect':
      return <ProfileEffect effect={effectId} className={className}>{children}</ProfileEffect>;
    case 'banner':
      return <BannerEffect effect={effectId} className={className}>{children}</BannerEffect>;
    default:
      return <>{children}</>;
  }
};

// --- 1. AVATAR DECORATIONS ---

const AvatarDecoration: React.FC<{ effect: string; className?: string; children?: React.ReactNode }> = ({ effect, className, children }) => {
  const baseClass = `relative ${className} flex items-center justify-center`;

  // Effect: Neon Ring (Rotating RGB)
  if (effect === 'ring_neon') {
    return (
      <div className={baseClass}>
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-[15%] rounded-full bg-gradient-to-r from-pink-500 via-cyan-500 to-purple-500 blur-sm opacity-75" 
        />
        <div className="absolute -inset-[8%] rounded-full bg-[#0a0a0c]" /> {/* Mask */}
        <div className="relative z-10 w-full h-full">{children}</div>
      </div>
    );
  }

  // Effect: Fire (Pulsing Orange/Red)
  if (effect === 'ring_fire') {
    return (
      <div className={baseClass}>
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -inset-[20%] rounded-full bg-gradient-to-t from-yellow-500 via-red-600 to-transparent blur-md" 
        />
        <div className="absolute -inset-[5%] rounded-full border-2 border-danger/50 shadow-[0_0_15px_rgba(239,68,68,0.6)]" />
        <div className="relative z-10 w-full h-full">{children}</div>
      </div>
    );
  }

  // Effect: Glitch (Tech/Cyber)
  if (effect === 'ring_glitch') {
    return (
      <div className={baseClass}>
        <motion.div
          animate={{ 
            clipPath: [
              'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
              'polygon(0 15%, 100% 15%, 100% 30%, 0 30%)',
              'polygon(0 45%, 100% 45%, 100% 55%, 0 55%)',
              'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
            ],
            x: [0, -2, 2, 0]
          }}
          transition={{ duration: 2, repeat: Infinity, times: [0, 0.1, 0.2, 1] }}
          className="absolute -inset-[10%] border-2 border-green-500/80 rounded-full opacity-70"
        />
        <motion.div
          animate={{ 
            clipPath: [
              'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
              'polygon(0 60%, 100% 60%, 100% 75%, 0 75%)',
              'polygon(0 85%, 100% 85%, 100% 95%, 0 95%)',
              'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
            ],
            x: [0, 2, -2, 0]
          }}
          transition={{ duration: 3, repeat: Infinity, times: [0, 0.15, 0.25, 1] }}
          className="absolute -inset-[10%] border-2 border-pink-500/80 rounded-full opacity-70"
        />
        <div className="relative z-10 w-full h-full">{children}</div>
      </div>
    );
  }

  // Effect: Gold/Divine (Halo)
  if (effect === 'ring_gold') {
    return (
      <div className={baseClass}>
        <motion.div 
          animate={{ opacity: [0.3, 0.6, 0.3], rotate: [0, 180, 360] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-[30%] bg-gradient-to-b from-yellow-300 via-transparent to-transparent rounded-full blur-xl" 
        />
        <div className="absolute -inset-[10%] border border-yellow-400/50 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.4)]" />
        <div className="relative z-10 w-full h-full">{children}</div>
      </div>
    );
  }

  return <div className={baseClass}>{children}</div>;
};

// --- 2. PROFILE EFFECTS (Full Card Backgrounds) ---

const ProfileEffect: React.FC<{ effect: string; className?: string; children?: React.ReactNode }> = ({ effect, className, children }) => {
  const baseClass = `absolute inset-0 pointer-events-none overflow-hidden rounded-[24px] z-0 ${className}`;

  // Effect: Matrix Rain
  if (effect === 'card_matrix') {
    return (
      <div className={baseClass}>
        <div className="absolute inset-0 bg-black" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.9),rgba(0,30,0,0.9)),url('https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/26tPplGWjN0xLybiU/giphy.gif')] bg-cover opacity-30 mix-blend-screen" />
        <div className="absolute inset-0 bg-green-500/5" />
        {children}
      </div>
    );
  }

  // Effect: Aurora Borealis
  if (effect === 'card_aurora') {
    return (
      <div className={baseClass}>
        <div className="absolute inset-0 bg-black" />
        <motion.div 
          animate={{ 
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-[50%] bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 blur-[80px] mix-blend-screen" 
        />
        {children}
      </div>
    );
  }

  // Effect: Cosmic Void
  if (effect === 'card_cosmic') {
    return (
      <div className={baseClass}>
        <div className="absolute inset-0 bg-[#0a0a0c]" />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900 via-[#0a0a0c] to-transparent opacity-50"
        />
        {/* Stars */}
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%` 
            }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: Math.random() * 3 + 2, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
        {children}
      </div>
    );
  }

  return <>{children}</>;
};

// --- 3. BANNER EFFECTS ---

const BannerEffect: React.FC<{ effect: string; className?: string; children?: React.ReactNode }> = ({ effect, className, children }) => {
  const baseClass = `relative w-full h-full overflow-hidden ${className}`;

  if (effect === 'banner_glitch') {
    return (
      <div className={baseClass}>
        <motion.div 
          animate={{ x: [-5, 5, -5] }}
          transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 3 }}
          className="absolute inset-0 bg-gradient-to-r from-red-900/50 to-blue-900/50" 
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        {children}
      </div>
    );
  }

  return <div className={baseClass}>{children}</div>;
};