// RISK: 🟢 LOW
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useVoiceStore } from '../../stores/useVoiceStore';
import GlassPane from '../ui/GlassPane';
import { Speaker, Music, Zap, Bell, Ghost, Siren } from 'lucide-react';

const SOUNDS = [
  { id: 'horn', name: 'Hava Kornası', icon: Siren, color: 'text-danger' },
  { id: 'cricket', name: 'Cırcır Böceği', icon: Music, color: 'text-green-400' },
  { id: 'vine', name: 'Vine Boom', icon: Zap, color: 'text-yellow-400' },
  { id: 'uwu', name: 'UwU', icon: Ghost, color: 'text-pink-400' },
  { id: 'ding', name: 'Doğru Cevap', icon: Bell, color: 'text-blue-400' },
  { id: 'bruh', name: 'Bruh', icon: Speaker, color: 'text-purple-400' },
];

interface SoundboardPanelProps {
  onClose: () => void;
}

const SoundboardPanel: React.FC<SoundboardPanelProps> = ({ onClose }) => {
  const { playSound, lastPlayedSound } = useVoiceStore();
  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);

  // Trigger visual feedback
  useEffect(() => {
    if (lastPlayedSound) {
      setActiveSoundId(lastPlayedSound.id);
      const timer = setTimeout(() => setActiveSoundId(null), 300);
      return () => clearTimeout(timer);
    }
  }, [lastPlayedSound]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50 w-80"
    >
      <GlassPane className="p-4 overflow-hidden border-t border-white/20" intensity="high">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Speaker size={14} className="text-primary" />
            Soundboard
          </h3>
          <button onClick={onClose} className="text-[10px] text-foreground-muted hover:text-white">KAPAT</button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SOUNDS.map((sound) => {
            const Icon = sound.icon;
            const isFlashing = activeSoundId === sound.id;
            
            return (
              <button
                key={sound.id}
                onClick={() => playSound(sound.id)}
                className={`
                  flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all border group relative overflow-hidden
                  ${isFlashing 
                    ? 'bg-white/20 border-white/40 scale-105 shadow-lg shadow-white/10' 
                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 active:scale-95'}
                `}
              >
                {/* Flash Overlay */}
                {isFlashing && (
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                )}
                
                <div className={`p-2 rounded-full transition-colors ${isFlashing ? 'bg-white/20' : 'bg-black/20 group-hover:bg-black/40'}`}>
                  <Icon size={20} className={sound.color} />
                </div>
                <span className="text-[10px] font-bold text-foreground-secondary group-hover:text-white truncate w-full text-center relative z-10">
                  {sound.name}
                </span>
              </button>
            );
          })}
        </div>
        
        <div className="mt-3 pt-2 border-t border-white/5 text-center">
           <span className="text-[10px] text-foreground-faint">Sadece sesli sohbette duyulur.</span>
        </div>
      </GlassPane>
    </motion.div>
  );
};

export default SoundboardPanel;