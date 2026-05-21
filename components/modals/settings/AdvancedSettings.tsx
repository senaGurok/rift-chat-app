// RISK: 🟢 LOW
import React from 'react';
import { Cpu, Terminal, Trash2, AlertTriangle, Zap } from 'lucide-react';
import Button from '../../ui/Button';
import { useSettingsStore } from '../../../stores/useSettingsStore';

const AdvancedSettings: React.FC = () => {
  const { advanced, updateAdvanced } = useSettingsStore();

  const handleClearCache = () => {
    if (confirm('Uygulama önbelleğini temizlemek istediğine emin misin? Bu işlem uygulamayı yeniden başlatacak.')) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Gelişmiş</h2>
        <p className="text-foreground-muted text-sm">Teknik ayarlar ve geliştirici araçları.</p>
      </div>

      <div className="space-y-6">
         {/* Performance */}
         <div className="bg-surface rounded-xl border border-white/5 p-4 space-y-4">
            <div className="flex items-start justify-between">
               <div className="flex gap-3">
                  <div className="p-2 bg-black/20 rounded-lg h-fit text-blue-400">
                     <Cpu size={20} />
                  </div>
                  <div>
                     <h3 className="font-bold text-foreground text-sm">Donanım İvmesi</h3>
                     <p className="text-xs text-foreground-muted mt-1 max-w-sm">
                        Rift'in daha akıcı çalışması için GPU'nuzu kullanır. Eğer görsel hatalar yaşıyorsanız bunu kapatın.
                     </p>
                  </div>
               </div>
               <Switch 
                 checked={advanced.hardwareAcceleration} 
                 onChange={(v) => updateAdvanced({ hardwareAcceleration: v })} 
               />
            </div>
            
            <div className="h-[1px] bg-white/5 w-full" />

            <div className="flex items-start justify-between">
               <div className="flex gap-3">
                  <div className="p-2 bg-black/20 rounded-lg h-fit text-yellow-400">
                     <Zap size={20} />
                  </div>
                  <div>
                     <h3 className="font-bold text-foreground text-sm">Azaltılmış Hareket</h3>
                     <p className="text-xs text-foreground-muted mt-1">
                        Arayüzdeki animasyonların miktarını ve hızını azaltır.
                     </p>
                  </div>
               </div>
               <Switch 
                 checked={advanced.reducedMotion} 
                 onChange={(v) => updateAdvanced({ reducedMotion: v })} 
               />
            </div>
         </div>

         {/* Developer */}
         <div className="bg-surface rounded-xl border border-white/5 p-4 flex items-start justify-between">
            <div className="flex gap-3">
               <div className="p-2 bg-black/20 rounded-lg h-fit text-success">
                  <Terminal size={20} />
               </div>
               <div>
                  <h3 className="font-bold text-foreground text-sm">Geliştirici Modu</h3>
                  <p className="text-xs text-foreground-muted mt-1 max-w-sm">
                     Bağlam menülerinde ID kopyalama seçeneğini gösterir ve debug araçlarını aktif eder.
                  </p>
               </div>
            </div>
            <Switch 
              checked={advanced.developerMode} 
              onChange={(v) => updateAdvanced({ developerMode: v })} 
            />
         </div>

         {/* Danger Zone */}
         <div className="mt-8 pt-6 border-t border-white/5">
            <h3 className="text-xs font-bold text-danger uppercase mb-4 flex items-center gap-2">
               <AlertTriangle size={14} /> Tehlikeli Bölge
            </h3>
            
            <div className="flex items-center justify-between p-4 border border-danger/20 bg-danger/5 rounded-xl">
               <div>
                  <div className="text-sm font-bold text-foreground">Önbelleği Temizle</div>
                  <div className="text-xs text-foreground-muted">Uygulama yavaşladıysa veya hatalı görünüyorsa deneyin.</div>
               </div>
               <Button variant="danger" size="sm" onClick={handleClearCache} leftIcon={<Trash2 size={14} />}>
                  Temizle & Yeniden Başlat
               </Button>
            </div>
         </div>
      </div>
    </div>
  );
};

const Switch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button 
    onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full relative transition-colors duration-fast shrink-0 ${checked ? 'bg-success' : 'bg-foreground-faint'}`}
  >
    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all shadow ${checked ? 'left-5' : 'left-1'}`} />
  </button>
);

export default AdvancedSettings;