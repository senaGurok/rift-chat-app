// RISK: 🟢 LOW
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Volume2, Video, Activity, RefreshCw } from 'lucide-react';
import { useVoiceStore } from '../../../stores/useVoiceStore';
import GlassPane from '../../ui/GlassPane';
import Button from '../../ui/Button';

// Yardımcı Toggle Bileşeni
const ToggleRow = ({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange?: (v: boolean) => void }) => (
  <div className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5 hover:border-white/10 transition-colors duration-fast">
     <div className="pr-4">
        <h4 className="text-foreground font-medium text-sm">{label}</h4>
        {desc && <p className="text-xs text-foreground-muted mt-0.5">{desc}</p>}
     </div>
     <button 
       onClick={() => onChange && onChange(!checked)}
       className={`w-10 h-6 rounded-full relative transition-colors duration-fast ${checked ? 'bg-success' : 'bg-foreground-faint'}`}
     >
       <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all shadow ${checked ? 'left-5' : 'left-1'}`} />
     </button>
  </div>
);

const AudioVideoSettings: React.FC = () => {
  const { settings, updateSettings } = useVoiceStore();
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);
  const [outputs, setOutputs] = useState<MediaDeviceInfo[]>([]);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const refreshDevices = async () => {
    try {
      // İzin istemek için geçici stream (cihaz isimlerini görebilmek için)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      
      const devices = await navigator.mediaDevices.enumerateDevices();
      setInputs(devices.filter(d => d.kind === 'audioinput'));
      setOutputs(devices.filter(d => d.kind === 'audiooutput'));
      setCameras(devices.filter(d => d.kind === 'videoinput'));
      
      // Stream'i hemen kapat
      stream.getTracks().forEach(t => t.stop());
    } catch (e) {
      console.warn("Cihaz izinleri alınamadı:", e);
    }
  };

  useEffect(() => {
    refreshDevices();
    navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
    return () => navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
  }, []);

  const toggleVideoPreview = async () => {
    if (isPreviewing) {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
      setIsPreviewing(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { deviceId: settings.videoDeviceId !== 'default' ? settings.videoDeviceId : undefined } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsPreviewing(true);
      } catch (e) {
        console.error("Kamera açılamadı:", e);
      }
    }
  };

  // Cleanup preview on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(t => t.stop());
      }
    };
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Ses & Görüntü</h2>
        <p className="text-foreground-muted text-sm">Giriş ve çıkış cihazlarını yapılandır.</p>
      </div>

      {/* Input / Output Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <Mic size={14} /> Giriş Cihazı (Mikrofon)
          </label>
          <div className="relative">
            <select 
              className="w-full bg-surface border border-white/10 rounded-xl p-3 text-foreground outline-none focus:border-primary transition-colors duration-fast appearance-none" 
              value={settings.inputDeviceId} 
              onChange={(e) => updateSettings({ inputDeviceId: e.target.value })}
            >
              <option value="default">Varsayılan Sistem Cihazı</option>
              {inputs.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || `Mikrofon (${d.deviceId.slice(0,4)}...)`}</option>)}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-foreground-muted">▼</div>
          </div>
          
          {/* Input Volume Slider */}
          <div className="mt-3">
             <div className="flex justify-between text-xs text-foreground-muted mb-1">
                <span>Giriş Hassasiyeti</span>
                <span>{settings.inputVolume}%</span>
             </div>
             <input 
               type="range" 
               min="0" max="200"
               value={settings.inputVolume}
               onChange={(e) => updateSettings({ inputVolume: parseInt(e.target.value) })}
               className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-primary"
             />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <Volume2 size={14} /> Çıkış Cihazı (Hoparlör)
          </label>
          <div className="relative">
            <select 
              className="w-full bg-surface border border-white/10 rounded-xl p-3 text-foreground outline-none focus:border-primary transition-colors duration-fast appearance-none" 
              value={settings.outputDeviceId} 
              onChange={(e) => updateSettings({ outputDeviceId: e.target.value })}
            >
              <option value="default">Varsayılan Sistem Cihazı</option>
              {outputs.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || `Hoparlör (${d.deviceId.slice(0,4)}...)`}</option>)}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-foreground-muted">▼</div>
          </div>

          {/* Output Volume Slider */}
          <div className="mt-3">
             <div className="flex justify-between text-xs text-foreground-muted mb-1">
                <span>Çıkış Sesi</span>
                <span>{settings.outputVolume}%</span>
             </div>
             <input 
               type="range" 
               min="0" max="200"
               value={settings.outputVolume}
               onChange={(e) => updateSettings({ outputVolume: parseInt(e.target.value) })}
               className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-primary"
             />
          </div>
        </div>
      </div>

      {/* Video Settings */}
      <div className="pt-6 border-t border-white/5 space-y-4">
         <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <Video size={14} /> Kamera Ayarları
         </label>
         
         <div className="flex gap-4">
            <div className="flex-1">
               <select 
                  className="w-full bg-surface border border-white/10 rounded-xl p-3 text-foreground outline-none focus:border-primary transition-colors duration-fast mb-4" 
                  value={settings.videoDeviceId} 
                  onChange={(e) => updateSettings({ videoDeviceId: e.target.value })}
               >
                  <option value="default">Varsayılan Kamera</option>
                  {cameras.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || `Kamera (${d.deviceId.slice(0,4)}...)`}</option>)}
               </select>
               <Button onClick={toggleVideoPreview} variant="secondary" size="sm">
                  {isPreviewing ? 'Testi Durdur' : 'Videoyu Test Et'}
               </Button>
            </div>
            
            {/* Video Preview Box */}
            <div className="w-48 aspect-video bg-black/40 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center relative">
               <video 
                 ref={videoRef} 
                 autoPlay 
                 muted 
                 playsInline 
                 className={`w-full h-full object-cover ${!isPreviewing ? 'hidden' : ''}`} 
               />
               {!isPreviewing && <div className="text-xs text-foreground-faint">Önizleme Kapalı</div>}
            </div>
         </div>
      </div>

      {/* Advanced Processing */}
      <div className="pt-6 border-t border-white/5 space-y-4">
         <h3 className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
            <Activity size={14} className="text-purple-400" /> Gelişmiş Ses İşleme
         </h3>
         
         <div className="grid grid-cols-1 gap-3">
           <ToggleRow 
             label="Gürültü Azaltma (Noise Suppression)" 
             desc="Arkaplan seslerini (klavye, fan vb.) yapay zeka ile filtreler." 
             checked={settings.noiseSuppression}
             onChange={(v) => updateSettings({ noiseSuppression: v })}
           />
           <ToggleRow 
             label="Yanko Önleme (Echo Cancellation)" 
             desc="Hoparlörden gelen sesin tekrar mikrofona girmesini engeller." 
             checked={settings.echoCancellation}
             onChange={(v) => updateSettings({ echoCancellation: v })}
           />
           <ToggleRow 
             label="Otomatik Kazanç (AGC)" 
             desc="Ses seviyenizi otomatik olarak dengeler, bağırmanıza gerek kalmaz." 
             checked={settings.autoGainControl}
             onChange={(v) => updateSettings({ autoGainControl: v })}
           />
         </div>
      </div>
    </div>
  );
};

export default AudioVideoSettings;