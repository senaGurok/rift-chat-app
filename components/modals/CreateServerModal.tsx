// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Camera, ChevronRight, Compass } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const CreateServerModal: React.FC = () => {
  const { isCreateServerOpen, closeCreateServer, createServer, joinServerByCode } = useServerStore();
  const [mode, setMode] = useState<'create' | 'join'>('create');

  // Create State
  const [serverName, setServerName] = useState('');
  const [iconPreview, setIconPreview] = useState<string | null>(null);

  // Join State
  const [inviteCode, setInviteCode] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  if (!isCreateServerOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName.trim()) return;
    createServer(serverName, iconPreview || undefined);
    resetForm();
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    setIsJoining(true);
    setJoinError(null);

    const success = await joinServerByCode(inviteCode);
    setIsJoining(false);

    if (success) {
      closeCreateServer();
      resetForm();
    } else {
      setJoinError('Davet kodu geçersiz veya süresi dolmuş.');
    }
  };

  const resetForm = () => {
    setServerName('');
    setIconPreview(null);
    setInviteCode('');
    setJoinError(null);
    setMode('create');
  };

  const handleMockUpload = () => {
    const seeds = ['Community', 'Gaming', 'Tech', 'Art', 'Chill'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
    setIconPreview(`https://api.dicebear.com/7.x/shapes/svg?seed=${randomSeed}-${Date.now()}`);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-md p-4" onClick={closeCreateServer}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <GlassPane className="overflow-hidden shadow-2xl" intensity="high">
            {/* Mode Switcher */}
            <div className="flex border-b border-white/5">
              <button
                onClick={() => setMode('create')}
                className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors duration-fast duration-fast ${mode === 'create' ? 'bg-white/5 text-foreground' : 'text-foreground-muted hover:text-foreground'}`}
              >
                Oluştur
              </button>
              <button
                onClick={() => setMode('join')}
                className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors duration-fast duration-fast ${mode === 'join' ? 'bg-white/5 text-foreground' : 'text-foreground-muted hover:text-foreground'}`}
              >
                Katıl
              </button>
            </div>

            {mode === 'create' ? (
              <form onSubmit={handleCreateSubmit}>
                <div className="p-6 text-center">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Sunucunu Oluştur</h2>
                  <p className="text-foreground-secondary text-sm">
                    Kendi topluluğuna hayat ver. Arkadaşlarınla takılabileceğin bir alan yarat.
                  </p>
                </div>

                <div className="px-6 pb-6 space-y-6">
                  <div className="flex justify-center">
                    <div onClick={handleMockUpload} className="relative group cursor-pointer">
                      <div className={`
                        w-24 h-24 rounded-full border-2 border-dashed flex items-center justify-center transition-all duration-fast overflow-hidden
                        ${iconPreview ? 'border-transparent' : 'border-foreground-muted group-hover:border-primary bg-black/20'}
                      `}>
                        {iconPreview ? (
                          <img src={iconPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-1 text-foreground-muted group-hover:text-primary transition-colors duration-fast duration-fast">
                            <Camera size={24} />
                            <span className="text-[10px] font-bold uppercase">Yükle</span>
                          </div>
                        )}
                      </div>
                      <div className="absolute -top-1 -right-1 bg-primary rounded-full p-1 shadow-md pointer-events-none">
                        <PlusIcon />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground-secondary uppercase">Sunucu Adı</label>
                    <input
                      type="text"
                      value={serverName}
                      onChange={(e) => setServerName(e.target.value)}
                      placeholder="Rift Topluluğu"
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-white/10 text-foreground outline-none focus:border-primary transition-colors duration-fast duration-fast text-center font-medium"
                      autoFocus
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button type="button" onClick={closeCreateServer} className="text-sm text-foreground-muted hover:text-foreground transition-colors duration-fast duration-fast">Vazgeç</button>
                    <Button type="submit" disabled={!serverName.trim()} size="md" className="px-8">
                      Oluştur
                      <ChevronRight size={16} />
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleJoinSubmit}>
                <div className="p-6 text-center">
                  <h2 className="text-2xl font-bold text-success mb-2">Sunucuya Katıl</h2>
                  <p className="text-foreground-secondary text-sm">
                    Aşağıya bir davet kodu veya bağlantısı girerek mevcut bir topluluğa katıl.
                  </p>
                </div>

                <div className="px-6 pb-6 space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground-secondary uppercase">Davet Bağlantısı</label>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="https://rift.gg/ornek-kod"
                      className="w-full px-4 py-3 rounded-xl bg-surface border border-white/10 text-foreground outline-none focus:border-success transition-colors duration-fast duration-fast"
                      autoFocus
                    />
                    {joinError && (
                      <p className="text-xs text-danger mt-1">{joinError}</p>
                    )}
                  </div>

                  <div className="bg-surface/50 p-4 rounded-xl border border-white/5">
                    <h4 className="text-xs font-bold text-foreground uppercase mb-2 flex items-center gap-2">
                      <Compass size={14} />
                      Örnek Kodlar
                    </h4>
                    <div className="space-y-1 text-sm text-foreground-muted cursor-pointer">
                      <p onClick={() => setInviteCode('rift.gg/community-rift')} className="hover:text-success transition-colors duration-fast duration-fast">rift.gg/community-rift</p>
                      <p onClick={() => setInviteCode('rift.gg/gaming-rift')} className="hover:text-success transition-colors duration-fast duration-fast">rift.gg/gaming-rift</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button type="button" onClick={closeCreateServer} className="text-sm text-foreground-muted hover:text-foreground transition-colors duration-fast duration-fast">Vazgeç</button>
                    <Button type="submit" disabled={!inviteCode.trim() || isJoining} size="md" className="px-8 bg-success hover:bg-success/90">
                      {isJoining ? 'Katılıyor...' : 'Katıl'}
                      <ChevronRight size={16} />
                    </Button>
                  </div>
                </div>
              </form>
            )}

            <button onClick={closeCreateServer} className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors duration-fast duration-fast">
              <X size={20} />
            </button>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const PlusIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

export default CreateServerModal;