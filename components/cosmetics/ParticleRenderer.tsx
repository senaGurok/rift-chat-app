// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// ✨ PARTICLE RENDERER
// Canvas-based particle system for premium cosmetic frames
// ═══════════════════════════════════════════════════════════════

import React, { useRef, useEffect, useMemo } from 'react';
import type { ParticleType } from '../../types/cosmetics';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    alpha: number;
    life: number;
    maxLife: number;
    rotation?: number;
    rotationSpeed?: number;
}

interface ParticleRendererProps {
    type: ParticleType;
    count: number;
    colors: string[];
    speed?: number;
    size?: number;
    spread?: number;
    inward?: boolean;
    className?: string;
}

// Particle presets for different types
const PARTICLE_PRESETS: Record<ParticleType, {
    shape: 'circle' | 'star' | 'square' | 'triangle' | 'heart' | 'custom';
    gravity: number;
    drag: number;
    fadeOut: boolean;
    rotate: boolean;
    emit: 'radial' | 'top' | 'bottom' | 'sides' | 'random';
}> = {
    sparkle: { shape: 'star', gravity: 0, drag: 0.98, fadeOut: true, rotate: true, emit: 'radial' },
    fire: { shape: 'circle', gravity: -0.05, drag: 0.96, fadeOut: true, rotate: false, emit: 'bottom' },
    ice: { shape: 'square', gravity: 0.02, drag: 0.99, fadeOut: true, rotate: true, emit: 'top' },
    hearts: { shape: 'heart', gravity: -0.02, drag: 0.98, fadeOut: true, rotate: false, emit: 'random' },
    stars: { shape: 'star', gravity: 0, drag: 0.99, fadeOut: true, rotate: true, emit: 'random' },
    petals: { shape: 'circle', gravity: 0.01, drag: 0.97, fadeOut: true, rotate: true, emit: 'top' },
    lightning: { shape: 'custom', gravity: 0, drag: 1, fadeOut: true, rotate: false, emit: 'radial' },
    void: { shape: 'circle', gravity: 0, drag: 0.95, fadeOut: true, rotate: false, emit: 'radial' }
};

