// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { Upload, FilePlus, Image } from 'lucide-react';
import GlassPane from '../ui/GlassPane';

const DropZoneOverlay: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-surface/80 backdrop-blur-sm p-8 pointer-events-none"
    >
      <div className="w-full h-full border-4 border-dashed border-primary/50 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden bg-primary/5">
        {/* Animated Background Rings */}
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-96 h-96 border border-primary/20 rounded-full animate-ping opacity-20" style={{ animationDuration: '3s' }} />
           <div className="w-64 h-64 border border-primary/30 rounded-full animate-ping opacity-30" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
        </div>

        <GlassPane className="p-8 flex flex-col items-center gap-4 relative z-10" intensity="high">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(88,101,242,0.5)]"
          >
            <Upload size={40} className="text-white" />
          </motion.div>
          
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">Dosyaları Buraya Bırak</h2>
            <p className="text-foreground-secondary">Resim, video veya belge yüklemek için bırakın.</p>
          </div>

          <div className="flex gap-4 mt-4 opacity-70">
             <div className="flex items-center gap-2 text-xs text-foreground-secondary">
               <Image size={14} /> Resimler
             </div>
             <div className="flex items-center gap-2 text-xs text-foreground-secondary">
               <FilePlus size={14} /> Dosyalar
             </div>
          </div>
        </GlassPane>
      </div>
    </motion.div>
  );
};

export default DropZoneOverlay;