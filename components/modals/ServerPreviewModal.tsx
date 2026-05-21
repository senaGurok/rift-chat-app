// RISK: 🟢 LOW
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Zap, Shield, Globe, Clock, CheckCircle2 } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const ServerPreviewModal: React.FC = () => {
  const { previewServer, closeServerPreview, joinServer } = useServerStore();

  if (!previewServer) return null;

  const handleJoin = () => {
    joinServer(previewServer);
    closeServerPreview();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[180] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={closeServerPreview}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-surface-elevated rounded-[24px] overflow-hidden shadow-2xl relative border border-white/10"
        >
          {/* Banner Hero */}
          <div className="h-64 relative bg-surface">
            <img 
              src={previewServer.bannerUrl || `https://picsum.photos/seed/${previewServer.id}/800/300`} 
              className="w-full h-full object-cover" 
              alt="Banner" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
            <button onClick={closeServerPreview} className="absolute top-4 right-4 bg-black/40 text-foreground p-2 rounded-full hover:bg-black/60 backdrop-blur-sm transition-colors duration-fast border border-white/10">
              <X size={20} />
            </button>
          </div>

          <div className="px-8 pb-8 -mt-20 relative">
            <div className="flex justify-between items-end mb-8">
              <div className="flex gap-5 items-end">
                <div className="w-28 h-28 rounded-2xl p-1 bg-surface-elevated shadow-2xl relative">
                  <img src={previewServer.iconUrl} className="w-full h-full rounded-[20px] object-cover bg-surface-hover" alt="Icon" />
                  {previewServer.isVerified && (
                    <div className="absolute -bottom-2 -right-2 bg-surface-elevated rounded-full p-1">
                       <CheckCircle2 size={24} className="text-primary fill-primary/20" />
                    </div>
                  )}
                </div>
                <div className="mb-2">
                  <h2 className="text-3xl font-black text-foreground flex items-center gap-2 drop-shadow-md">
                    {previewServer.name}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-foreground-secondary mt-1 font-medium">
                    <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
                      <div className="w-2 h-2 bg-success rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
                      {previewServer.presenceCount?.toLocaleString()} Çevrimiçi
                    </span>
                    <span className="flex items-center gap-1.5 text-foreground-muted">
                      <Users size={14} />
                      {previewServer.memberCount?.toLocaleString()} Üye
                    </span>
                  </div>
                </div>
              </div>
              <Button size="lg" onClick={handleJoin} className="mb-2 px-8 shadow-xl shadow-primary/20 h-12 text-base">
                Sunucuya Katıl
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="col-span-2 space-y-8">
                <div>
                  <h3 className="text-xs font-bold text-foreground-muted uppercase mb-3 tracking-widest">Hakkında</h3>
                  <p className="text-foreground leading-relaxed text-sm">
                    {previewServer.description || "Bu topluluğun bir açıklaması yok, ancak harika bir yer olduğuna eminiz. Katılarak sohbet etmeye başla!"}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-foreground-muted uppercase mb-4 tracking-widest">Sunucu Özellikleri</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <FeatureItem icon={Shield} title="Güvenli Ortam" desc="Aktif moderasyon" />
                    <FeatureItem icon={Zap} title="Boost Seviyesi 2" desc="Yüksek kalite ses" />
                    <FeatureItem icon={Globe} title="Global" desc="Uluslararası üye" />
                    <FeatureItem icon={Clock} title="7/24 Aktif" desc="Her zaman online" />
                  </div>
                </div>
              </div>

              {/* Sidebar Info */}
              <div className="space-y-4">
                <GlassPane className="p-5 space-y-4" intensity="low">
                  <h4 className="text-xs font-bold text-foreground uppercase border-b border-white/5 pb-2">Bilgiler</h4>
                  <InfoRow label="Oluşturulma" value="1 Yıl Önce" />
                  <InfoRow label="Dil" value={previewServer.region === 'tr' ? 'Türkçe' : 'İngilizce'} />
                  <InfoRow label="Kategori" value={previewServer.tags?.[0] || 'Topluluk'} />
                </GlassPane>

                {previewServer.tags && (
                  <div className="flex flex-wrap gap-2">
                    {previewServer.tags.map(tag => (
                      <span key={tag} className="text-xs bg-surface text-foreground-secondary px-3 py-1.5 rounded-lg border border-white/5 hover:border-white/20 transition-colors duration-fast cursor-default">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const FeatureItem = ({ icon: Icon, title, desc }: any) => (
  <div className="flex gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors duration-fast">
    <div className="p-2.5 bg-black/40 rounded-xl h-fit text-primary">
      <Icon size={18} />
    </div>
    <div>
      <h4 className="text-sm font-bold text-foreground">{title}</h4>
      <p className="text-xs text-foreground-muted">{desc}</p>
    </div>
  </div>
);

const InfoRow = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between text-sm">
    <span className="text-foreground-muted">{label}</span>
    <span className="text-foreground font-medium">{value}</span>
  </div>
);

export default ServerPreviewModal;