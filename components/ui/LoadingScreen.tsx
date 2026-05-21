// RISK: 🟢 LOW
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const LOADING_MESSAGES = [
  "Nöro-bağlantılar kuruluyor...",
  "Kuantum sunuculara erişiliyor...",
  "Hapishane protokolleri devre dışı...",
  "Vibe kontrol ediliyor...",
  "Rift açılıyor..."
];

const LoadingScreen: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] bg-[#0a0a0c] flex items-center justify-center">
      <div className="relative flex flex-col items-center">
        {/* Pulsing Logo */}
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            boxShadow: [
              '0 0 20px rgba(99, 102, 241, 0.2)',
              '0 0 50px rgba(99, 102, 241, 0.5)',
              '0 0 20px rgba(99, 102, 241, 0.2)'
            ]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-24 h-24 rounded-2xl bg-primary flex items-center justify-center mb-8 relative z-10"
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </motion.div>

        {/* Background Rays */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-full blur-[100px] animate-pulse-slow pointer-events-none" />

        {/* Text */}
        <h1 className="text-3xl font-black text-white tracking-widest mb-2">RIFT</h1>
        <motion.p
          key={messageIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-foreground-muted font-mono text-sm"
        >
          {LOADING_MESSAGES[messageIndex]}
        </motion.p>

        {/* Progress Bar */}
        <div className="w-64 h-1 bg-white/10 rounded-full mt-8 overflow-hidden">
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-1/2 h-full bg-gradient-to-r from-transparent via-primary to-transparent"
          />
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;