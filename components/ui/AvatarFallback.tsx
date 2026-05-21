// RISK: 🟢 LOW
// Premium Avatar Generator - Creates beautiful, unique avatars from usernames

/**
 * HSL Color Generator - Creates harmonious color palettes from strings
 */
const stringToHue = (str: string): number => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
        hash = hash & hash;
    }
    return Math.abs(hash % 360);
};

/**
 * Premium color palette generator
 * Creates sophisticated gradients that feel modern and professional
 */
const generateColorPalette = (username: string) => {
    const baseHue = stringToHue(username);

    // Premium color schemes - offset hues for sophisticated gradients
    const schemes = [
        { offset1: 0, offset2: 30, saturation: 75, lightness: 55 },    // Analogous warm
        { offset1: 0, offset2: 180, saturation: 65, lightness: 50 },   // Complementary
        { offset1: 0, offset2: 60, saturation: 70, lightness: 52 },    // Triadic feel
        { offset1: 20, offset2: -20, saturation: 80, lightness: 48 },  // Split
    ];

    const schemeIndex = Math.abs(username.length % schemes.length);
    const scheme = schemes[schemeIndex];

    const primaryHue = (baseHue + scheme.offset1) % 360;
    const secondaryHue = (baseHue + scheme.offset2 + 360) % 360;

    return {
        primary: `hsl(${primaryHue}, ${scheme.saturation}%, ${scheme.lightness}%)`,
        secondary: `hsl(${secondaryHue}, ${scheme.saturation - 10}%, ${scheme.lightness + 10}%)`,
        accent: `hsl(${(primaryHue + 45) % 360}, 90%, 65%)`,
        dark: `hsl(${primaryHue}, ${scheme.saturation}%, ${scheme.lightness - 15}%)`,
    };
};

/**
 * Generates a unique pattern ID based on username
 */
const getPatternType = (username: string): number => {
    let sum = 0;
    for (let i = 0; i < username.length; i++) {
        sum += username.charCodeAt(i);
    }
    return sum % 6; // 6 different pattern types
};

/**
 * Generate Premium Default Avatar SVG
 * Creates a beautiful, unique avatar with:
 * - Gradient background
 * - Geometric patterns
 * - Elegant typography
 * - Subtle depth effects
 */
