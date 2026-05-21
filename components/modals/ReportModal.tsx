// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useServerStore } from '../../stores/useServerStore';
import { useAuthStore } from '../../stores/useAuthStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const REPORT_REASONS = [
  'İstenmeyen İçerik (Spam)',
  'Taciz veya Zorbalık',
  'Nefret Söylemi',
  'Yasadışı İçerik',
  'Kişisel Bilgilerin Paylaşılması',
  'Diğer'
];

const ReportModal: React.FC = () => {
  const { reportData, closeReportModal } = useUIStore();
  const { addToast } = useNotificationStore();
  const { createReport, activeServerId } = useServerStore();
  const { user } = useAuthStore();
  
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!reportData || !activeServerId || !user) return null;

  const handleSubmit = () => {
    createReport(activeServerId, {
      reporterId: user.id,
      reporterName: user.displayName || user.username,
      targetId: reportData.targetId,
      targetType: reportData.type,
      reason: selectedReason || 'Diğer',
      description,
      contextData: reportData.context
    });

    setIsSubmitted(true);
    addToast({ type: 'info', title: 'Bildirim Alındı', message: 'Raporunuz güvenlik merkezine iletildi.' });
  };

  const handleClose = () => {
    closeReportModal();
    // Reset state after animation
    setTimeout(() => {
      setIsSubmitted(false);
      setSelectedReason(null);
      setDescription('');
    }, 200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={handleClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <GlassPane className="overflow-hidden" intensity="high">
            {!isSubmitted ? (
              <>
                <div className="p-6 bg-red-900/20 border-b border-danger/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-danger/20 rounded-lg">
                      <AlertTriangle size={24} className="text-danger" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Bildir</h2>
                      <p className="text-xs text-danger-muted">Topluluğu güvende tutmamıza yardım et.</p>
                    </div>
                  </div>
                  <button onClick={handleClose} className="text-foreground-muted hover:text-foreground">
                    <X size={20} />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground-secondary uppercase">Sebep Seçin</label>
                    <div className="grid gap-2">
                      {REPORT_REASONS.map(reason => (
                        <button
                          key={reason}
                          onClick={() => setSelectedReason(reason)}
                          className={`
                            w-full text-left px-4 py-3 rounded-xl border transition-all text-sm
                            ${selectedReason === reason 
                              ? 'bg-danger/10 border-red-500 text-foreground' 
                              : 'bg-black/20 border-white/5 text-foreground-secondary hover:bg-white/5'}
                          `}
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground-secondary uppercase">Açıklama (Opsiyonel)</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Daha fazla detay ver..."
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-foreground text-sm outline-none focus:border-red-500 resize-none h-24"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <Button variant="ghost" onClick={handleClose}>İptal</Button>
                    <Button 
                      variant="danger" 
                      onClick={handleSubmit} 
                      disabled={!selectedReason}
                    >
                      Raporu Gönder
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mb-4">
                  <ShieldCheck size={32} className="text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">Teşekkürler</h2>
                <p className="text-foreground-secondary text-sm mb-6">
                  Raporun alındı. Güvenlik ekibimiz en kısa sürede inceleyecektir. Eğer kural ihlali tespit edilirse gerekli işlemler yapılacaktır.
                </p>
                <Button onClick={handleClose} className="w-full">Tamam</Button>
              </div>
            )}
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ReportModal;