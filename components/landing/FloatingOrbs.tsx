// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';

interface FloatingOrb {
    id: number;
    size: number;
    x: string;
    y: string;
    color: string;
    blur: number;
    animationDuration: number;
    delay: number;
}

const orbs: FloatingOrb[] = [
    { id: 1, size: 400, x: '10%', y: '20%', color: 'hsl(235 86% 65% / 0.15)', blur: 100, animationDuration: 25, delay: 0 },
    { id: 2, size: 300, x: '80%', y: '15%', color: 'hsl(280 80% 60% / 0.12)', blur: 90, animationDuration: 30, delay: 2 },
    { id: 3, size: 350, x: '60%', y: '70%', color: 'hsl(180 70% 50% / 0.1)', blur: 100, animationDuration: 28, delay: 4 },
    { id: 4, size: 250, x: '20%', y: '80%', color: 'hsl(235 86% 65% / 0.12)', blur: 80, animationDuration: 22, delay: 1 },
    { id: 5, size: 200, x: '45%', y: '40%', color: 'hsl(280 80% 60% / 0.08)', blur: 70, animationDuration: 35, delay: 3 },
    { id: 6, size: 280, x: '75%', y: '55%', color: 'hsl(180 70% 50% / 0.08)', blur: 85, animationDuration: 26, delay: 5 },
];

interface FloatingOrbsProps {
    className?: string;
    intensity?: 'low' | 'medium' | 'high';
}

const FloatingOrbsLanding: React.FC<FloatingOrbsProps> = ({ className = '', intensity = 'medium' }) => {
    const opacityMultiplier = intensity === 'low' ? 0.6 : intensity === 'high' ? 1.4 : 1;

    return (
        <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
            {orbs.map((orb) => (
                <motion.div
                    key={orb.id}
                    className="absolute rounded-full"
                    style={{
                        width: orb.size,
                        height: orb.size,
                        left: orb.x,
                        top: orb.y,
                        background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
                        filter: `blur(${orb.blur}px)`,
                        opacity: opacityMultiplier,
                        willChange: 'transform',
                    }}
                    animate={{
                        y: [0, -30, 0, 20, 0],
                        x: [0, 15, 0, -10, 0],
                        scale: [1, 1.02, 1, 0.98, 1],
                    }}
                    transition={{
                        duration: orb.animationDuration,
                        ease: 'easeInOut',
                        repeat: Infinity,
                        delay: orb.delay,
                    }}
                />
            ))}

            {/* Mesh Gradient Overlay */}
            <div
                className="absolute inset-0"
                style={{
                    background: `
            radial-gradient(ellipse 80% 50% at 50% 0%, hsl(235 86% 65% / 0.1), transparent),
            radial-gradient(ellipse 60% 40% at 80% 100%, hsl(280 80% 60% / 0.08), transparent),
            radial-gradient(ellipse 40% 30% at 10% 80%, hsl(180 70% 50% / 0.06), transparent)
          `,
                }}
            />

            {/* Noise Texture */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                }}
            />
        </div>
    );
};

export default FloatingOrbsLanding;
