import React from 'react';
import { motion } from 'framer-motion';

interface Orb {
    id: number;
    size: number;
    x: string;
    y: string;
    color: string;
    blur: number;
    animationDuration: number;
    animationType: 'slow' | 'medium' | 'fast';
    delay: number;
}

const orbs: Orb[] = [
    { id: 1, size: 400, x: '-10%', y: '-15%', color: 'hsl(235 86% 65% / 0.15)', blur: 100, animationDuration: 20, animationType: 'slow', delay: 0 },
    { id: 2, size: 300, x: '70%', y: '60%', color: 'hsl(280 80% 60% / 0.1)', blur: 80, animationDuration: 18, animationType: 'slow', delay: 2 },
    { id: 3, size: 200, x: '80%', y: '-10%', color: 'hsl(180 70% 50% / 0.1)', blur: 60, animationDuration: 15, animationType: 'medium', delay: 1 },
    { id: 4, size: 150, x: '20%', y: '70%', color: 'hsl(200 80% 55% / 0.08)', blur: 50, animationDuration: 12, animationType: 'medium', delay: 3 },
    { id: 5, size: 120, x: '50%', y: '30%', color: 'hsl(260 70% 60% / 0.08)', blur: 45, animationDuration: 10, animationType: 'fast', delay: 0.5 },
    { id: 6, size: 100, x: '10%', y: '50%', color: 'hsl(235 60% 55% / 0.06)', blur: 40, animationDuration: 8, animationType: 'fast', delay: 1.5 },
];

const FloatingOrbs: React.FC = () => {
    return (
        <div
            className="fixed inset-0 overflow-hidden pointer-events-none"
            style={{ zIndex: 0 }}
            aria-hidden="true"
        >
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
                        willChange: 'transform',
                    }}
                    animate={{
                        y: [0, -40, 0, 30, 0],
                        x: [0, 20, 0, -15, 0],
                        scale: [1, 1.03, 1, 0.97, 1],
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
            radial-gradient(ellipse 80% 50% at 50% -20%, hsl(235 86% 65% / 0.2), transparent 50%),
            radial-gradient(ellipse 60% 40% at 100% 100%, hsl(180 70% 50% / 0.12), transparent 40%)
          `,
                }}
            />

            {/* Noise Texture */}
            <div
                className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
                style={{
                    backgroundImage: "url('https://grainy-gradients.vercel.app/noise.svg')",
                }}
            />
        </div>
    );
};

export default FloatingOrbs;