export const generateAvatarSVG = (username: string, size: number = 128): string => {
    const colors = generateColorPalette(username);
    const initial = username.charAt(0).toUpperCase();
    const patternType = getPatternType(username);
    const gradientId = `grad-${username.replace(/[^a-zA-Z0-9]/g, '')}`;
    const patternId = `pattern-${username.replace(/[^a-zA-Z0-9]/g, '')}`;

    // Font size scales with avatar size
    const fontSize = Math.round(size * 0.45);
    const strokeWidth = Math.max(1, size * 0.01);

    // Pattern definitions based on username hash
    const patterns: Record<number, string> = {
        0: `<!-- Concentric rings -->
      <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.4}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="${strokeWidth * 2}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.3}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="${strokeWidth}"/>`,

        1: `<!-- Diagonal lines -->
      <defs><pattern id="${patternId}" width="${size / 8}" height="${size / 8}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="${size / 8}" stroke="rgba(255,255,255,0.06)" stroke-width="${strokeWidth}"/>
      </pattern></defs>
      <rect width="${size}" height="${size}" fill="url(#${patternId})"/>`,

        2: `<!-- Hexagonal accent -->
      <polygon points="${size / 2},${size * 0.15} ${size * 0.8},${size * 0.35} ${size * 0.8},${size * 0.65} ${size / 2},${size * 0.85} ${size * 0.2},${size * 0.65} ${size * 0.2},${size * 0.35}" 
        fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="${strokeWidth * 1.5}"/>`,

        3: `<!-- Corner accents -->
      <path d="M0,${size * 0.3} L0,0 L${size * 0.3},0" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="${strokeWidth * 2}"/>
      <path d="M${size},${size * 0.7} L${size},${size} L${size * 0.7},${size}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="${strokeWidth * 2}"/>`,

        4: `<!-- Dot grid -->
      ${Array.from({ length: 9 }, (_, i) => {
            const row = Math.floor(i / 3);
            const col = i % 3;
            const x = size * 0.25 + col * size * 0.25;
            const y = size * 0.25 + row * size * 0.25;
            const opacity = (i === 4) ? 0 : 0.08; // Skip center
            return `<circle cx="${x}" cy="${y}" r="${size * 0.02}" fill="rgba(255,255,255,${opacity})"/>`;
        }).join('')}`,

        5: `<!-- Minimal arc -->
      <path d="M${size * 0.2},${size * 0.5} Q${size * 0.5},${size * 0.2} ${size * 0.8},${size * 0.5}" 
        fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="${strokeWidth * 2}" stroke-linecap="round"/>`,
    };

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    <!-- Premium gradient background -->
    <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${colors.primary}"/>
      <stop offset="100%" style="stop-color:${colors.secondary}"/>
    </linearGradient>
    
    <!-- Subtle inner shadow for depth -->
    <filter id="innerShadow-${gradientId}" x="-50%" y="-50%" width="200%" height="200%">
      <feComponentTransfer in="SourceAlpha">
        <feFuncA type="table" tableValues="1 0"/>
      </feComponentTransfer>
      <feGaussianBlur stdDeviation="${size * 0.03}"/>
      <feOffset dx="0" dy="${size * 0.02}" result="offsetblur"/>
      <feFlood flood-color="rgba(0,0,0,0.3)"/>
      <feComposite in2="offsetblur" operator="in"/>
      <feMerge>
        <feMergeNode/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    
    <!-- Text shadow for readability -->
    <filter id="textShadow-${gradientId}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="${size * 0.015}" stdDeviation="${size * 0.015}" flood-opacity="0.4"/>
    </filter>
  </defs>
  
  <!-- Background circle with gradient -->
  <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="url(#${gradientId})"/>
  
  <!-- Decorative pattern overlay -->
  <g opacity="1">
    ${patterns[patternType]}
  </g>
  
  <!-- Subtle highlight at top -->
  <ellipse cx="${size / 2}" cy="${size * 0.35}" rx="${size * 0.35}" ry="${size * 0.15}" 
    fill="rgba(255,255,255,0.15)" style="mix-blend-mode: overlay;"/>
  
  <!-- Initial letter -->
  <text x="${size / 2}" y="${size / 2}" 
    font-family="'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif" 
    font-size="${fontSize}" 
    font-weight="700"
    fill="white" 
    text-anchor="middle" 
    dominant-baseline="central"
    filter="url(#textShadow-${gradientId})"
    style="letter-spacing: -0.02em;">${initial}</text>
</svg>`;
};

/**
 * Generate Data URL from SVG string
 */
export const generateAvatarDataURL = (username: string, size: number = 128): string => {
    const svg = generateAvatarSVG(username, size);
    const encoded = encodeURIComponent(svg)
        .replace(/'/g, '%27')
        .replace(/"/g, '%22');
    return `data:image/svg+xml,${encoded}`;
};

/**
 * React component for inline SVG avatar (better for animations)
 */
export const AvatarFallback: React.FC<{
    username: string;
    size?: number;
    className?: string;
}> = ({ username, size = 128, className = '' }) => {
    const colors = generateColorPalette(username);
    const initial = username.charAt(0).toUpperCase();

    return (
        <div
            className={`relative w-full h-full rounded-full flex items-center justify-center overflow-hidden ${className}`}
            style={{
                background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
            }}
        >
            {/* Subtle highlight */}
            <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1/3 rounded-full opacity-20"
                style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.4), transparent)' }}
            />

            {/* Initial */}
            <span
                className="relative text-white font-bold select-none"
                style={{
                    fontSize: size * 0.45,
                    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                    letterSpacing: '-0.02em',
                }}
            >
                {initial}
            </span>
        </div>
    );
};

import React from 'react';
export default AvatarFallback;
