// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink, ZoomIn } from 'lucide-react';
import { useLightboxStore } from '../../stores/useLightboxStore';

const ImageViewer: React.FC = () => {
  const { isOpen, src, alt, closeLightbox } = useLightboxStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeLightbox]);

  if (!isOpen || !src) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-xl"
        onClick={closeLightbox}
      >
        {/* Toolbar */}
        <div className="absolute top-0 w-full p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
           <div className="text-white font-medium text-sm px-4 pointer-events-auto opacity-80">{alt}</div>
           <div className="flex gap-2 pointer-events-auto">
             <a 
               href={src} 
               target="_blank" 
               rel="noopener noreferrer"
               className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
               onClick={(e) => e.stopPropagation()}
               title="Orijinali Aç"
             >
               <ExternalLink size={20} />
             </a>
             <a 
               href={src} 
               download
               className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
               onClick={(e) => e.stopPropagation()}
               title="İndir"
             >
               <Download size={20} />
             </a>
             <button 
               onClick={closeLightbox}
               className="p-2 rounded-full bg-white/10 text-white hover:bg-red-500/80 transition-colors"
             >
               <X size={20} />
             </button>
           </div>
        </div>

        {/* Image */}
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          src={src}
          alt={alt}
          className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl rounded-lg cursor-zoom-in"
          onClick={(e) => e.stopPropagation()} 
        />
        
        <div className="absolute bottom-8 text-white/50 text-xs">
           Kapatmak için herhangi bir yere tıkla veya ESC tuşuna bas
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ImageViewer;