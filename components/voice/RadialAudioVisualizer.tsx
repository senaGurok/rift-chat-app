import React, { useEffect, useRef, memo, useMemo } from 'react';

interface RadialAudioVisualizerProps {
    audioData?: Uint8Array;
    audioLevel?: number; // 0-100 for other participants
    isActive: boolean;
    size: number;
    avatarRadius: number;
    color?: string;
}

/**
 * Premium Radial Audio Visualizer
 * 
 * - Works with real FFT data (self) or simulated (others)
 * - Cross-browser compatible
 * - Optimized for performance
 */
const RadialAudioVisualizer: React.FC<RadialAudioVisualizerProps> = memo(({
    audioData,
    audioLevel = 0,
    isActive,
    size,
    avatarRadius,
    color = '#22c55e'
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animRef = useRef<number>(0);
    const valuesRef = useRef<Float32Array>(new Float32Array(72));
    const timeRef = useRef<number>(0);

    // Parse color once
    const rgb = useMemo(() => {
        const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
        if (match) {
            return {
                r: parseInt(match[1], 16),
                g: parseInt(match[2], 16),
                b: parseInt(match[3], 16)
            };
        }
        return { r: 34, g: 197, b: 94 };
    }, [color]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Canvas setup - explicit for Chrome compatibility
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const canvasSize = Math.floor(size * dpr);
        canvas.width = canvasSize;
        canvas.height = canvasSize;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Constants
        const cx = size / 2;
        const cy = size / 2;
        const innerR = avatarRadius;
        const maxLen = (size / 2) - innerR - 4;
        const numBars = 72;
        const step = (Math.PI * 2) / numBars;
        const values = valuesRef.current;

        const draw = () => {
            ctx.clearRect(0, 0, size, size);
            timeRef.current += 0.05;

            // Determine data source
            const hasFFT = audioData && audioData.length > 0 && audioData.some(v => v > 5);
            // LiveKit audioLevel is 0-1, normalize to 0-100
            const normalizedLevel = audioLevel > 1 ? audioLevel : audioLevel * 100;
            const hasAudioLevel = normalizedLevel > 3;
            const shouldAnimate = isActive && (hasFFT || hasAudioLevel);

            // Update values
            for (let i = 0; i < numBars; i++) {
                let target = 0;

                if (shouldAnimate) {
                    if (hasFFT) {
                        // Real FFT data - mirror for symmetry
                        let idx: number;
                        if (i < numBars / 2) {
                            idx = Math.floor((i / (numBars / 2)) * audioData!.length * 0.75);
                        } else {
                            idx = Math.floor(((numBars - 1 - i) / (numBars / 2)) * audioData!.length * 0.75);
                        }
                        idx = Math.min(idx, audioData!.length - 1);
                        target = Math.pow(audioData![idx] / 255, 0.55);
                    } else {
                        // Simulated from audioLevel - smooth wave pattern
                        const level = normalizedLevel / 100;
                        const wave = Math.sin(timeRef.current * 3 + i * 0.12) * 0.3 + 0.7;
                        target = level * wave * 0.6;
                    }
                }

                // Smooth interpolation
                values[i] += (target - values[i]) * 0.18;
                if (values[i] < 0.002) values[i] = 0;
            }

            // Check if anything to draw
            let total = 0;
            for (let i = 0; i < numBars; i++) total += values[i];

            if (total < 0.01) {
                animRef.current = requestAnimationFrame(draw);
                return;
            }

            // Draw bars
            ctx.lineCap = 'round';
            const { r, g, b } = rgb;

            for (let i = 0; i < numBars; i++) {
                const v = values[i];
                if (v < 0.003) continue;

                const angle = i * step - Math.PI / 2;
                const len = 3 + v * maxLen;

                const cos = Math.cos(angle);
                const sin = Math.sin(angle);

                const x1 = cx + cos * innerR;
                const y1 = cy + sin * innerR;
                const x2 = cx + cos * (innerR + len);
                const y2 = cy + sin * (innerR + len);

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.lineWidth = 1.8 + v;
                ctx.strokeStyle = `rgba(${r},${g},${b},${0.4 + v * 0.55})`;
                ctx.stroke();
            }

            animRef.current = requestAnimationFrame(draw);
        };

        animRef.current = requestAnimationFrame(draw);

        return () => cancelAnimationFrame(animRef.current);
    }, [audioData, audioLevel, isActive, size, avatarRadius, rgb]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                width: size,
                height: size,
                display: 'block'
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
        />
    );
});

RadialAudioVisualizer.displayName = 'RadialAudioVisualizer';

export default RadialAudioVisualizer;
