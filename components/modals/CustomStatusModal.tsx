// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Smile, Clock, Trash2 } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useAuthStore } from '../../stores/useAuthStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import EmojiPicker from '../chat/EmojiPicker';

const SUGGESTIONS = [
  { emoji: '👋', text: 'Selamlar!' },
  { emoji: '🎮', text: 'Oyun oynuyor' },
  { emoji: '🎧', text: 'Müzik dinliyor' },
  { emoji: '💻', text: 'Kod yazıyor' },
  { emoji: '☕', text: 'Kahve molası' },
];

const DURATIONS = [
  { label: 'Bugünlük', value: 'today' },
  { label: '4 Saat', value: '4h' },
  { label: '1 Saat', value: '1h' },
  { label: '30 Dakika', value: '30m' },
  { label: 'Silinene kadar', value: 'never' },
];

const CustomStatusModal: React.FC = () => {
  const { isCustomStatusOpen, toggleCustomStatus } = useUIStore();
  const { user, updateProfile } = useAuthStore();
  
  const [statusText, setStatusText] = useState(user?.customStatus?.text || '');
  const [emoji, setEmoji] = useState(user?.customStatus?.emoji || '💬');
  const [duration, setDuration] = useState('never');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  if (!isCustomStatusOpen) return null;

  const handleSave = () => {
    let expiresAt: string | undefined;
    const now = new Date();

    switch (duration) {
      case '30m': now.setMinutes(now.getMinutes() + 30); expiresAt = now.toISOString(); break;
      case '1h': now.setHours(now.getHours() + 1); expiresAt = now.toISOString(); break;
      case '4h': now.setHours(now.getHours() + 4); expiresAt = now.toISOString(); break;
      case 'today': now.setHours(23, 59, 59, 999); expiresAt = now.toISOString(); break;
      default: expiresAt = undefined;
    }

    updateProfile({
      customStatus: {
        text: statusText,
        emoji,
        expiresAt
      }
    });
    toggleCustomStatus();
  };

  const handleClear = () => {
    updateProfile({ customStatus: undefined });
    setStatusText('');
    setEmoji('💬');
    toggleCustomStatus();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={toggleCustomStatus}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <GlassPane className="overflow-hidden" intensity="high">
            <div className="p-6 relative">
              <button onClick={toggleCustomStatus} className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors duration-fast">
                <X size={20} />
              </button>
              
              <h2 className="text-xl font-bold text-foreground mb-6">Özel Durum Ayarla</h2>

              <div className="space-y-6">
                {/* Input Area */}
                <div className="flex gap-2 relative">
                  <button 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="w-12 h-12 bg-black/20 border border-white/10 rounded-xl flex items-center justify-center text-2xl hover:bg-white/5 transition-colors duration-fast"
                  >
                    {emoji}
                  </button>
                  
                  {showEmojiPicker && (
                    <div className="absolute top-14 left-0 z-50">
                      <EmojiPicker 
                        onSelectEmoji={(e) => { setEmoji(e); setShowEmojiPicker(false); }}
                        onSelectGif={() => {}}
                        onSelectSticker={() => {}}
                      />
                    </div>
                  )}

                  <input 
                    type="text" 
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                    placeholder="Ne yapıyorsun?"
                    className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                    autoFocus
                  />
                  
                  {statusText && (
                    <button onClick={() => setStatusText('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-faint hover:text-foreground">
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* Suggestions */}
                <div>
                  <h3 className="text-xs font-bold text-foreground-muted uppercase mb-2">Önerilenler</h3>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s, i) => (
                      <button 
                        key={i}
                        onClick={() => { setEmoji(s.emoji); setStatusText(s.text); }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-colors duration-fast text-sm text-foreground-secondary"
                      >
                        <span>{s.emoji}</span>
                        <span>{s.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <h3 className="text-xs font-bold text-foreground-muted uppercase mb-2 flex items-center gap-2">
                    <Clock size={12} />
                    Temizle
                  </h3>
                  <select 
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm text-foreground outline-none focus:border-primary"
                  >
                    {DURATIONS.map(d => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-2">
                  <button 
                    onClick={handleClear}
                    className="text-foreground-muted hover:text-danger text-sm font-medium flex items-center gap-2 transition-colors duration-fast"
                  >
                    <Trash2 size={16} /> Durumu Temizle
                  </button>
                  <div className="flex gap-3">
                    <Button variant="ghost" onClick={toggleCustomStatus}>İptal</Button>
                    <Button onClick={handleSave}>Kaydet</Button>
                  </div>
                </div>
              </div>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CustomStatusModal;