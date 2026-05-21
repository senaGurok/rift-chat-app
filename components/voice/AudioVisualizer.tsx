import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isActive: boolean;
  level: number; // 0-100 input level (Fallback for remote users)
  audioData?: Uint8Array; // Real FFT data (For local user)
  color?: string;
  size?: number;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ 
  isActive, 
  level, 
  audioData,
  color = '#5865F2', 
  size = 120 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High resolution scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let phase = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      
      const centerX = size / 2;
      const centerY = size / 2;
      const baseRadius = (size / 2) - 15;
      
      // Determine if we use Real Data or Simulation
      const hasRealData = audioData && audioData.some(v => v > 0);
      
      if (!isActive && !hasRealData && level < 5) {
        // Idle State: Breathing Circle
        const breathing = Math.sin(Date.now() / 1000) * 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius + breathing, 0, Math.PI * 2);
        ctx.strokeStyle = `${color}40`; // 25% opacity
        ctx.lineWidth = 2;
        ctx.stroke();
        
        animationRef.current = requestAnimationFrame(draw);
        return;
      }

      const bars = 32;
      const step = (Math.PI * 2) / bars;
      
      ctx.beginPath();
      
      for (let i = 0; i <= bars; i++) {
        const angle = i * step;
        let extension = 0;

        if (hasRealData && audioData) {
          // --- REAL FFT DATA MAPPING ---
          // Map circle index to frequency bin index
          // We mirror the data to make the circle symmetric
          const dataIndex = i < bars / 2 ? i : bars - i;
          const value = audioData[dataIndex] || 0;
          extension = (value / 255) * 20; // Max extension 20px
        } else {
          // --- SIMULATION MODE ---
          const normalizedLevel = level / 100;
          const wave = Math.sin((i * 0.8) + phase) * (10 * normalizedLevel);
          const noise = Math.random() * (5 * normalizedLevel);
          extension = (normalizedLevel * 8) + wave + noise;
        }
        
        // Ensure minimum radius
        const currentRadius = baseRadius + Math.max(0, extension);
        
        const x = centerX + Math.cos(angle) * currentRadius;
        const y = centerY + Math.sin(angle) * currentRadius;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          // Quadratic curve for smoother edges
          const prevAngle = (i - 1) * step;
          // For a "tech" look, straight lines (lineTo) are actually better than curves here
          ctx.lineTo(x, y);
        }
      }
      
      // Close the loop
      ctx.closePath();
      
      // Dynamic Glow
      const glowIntensity = hasRealData 
        ? (audioData!.reduce((a, b) => a + b, 0) / (audioData!.length * 255)) 
        : (level / 100);
      
      ctx.shadowBlur = 20 * glowIntensity;
      ctx.shadowColor = color;
      
      // Fill Style (Gradient-like opacity)
      ctx.fillStyle = `${color}20`; // Low opacity fill
      ctx.fill();
      
      // Stroke Style
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 + (glowIntensity * 2);
      ctx.stroke();
      
      // Reset Shadow
      ctx.shadowBlur = 0;

      phase += 0.15; // Animation speed
      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isActive, level, audioData, color, size]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ width: size, height: size }}
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
    />
  );
};

export default AudioVisualizer;