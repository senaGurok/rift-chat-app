// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Monitor, Zap, AlertTriangle } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import { useAuthStore } from '../../stores/useAuthStore';
import { RiftTier } from '../../types';

interface ScreenShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (resolution: '720p' | '1080p' | '4k', fps: 30 | 60) => void;
}

const ScreenShareModal: React.FC<ScreenShareModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const { user } = useAuthStore();
  const [resolution, setResolution] = useState<'720p' | '1080p' | '4k'>('720p');
  const [fps, setFps] = useState<30 | 60>(30);

  if (!isOpen || !user) return null;

  // Tier Restrictions
  const can1080p = user.tier === RiftTier.PRO || user.tier === RiftTier.ULTRA;
  const can4k = user.tier === RiftTier.ULTRA;
  const can60fps = user.tier !== RiftTier.STANDARD;

  const handleConfirm = () => {
    onConfirm(resolution, fps);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg"
        >
          <GlassPane className="flex flex-col overflow-hidden" intensity="high">
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/20">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Monitor className="text-primary" />
                Yayın Kalitesi
              </h2>
              <button onClick={onClose} className="text-foreground-muted hover:text-foreground"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-6">
              
              <div className="bg-surface/50 p-4 rounded-xl border border-white/5 flex gap-3 text-sm text-foreground-secondary">
                 <AlertTriangle size={20} className="text-yellow-400 shrink-0" />
                 <p>Tarayıcı güvenlik politikaları gereği, bir sonraki adımda paylaşmak istediğiniz ekranı veya pencereyi seçmeniz istenecektir.</p>
              </div>

              {/* Resolution Select */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Çözünürlük</label>
                <div className="grid grid-cols-3 gap-3">
                  <QualityButton 
                    label="720p" 
                    active={resolution === '720p'} 
                    onClick={() => setResolution('720p')} 
                  />
                  <QualityButton 
                    label="1080p" 
                    active={resolution === '1080p'} 
                    onClick={() => can1080p && setResolution('1080p')}
                    locked={!can1080p}
                    badge="PRO"
                  />
                  <QualityButton 
                    label="Kaynak (4K)" 
                    active={resolution === '4k'} 
                    onClick={() => can4k && setResolution('4k')}
                    locked={!can4k}
                    badge="ULTRA"
                  />
                </div>
              </div>

              {/* FPS Select */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Kare Hızı</label>
                <div className="grid grid-cols-2 gap-3">
                  <QualityButton 
                    label="30 FPS" 
                    active={fps === 30} 
                    onClick={() => setFps(30)} 
                  />
                  <QualityButton 
                    label="60 FPS" 
                    active={fps === 60} 
                    onClick={() => can60fps && setFps(60)}
                    locked={!can60fps}
                    badge="PLUS"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-black/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>İptal</Button>
              <Button onClick={handleConfirm} className="px-8 shadow-lg shadow-primary/20">
                Yayını Başlat
              </Button>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

interface QualityButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  locked?: boolean;
  badge?: string;
}

const QualityButton: React.FC<QualityButtonProps> = ({ label, active, onClick, locked, badge }) => (
  <button
    onClick={onClick}
    disabled={locked}
    className={`
      relative p-3 rounded-xl border transition-all flex flex-col items-center justify-center gap-1
      ${active 
        ? 'bg-primary text-foreground border-primary shadow-lg shadow-primary/20' 
        : locked 
          ? 'bg-black/20 text-foreground-faint border-white/5 cursor-not-allowed opacity-60' 
          : 'bg-surface text-foreground-secondary border-white/5 hover:border-white/20 hover:text-foreground'}
    `}
  >
    <span className="font-bold text-sm">{label}</span>
    {locked && <Zap size={12} className="text-accent" />}
    {badge && !active && (
      <span className="absolute -top-2 -right-2 text-[8px] bg-accent text-foreground px-1.5 py-0.5 rounded border border-surface font-bold">
        {badge}
      </span>
    )}
  </button>
);

export default ScreenShareModal;