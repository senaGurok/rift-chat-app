// RISK: 🟢 LOW
import React, { useEffect, useRef } from 'react';

interface DynamicsVisualizerProps {
  inputLevel: number; // 0-100 linear
  gateThreshold: number; // dB (-100 to 0)
  compThreshold: number; // dB (-100 to 0)
  compRatio: number;
  gainReduction: number; // dB (negative)
  isActive: boolean;
}

const DynamicsVisualizer: React.FC<DynamicsVisualizerProps> = ({
  inputLevel,
  gateThreshold,
  compThreshold,
  compRatio,
  gainReduction,
  isActive
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High DPI scaling
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // --- Grid ---
      ctx.strokeStyle = '#3f3f50'; // rift-500
      ctx.lineWidth = 1;
      
      // Draw dB grid lines (-60, -40, -20, 0)
      const dbSteps = [-60, -40, -20, 0];
      
      // Helper: Map dB to Pixel coordinates (0,0 is bottom-left in graph logic, top-left in canvas)
      // Range: -80dB to 0dB
      const mapDbToX = (db: number) => {
        return ((db + 80) / 80) * width;
      };
      
      const mapDbToY = (db: number) => {
        // Inverse Y for canvas
        return height - (((db + 80) / 80) * height);
      };

      dbSteps.forEach(db => {
        const x = mapDbToX(db);
        const y = mapDbToY(db);
        
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        
        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#8a8aa0'; // rift-300
        ctx.font = '9px Inter';
        ctx.fillText(`${db}dB`, x - 25, height - 5);
      });

      // --- 1. Gate Threshold Line (Vertical) ---
      const gateX = mapDbToX(gateThreshold);
      ctx.strokeStyle = '#ef4444'; // red-500
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(gateX, 0);
      ctx.lineTo(gateX, height);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Label
      ctx.fillStyle = '#ef4444';
      ctx.fillText('GATE', gateX + 5, 20);

      // --- 2. Compressor Curve (Transfer Function) ---
      // Ideal line is 1:1 (Diagonal)
      // Compressor bends it down after threshold
      
      ctx.strokeStyle = '#5865F2'; // rift-primary
      ctx.lineWidth = 3;
      ctx.beginPath();
      
      // Start from bottom left (-80dB)
      ctx.moveTo(0, height); 
      
      // Calculate curve points
      for (let xDb = -80; xDb <= 0; xDb += 1) {
        let yDb = xDb;
        
        // Apply compression
        if (xDb > compThreshold) {
          const over = xDb - compThreshold;
          yDb = compThreshold + (over / compRatio);
        }
        
        const px = mapDbToX(xDb);
        const py = mapDbToY(yDb);
        
        ctx.lineTo(px, py);
      }
      ctx.stroke();

      // --- 3. Live Signal Ball ---
      // Input Level is 0-100 linear. Convert to approximate dB for visualization
      // 0 = -80dB, 100 = 0dB
      let inputDb = (inputLevel / 100) * 80 - 80;
      if (inputLevel === 0) inputDb = -80;
      
      // Apply Gain Reduction for Y position
      let outputDb = inputDb;
      
      // If gate is active (input < threshold), output drops drastically
      if (isActive && inputDb < gateThreshold) {
         outputDb = -100; // Gate closed
      } else {
         outputDb = inputDb + gainReduction; // Apply GR
      }

      const ballX = mapDbToX(inputDb);
      const ballY = mapDbToY(Math.max(-80, outputDb));

      // Draw Ball
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? (inputDb < gateThreshold ? '#ef4444' : '#10b981') : '#5865F2';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Gain Reduction Bar (Red bar going down from diagonal)
      if (gainReduction < 0 && inputDb > compThreshold) {
         const diagonalY = mapDbToY(inputDb);
         ctx.strokeStyle = '#f59e0b'; // yellow for GR
         ctx.lineWidth = 4;
         ctx.beginPath();
         ctx.moveTo(ballX, diagonalY);
         ctx.lineTo(ballX, ballY);
         ctx.stroke();
      }
    };

    draw();
  }, [inputLevel, gateThreshold, compThreshold, compRatio, gainReduction, isActive]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};

export default DynamicsVisualizer;
