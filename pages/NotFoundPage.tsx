// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, RefreshCw } from 'lucide-react';
import Button from '../components/ui/Button';
import GlassPane from '../components/ui/GlassPane';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0a0a0c] p-4 relative overflow-hidden">
      {/* Background Glitch Effects */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] pointer-events-none animate-pulse-slow" />
      
      <GlassPane className="max-w-xl w-full p-12 text-center border-white/10 shadow-[0_0_100px_rgba(99,102,241,0.15)] flex flex-col items-center" intensity="strong">
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mb-8"
        >
           <h1 className="text-[150px] font-black text-transparent bg-clip-text bg-gradient-to-br from-rift-primary to-purple-600 leading-none tracking-tighter select-none glitch-text" data-text="404">
             404
           </h1>
           <div className="absolute -inset-1 bg-primary/20 blur-xl rounded-full opacity-50 animate-pulse" />
        </motion.div>
        
        <h2 className="text-3xl font-bold text-white mb-4">Sinyal Kayboldu</h2>
        <p className="text-foreground-secondary mb-10 text-lg leading-relaxed max-w-md mx-auto">
          Aradığınız frekans bu evrende mevcut değil. Kara deliğe sürüklenmiş veya hiç var olmamış olabilir.
        </p>
        
        <div className="flex gap-4 w-full max-w-sm">
          <Button 
            onClick={() => window.history.back()} 
            variant="secondary" 
            fullWidth
            leftIcon={<ArrowLeft size={18} />}
          >
            Geri Dön
          </Button>
          <Button 
            onClick={() => window.location.href = '/'} 
            fullWidth
            leftIcon={<Home size={18} />}
          >
            Ana Üs
          </Button>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5 w-full">
           <p className="text-xs text-foreground-faint font-mono">ERR_VOID_REFERENCE_EXCEPTION: 0x404</p>
        </div>
      </GlassPane>
    </div>
  );
};

export default NotFoundPage;