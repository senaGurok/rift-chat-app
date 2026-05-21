// RISK: 🟢 LOW
import React from 'react';
import { Volume2, Mail, Smartphone, Monitor } from 'lucide-react';
import { useSettingsStore } from '../../../stores/useSettingsStore';

const NotificationsSettings: React.FC = () => {
  const { notifications, updateNotifications, updateSoundSettings } = useSettingsStore();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Bildirimler</h2>
        <p className="text-foreground-muted text-sm">Hangi durumlarda rahatsız edilmek istediğini seç.</p>
      </div>

      <div className="space-y-6">
         {/* System Notifications */}
         <Section title="Sistem Bildirimleri" icon={Monitor}>
            <ToggleRow 
              label="Masaüstü Bildirimlerini Etkinleştir" 
              desc="Rift arkaplandayken bildirim göster." 
              checked={notifications.desktop} 
              onChange={(v) => updateNotifications({ desktop: v })}
            />
            <ToggleRow 
              label="Okunmamış Mesaj Rozeti" 
              desc="Uygulama ikonunda kırmızı nokta göster." 
              checked={notifications.badges}
              onChange={(v) => updateNotifications({ badges: v })}
            />
            <ToggleRow 
              label="Görev Çubuğu Yanıp Sönmesi" 
              desc="Önemli bir mesaj geldiğinde ikonu parlat." 
              checked={notifications.taskbarFlash}
              onChange={(v) => updateNotifications({ taskbarFlash: v })}
            />
         </Section>

         {/* Sounds */}
         <Section title="Sesler" icon={Volume2}>
            <ToggleRow 
              label="Mesaj Sesi" 
              checked={notifications.sounds.message} 
              onChange={(v) => updateSoundSettings({ message: v })}
            />
            <ToggleRow 
              label="PTT Aktivasyon Sesi" 
              checked={notifications.sounds.ptt} 
              onChange={(v) => updateSoundSettings({ ptt: v })}
            />
            <ToggleRow 
              label="Kullanıcı Katılma/Ayrılma Sesi" 
              desc="Sesli kanallarda birisi girdiğinde ses çal." 
              checked={notifications.sounds.userJoin} 
              onChange={(v) => updateSoundSettings({ userJoin: v })}
            />
            <ToggleRow 
              label="Susturma/Sağırlaştırma Sesi" 
              checked={notifications.sounds.mute} 
              onChange={(v) => updateSoundSettings({ mute: v })}
            />
         </Section>

         {/* Email */}
         <Section title="E-Posta" icon={Mail}>
            <ToggleRow 
              label="İletişim E-postaları" 
              desc="Yeni özellikler ve güncellemeler hakkında bilgi al." 
              checked={notifications.email.communication} 
              onChange={(v) => updateNotifications({ email: { ...notifications.email, communication: v } })}
            />
            <ToggleRow 
              label="Sosyal E-postalar" 
              desc="Arkadaşlık istekleri ve mesajlar hakkında özet al." 
              checked={notifications.email.social} 
              onChange={(v) => updateNotifications({ email: { ...notifications.email, social: v } })}
            />
         </Section>

         {/* Push Notifications (Mobile) */}
         <Section title="Mobil Push Bildirimleri" icon={Smartphone}>
            <ToggleRow 
              label="Uzakta olduğumda gönder" 
              desc="Sadece masaüstünde aktif olmadığımda telefonuma bildirim gönder." 
              checked={notifications.mobilePush}
              onChange={(v) => updateNotifications({ mobilePush: v })}
            />
         </Section>
      </div>
    </div>
  );
};

const Section = ({ title, icon: Icon, children }: any) => (
   <div className="space-y-4">
      <h3 className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2 border-b border-white/5 pb-2">
         <Icon size={14} /> {title}
      </h3>
      <div className="space-y-4 px-2">
         {children}
      </div>
   </div>
);

const ToggleRow = ({ label, desc, checked, onChange }: any) => {
   return (
      <div className="flex items-center justify-between">
         <div className="pr-4">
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

export default NotificationsSettings;