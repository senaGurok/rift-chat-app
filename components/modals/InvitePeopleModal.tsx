// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Link, Clock, Settings2 } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const InvitePeopleModal: React.FC = () => {
  const { isInvitePeopleOpen, closeInvitePeople, activeServerId, servers } = useServerStore();
  const { addToast } = useNotificationStore();

  const [copied, setCopied] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expireTime, setExpireTime] = useState('7d');
  const [maxUses, setMaxUses] = useState('unlimited');

  const server = servers.find(s => s.id === activeServerId);

  // Generate invite code and build full URL dynamically
  const generateInviteCode = () => {
    if (!server) return '';
    return `${server.name.toLowerCase().replace(/\s/g, '')}-${Math.floor(Math.random() * 9999)}`;
  };

  useEffect(() => {
    if (server) {
      const code = generateInviteCode();
      // Use dynamic origin for domain independence
      setInviteLink(`${window.location.origin}/invite/${code}`);
    }
  }, [server]);

  if (!isInvitePeopleOpen || !server) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    addToast({
      type: 'success',
      title: 'Bağlantı Kopyalandı',
      message: 'Davet bağlantısı panoya kopyalandı.',
      duration: 2000
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={closeInvitePeople}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <GlassPane className="overflow-hidden" intensity="high">
            <div className="p-6 relative">
              <button onClick={closeInvitePeople} className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors duration-fast duration-fast">
                <X size={20} />
              </button>

              <h2 className="text-xl font-bold text-foreground mb-1">
                Arkadaşlarını davet et: <span className="text-primary">{server.name}</span>
              </h2>
              <p className="text-foreground-muted text-sm mb-6">
                Bu bağlantıyı arkadaşınla paylaş ve topluluğunu büyüt.
              </p>

              {/* Link Input */}
              <div className="space-y-2 mb-4">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Bu bağlantıyı arkadaşına gönder</label>
                <div className="flex bg-surface border border-white/10 rounded-xl overflow-hidden focus-within:border-primary transition-colors duration-fast duration-fast">
                  <div className="flex-1 px-3 py-3 text-foreground font-mono text-sm truncate flex items-center gap-2">
                    <Link size={16} className="text-foreground-faint" />
                    {inviteLink}
                  </div>
                  <button
                    onClick={handleCopy}
                    className={`
                      px-6 font-bold text-sm transition-all duration-fast flex items-center gap-2
                      ${copied ? 'bg-success text-foreground' : 'bg-primary text-foreground hover:bg-primary-hover'}
                    `}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
              </div>

              {/* Quick Settings Toggle */}
              <div className="flex items-center justify-between">
                <p className="text-xs text-foreground-muted">
                  Davet bağlantısı <span className="text-foreground font-medium">7 gün</span> içinde sona erer.
                </p>
                <button
                  onClick={() => setSettingsOpen(!settingsOpen)}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <Settings2 size={12} />
                  Bağlantıyı Düzenle
                </button>
              </div>

              {/* Advanced Settings */}
              <AnimatePresence>
                {settingsOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 mt-4 border-t border-white/5 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-foreground-secondary uppercase">Süre Sonu</label>
                          <select
                            value={expireTime}
                            onChange={(e) => setExpireTime(e.target.value)}
                            className="w-full bg-surface border border-white/10 rounded-lg p-2 text-sm text-foreground outline-none focus:border-primary"
                          >
                            <option value="30m">30 Dakika</option>
                            <option value="1h">1 Saat</option>
                            <option value="6h">6 Saat</option>
                            <option value="12h">12 Saat</option>
                            <option value="1d">1 Gün</option>
                            <option value="7d">7 Gün</option>
                            <option value="never">Asla</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-foreground-secondary uppercase">Maksimum Kullanım</label>
                          <select
                            value={maxUses}
                            onChange={(e) => setMaxUses(e.target.value)}
                            className="w-full bg-surface border border-white/10 rounded-lg p-2 text-sm text-foreground outline-none focus:border-primary"
                          >
                            <option value="unlimited">Limitsiz</option>
                            <option value="1">1 Kullanım</option>
                            <option value="5">5 Kullanım</option>
                            <option value="10">10 Kullanım</option>
                            <option value="25">25 Kullanım</option>
                            <option value="50">50 Kullanım</option>
                          </select>
                        </div>
                      </div>

                      <div className="text-right">
                        <Button size="sm" onClick={() => {
                          const code = generateInviteCode();
                          setInviteLink(`${window.location.origin}/invite/${code}`);
                          addToast({ type: 'info', title: 'Yeni Bağlantı', message: 'Bağlantı ayarları güncellendi.' });
                        }}>
                          Yeni Bağlantı Oluştur
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer with Recently Active */}
            <div className="bg-white/5 p-4 border-t border-white/5">
              <div className="flex items-center gap-3 opacity-60">
                <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center text-success">
                  <Link size={16} />
                </div>
                <div className="text-xs text-foreground-secondary">
                  <p>İpucu: Davet bağlantısını sunucu kanalına yapıştırarak hızlıca paylaşabilirsin.</p>
                </div>
              </div>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InvitePeopleModal;