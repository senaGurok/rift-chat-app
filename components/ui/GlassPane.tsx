import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for merging tailwind classes safely
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassPaneProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  intensity?: 'subtle' | 'medium' | 'strong' | 'low' | 'high'; // Layer 1, 2, 3 + Aliases
  hoverEffect?: boolean;
  interactive?: boolean;
  allowOverflow?: boolean; // When true, don't apply overflow-hidden
}

const GlassPane: React.FC<GlassPaneProps> = ({
  children,
  className = '',
  intensity = 'medium',
  hoverEffect = false,
  interactive = false,
  allowOverflow = false,
  ...props
}) => {
  // Depth Layer Definitions (Mapping to CSS Variables)
  const baseStyles = `relative transition-all duration-300 ease-out backdrop-blur-md ${allowOverflow ? '' : 'overflow-hidden'}`;

  // Map aliases
  const resolvedIntensity = intensity === 'low' ? 'subtle' : intensity === 'high' ? 'strong' : intensity;

  const intensityStyles = {
    subtle: "bg-[rgba(26,29,46,0.4)] border border-white/5 shadow-none backdrop-blur-[8px]", // Layer 1
    medium: "bg-[rgba(26,29,46,0.6)] border border-white/10 shadow-glass backdrop-blur-[16px]", // Layer 2
    strong: "bg-[rgba(15,17,23,0.85)] border border-primary/20 shadow-xl backdrop-blur-[24px]" // Layer 3
  };

  const hoverStyles = hoverEffect
    ? "hover:bg-[rgba(26,29,46,0.7)] hover:border-white/20 hover:shadow-lg hover:-translate-y-[2px]"
    : "";

  const cursorStyles = (hoverEffect || interactive || props.onClick) ? "cursor-pointer" : "";

  return (
    <motion.div
      className={cn(
        baseStyles,
        intensityStyles[resolvedIntensity],
        hoverStyles,
        cursorStyles,
        "rounded-xl", // Standardized border radius (max 20px)
        className
      )}
      {...props}
    >
      {/* Noise Texture Overlay (Premium Feel) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Specular Highlight (The "Premium" Shine) */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50 pointer-events-none z-10" />

      {/* Subtle Inner Glow for Depth */}
      <div className="absolute inset-0 rounded-xl shadow-[inset_0_0_20px_rgba(255,255,255,0.02)] pointer-events-none z-10" />

      {/* Content */}
      <div className="relative z-20 h-full w-full min-h-0 flex flex-col">
        {children}
      </div>
    </motion.div>
  );
};

export default GlassPane;