const ParticleRenderer: React.FC<ParticleRendererProps> = ({
    type,
    count,
    colors,
    speed = 1,
    size: baseSize = 4,
    spread = 360,
    inward = false,
    className = ''
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const animationRef = useRef<number>();
    const preset = PARTICLE_PRESETS[type];

    // Initialize particles
    const initParticles = useMemo(() => {
        return () => {
            const particles: Particle[] = [];
            for (let i = 0; i < count; i++) {
                particles.push(createParticle(colors, baseSize, speed, preset, inward));
            }
            return particles;
        };
    }, [count, colors, baseSize, speed, preset, inward]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const updateSize = () => {
            const rect = canvas.parentElement?.getBoundingClientRect();
            if (rect) {
                canvas.width = rect.width;
                canvas.height = rect.height;
            }
        };
        updateSize();
        window.addEventListener('resize', updateSize);

        // Initialize particles
        particlesRef.current = initParticles();

        // Animation loop
        const animate = () => {
            if (!canvas || !ctx) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;

            particlesRef.current.forEach((particle, index) => {
                // Update particle
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += preset.gravity;
                particle.vx *= preset.drag;
                particle.vy *= preset.drag;
                particle.life--;

                if (particle.rotation !== undefined) {
                    particle.rotation += particle.rotationSpeed || 0;
                }

                // Fade out
                if (preset.fadeOut) {
                    particle.alpha = Math.max(0, particle.life / particle.maxLife);
                }

                // Inward pull for void type
                if (inward) {
                    const dx = centerX - particle.x;
                    const dy = centerY - particle.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist > 5) {
                        particle.vx += (dx / dist) * 0.1;
                        particle.vy += (dy / dist) * 0.1;
                    }
                }

                // Respawn if dead
                if (particle.life <= 0) {
                    particlesRef.current[index] = createParticle(colors, baseSize, speed, preset, inward, canvas.width, canvas.height);
                }

                // Draw particle
                ctx.save();
                ctx.globalAlpha = particle.alpha;
                ctx.fillStyle = particle.color;

                if (particle.rotation !== undefined) {
                    ctx.translate(particle.x, particle.y);
                    ctx.rotate(particle.rotation);
                    ctx.translate(-particle.x, -particle.y);
                }

                drawParticle(ctx, particle.x, particle.y, particle.size, preset.shape);
                ctx.restore();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', updateSize);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [initParticles, preset, inward, colors, baseSize, speed]);

    return (
        <canvas
            ref={canvasRef}
            className={`absolute inset-0 pointer-events-none ${className}`}
            style={{ mixBlendMode: type === 'void' ? 'overlay' : 'screen' }}
        />
    );
};

// Helper: Create a new particle
function createParticle(
    colors: string[],
    baseSize: number,
    speed: number,
    preset: typeof PARTICLE_PRESETS[ParticleType],
    inward: boolean,
    width = 100,
    height = 100
): Particle {
    const centerX = width / 2;
    const centerY = height / 2;
    const angle = Math.random() * Math.PI * 2;
    const distance = inward ? Math.random() * 50 + 30 : Math.random() * 10;

    let x = centerX + Math.cos(angle) * distance;
    let y = centerY + Math.sin(angle) * distance;
    let vx = 0;
    let vy = 0;

    // Emission direction
    switch (preset.emit) {
        case 'radial':
            vx = Math.cos(angle) * speed * (Math.random() + 0.5);
            vy = Math.sin(angle) * speed * (Math.random() + 0.5);
            break;
        case 'top':
            x = Math.random() * width;
            y = 0;
            vx = (Math.random() - 0.5) * speed;
            vy = Math.random() * speed;
            break;
        case 'bottom':
            x = centerX + (Math.random() - 0.5) * 20;
            y = height - 10;
            vx = (Math.random() - 0.5) * speed * 0.5;
            vy = -Math.random() * speed * 2;
            break;
        case 'random':
            x = Math.random() * width;
            y = Math.random() * height;
            vx = (Math.random() - 0.5) * speed;
            vy = (Math.random() - 0.5) * speed;
            break;
    }

    if (inward) {
        vx = -vx;
        vy = -vy;
    }

    const maxLife = 60 + Math.random() * 60;

    return {
        x,
        y,
        vx,
        vy,
        size: baseSize * (0.5 + Math.random()),
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: maxLife,
        maxLife,
        rotation: preset.rotate ? Math.random() * Math.PI * 2 : undefined,
        rotationSpeed: preset.rotate ? (Math.random() - 0.5) * 0.1 : undefined
    };
}

// Helper: Draw particle shape
function drawParticle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    shape: string
) {
    switch (shape) {
        case 'circle':
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
            break;

        case 'star':
            drawStar(ctx, x, y, 5, size, size / 2);
            break;

        case 'square':
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
            break;

        case 'triangle':
            ctx.beginPath();
            ctx.moveTo(x, y - size);
            ctx.lineTo(x + size, y + size);
            ctx.lineTo(x - size, y + size);
            ctx.closePath();
            ctx.fill();
            break;

        case 'heart':
            drawHeart(ctx, x, y, size);
            break;

        case 'custom':
            // Lightning bolt
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = size / 2;
            ctx.beginPath();
            ctx.moveTo(x, y - size * 2);
            ctx.lineTo(x + size, y);
            ctx.lineTo(x - size / 2, y);
            ctx.lineTo(x + size / 2, y + size * 2);
            ctx.stroke();
            break;
    }
}

// Draw 5-pointed star
function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
        rot += step;
    }

    ctx.closePath();
    ctx.fill();
}

// Draw heart shape
function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 4);
    ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size * 0.75, x, y + size);
    ctx.bezierCurveTo(x, y + size * 0.75, x + size / 2, y + size / 2, x + size / 2, y + size / 4);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
    ctx.fill();
}

export default ParticleRenderer;

// ─── REDUCED MOTION WRAPPER ───
export const ParticleRendererSafe: React.FC<ParticleRendererProps> = (props) => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        return null; // Don't render particles for reduced motion users
    }

    return <ParticleRenderer {...props} />;
};
