// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, X, Share2 } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import { useHaptic } from '../../hooks/useHaptic';

const LevelUpModal: React.FC = () => {
  const { levelUpData, closeLevelUp } = useUIStore();
  const { trigger } = useHaptic();

  useEffect(() => {
    if (levelUpData) {
      trigger('success');
      // Auto close after 5 seconds
      const timer = setTimeout(closeLevelUp, 5000);
      return () => clearTimeout(timer);
    }
  }, [levelUpData, closeLevelUp, trigger]);

  if (!levelUpData) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={closeLevelUp}>
        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -50 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm text-center"
        >
          {/* Confetti / Ray Effect Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 blur-3xl opacity-30 animate-pulse-slow" />
          
          <GlassPane className="overflow-hidden border-yellow-500/30 p-8 flex flex-col items-center relative z-10 shadow-[0_0_50px_rgba(234,179,8,0.3)]" intensity="high">
            <button onClick={closeLevelUp} className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors duration-fast">
              <X size={20} />
            </button>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-24 h-24 bg-gradient-to-br from-yellow-300 to-orange-500 rounded-full flex items-center justify-center shadow-2xl mb-6 relative group"
            >
              <Trophy size={48} className="text-foreground drop-shadow-md" />
              <div className="absolute -inset-2 bg-yellow-400 rounded-full blur-lg opacity-50 animate-pulse" />
              <div className="absolute top-0 right-0">
                 <Star size={24} className="text-foreground fill-white animate-spin-slow" />
              </div>
            </motion.div>

            <motion.h2 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-black text-foreground italic mb-2 uppercase tracking-wider"
            >
              Seviye Atladın!
            </motion.h2>
            
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent w-full mb-4"
            />

            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-foreground-secondary mb-6"
            >
              Artık <span className="text-yellow-400 font-bold text-2xl">SEVİYE {levelUpData.level}</span> oldun!
            </motion.p>

            <div className="flex gap-3 w-full">
              <Button onClick={closeLevelUp} variant="secondary" className="flex-1">Harika</Button>
              <Button onClick={() => {/* Share logic */}} className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-foreground border-none shadow-lg shadow-yellow-500/20">
                <Share2 size={16} className="mr-2" /> Paylaş
              </Button>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LevelUpModal;