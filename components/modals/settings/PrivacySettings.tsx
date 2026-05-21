// RISK: 🟢 LOW
import React from 'react';
import { Eye, UserPlus, Server } from 'lucide-react';
import { useSettingsStore } from '../../../stores/useSettingsStore';

const PrivacySettings: React.FC = () => {
  const { privacy, updatePrivacy, updateDiscovery } = useSettingsStore();
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Gizlilik & Güvenlik</h2>
        <p className="text-foreground-muted text-sm">Kimlerin seninle iletişim kurabileceğini ve verilerinin nasıl kullanılacağını yönet.</p>
      </div>

      {/* DM Scanning */}
      <div className="space-y-4">
         <h3 className="text-xs font-bold text-foreground-secondary uppercase">Güvenli Direkt Mesajlaşma</h3>
         <div className="flex flex-col gap-2">
            <RadioCard 
               title="Beni Güvende Tut" 
               desc="Herkesin direkt mesajlarını tara. (Önerilen)" 
               active={privacy.dmScanLevel === 'safe'} 
               onClick={() => updatePrivacy({ dmScanLevel: 'safe' })}
               color="green"
            />
            <RadioCard 
               title="Arkadaşların İyidir" 
               desc="Herkesin mesajlarını tara, arkadaşlar hariç." 
               active={privacy.dmScanLevel === 'medium'} 
               onClick={() => updatePrivacy({ dmScanLevel: 'medium' })}
               color="yellow"
            />
            <RadioCard 
               title="Tarama Yapma" 
               desc="Güvenlik riski oluşturabilir. Tehlikeli içeriklere maruz kalabilirsin." 
               active={privacy.dmScanLevel === 'unsafe'} 
               onClick={() => updatePrivacy({ dmScanLevel: 'unsafe' })}
               color="red"
            />
         </div>
      </div>

      <div className="h-[1px] bg-white/5 w-full" />

      {/* Server Privacy Defaults */}
      <div className="space-y-4">
         <h3 className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <Server size={14} /> Sunucu Gizlilik Varsayılanları
         </h3>
         <ToggleRow 
            label="Sunucu üyelerinden gelen direkt mesajlara izin ver" 
            desc="Bu ayar katıldığın yeni sunucular için geçerli olacaktır. Mevcut sunucuları etkilemez."
            checked={privacy.allowServerDMs}
            onChange={(v) => updatePrivacy({ allowServerDMs: v })}
         />
         <ToggleRow 
            label="Sunucularda yaş sınırlaması olan kanallara erişim isteği" 
            desc="Yetişkin içerikli kanalları görüntülemeden önce uyarı göster."
            checked={privacy.enableAgeGated}
            onChange={(v) => updatePrivacy({ enableAgeGated: v })}
         />
      </div>

      <div className="h-[1px] bg-white/5 w-full" />

      {/* Discovery */}
      <div className="space-y-4">
         <h3 className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <UserPlus size={14} /> Keşfedilebilirlik
         </h3>
         <div className="bg-surface rounded-xl border border-white/5 p-4 space-y-4">
            <p className="text-sm text-foreground-secondary mb-2">Sana kimler arkadaşlık isteği gönderebilir?</p>
            <div className="flex flex-col gap-2">
               <CheckboxRow 
                 label="Herkes" 
                 checked={privacy.discovery.everyone} 
                 onChange={(v) => updateDiscovery({ everyone: v })} 
               />
               <CheckboxRow 
                 label="Arkadaşların Arkadaşları" 
                 checked={privacy.discovery.friendsOfFriends} 
                 onChange={(v) => updateDiscovery({ friendsOfFriends: v })}
               />
               <CheckboxRow 
                 label="Sunucu Üyeleri" 
                 checked={privacy.discovery.serverMembers} 
                 onChange={(v) => updateDiscovery({ serverMembers: v })}
               />
            </div>
         </div>
      </div>

      {/* Data */}
      <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex items-start gap-3">
         <Eye size={20} className="text-blue-400 shrink-0 mt-0.5" />
         <div>
            <h4 className="text-sm font-bold text-foreground">Veri Kullanımı</h4>
            <p className="text-xs text-foreground-secondary mt-1">
               Rift, deneyimini iyileştirmek için anonim kullanım verileri toplar. Bu veriler asla üçüncü taraflarla satılmaz.
            </p>
            <button className="text-xs text-blue-400 hover:text-blue-300 mt-2 font-bold hover:underline">
               Veri Politikamızı İncele
            </button>
         </div>
      </div>
    </div>
  );
};

const RadioCard = ({ title, desc, active, onClick, color }: any) => {
   const colors = {
      green: 'bg-success',
      yellow: 'bg-yellow-500',
      red: 'bg-danger'
   };
   
   return (
      <div 
         onClick={onClick}
         className={`
            flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all
            ${active 
               ? 'bg-white/10 border-white/20' 
               : 'bg-surface border-white/5 hover:bg-white/5'}
         `}
      >
         <div>
            <div className={`font-bold text-sm ${active ? 'text-foreground' : 'text-foreground-secondary'}`}>{title}</div>
            <div className="text-xs text-foreground-muted mt-0.5">{desc}</div>
         </div>
         <div className={`
            w-5 h-5 rounded-full border-2 flex items-center justify-center
            ${active ? 'border-white' : 'border-foreground-faint'}
         `}>
            {active && <div className={`w-2.5 h-2.5 rounded-full ${colors[color as keyof typeof colors]}`} />}
         </div>
      </div>
   );
};

const ToggleRow = ({ label, desc, checked, onChange }: any) => {
   return (
      <div className="flex items-start justify-between gap-4">
         <div>
            <div className="text-sm font-medium text-foreground">{label}</div>
            {desc && <div className="text-xs text-foreground-muted mt-0.5">{desc}</div>}
         </div>
         <button 
            onClick={() => onChange(!checked)}
            className={`w-10 h-6 rounded-full relative transition-colors duration-fast shrink-0 ${checked ? 'bg-success' : 'bg-foreground-faint'}`}
         >
            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all shadow ${checked ? 'left-5' : 'left-1'}`} />
         </button>
      </div>
   );
};

const CheckboxRow = ({ label, checked, onChange }: any) => {
   return (
      <div 
         className="flex items-center gap-3 cursor-pointer group"
         onClick={() => onChange(!checked)}
      >
         <div className={`
            w-5 h-5 rounded border flex items-center justify-center transition-colors duration-fast
            ${checked ? 'bg-primary border-primary' : 'bg-black/20 border-white/20 group-hover:border-white/40'}
         `}>
            {checked && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
         </div>
         <span className={`text-sm ${checked ? 'text-foreground' : 'text-foreground-secondary group-hover:text-foreground-secondary'}`}>{label}</span>
      </div>
   );
};

export default PrivacySettings;