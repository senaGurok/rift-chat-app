import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Volume2, Video, Settings2, Activity, RefreshCw, AlertCircle, Lock, BarChart2 } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import { useVoiceStore } from '../../stores/useVoiceStore';
import Button from '../ui/Button';
import DynamicsVisualizer from '../audio/DynamicsVisualizer';
import { AudioContextManager } from '../../lib/audio/AudioContextManager';

const DeviceSettingsModal: React.FC = () => {
  const { isDeviceSettingsOpen, closeDeviceSettings, settings, updateSettings } = useVoiceStore();
  
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);
  const [outputs, setOutputs] = useState<MediaDeviceInfo[]>([]);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  
  // REAL TIME AUDIO STATE
  const [volumeLevel, setVolumeLevel] = useState(0); // 0-100
  const [gainReduction, setGainReduction] = useState(0); // dB
  const [isOutputSupported, setIsOutputSupported] = useState(true);
  
  // Refs
  const animationFrameRef = useRef<number>(0);
  const manager = useRef(AudioContextManager.getInstance());

  const initDevicesAndTest = async () => {
    setPermissionError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          deviceId: settings.inputDeviceId !== 'default' ? { ideal: settings.inputDeviceId } : undefined
        }, 
        video: false 
      });
      
      setPermissionGranted(true);
      
      // Stop the temp stream immediately, we just needed it for permissions/labels
      // The real analysis happens via the global AudioContextManager which should be running if user is connected
      // If user is NOT connected to a channel, we might need a local analysis context here.
      // For Phase 5, let's assume we tap into the main engine or start a temp one.
      
      // Enumerate Devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      setInputs(devices.filter(d => d.kind === 'audioinput'));
      setOutputs(devices.filter(d => d.kind === 'audiooutput'));
      setCameras(devices.filter(d => d.kind === 'videoinput'));
      
      // Cleanup temp stream
      stream.getTracks().forEach(t => t.stop());

      // Start Visualizer Loop from Global Engine
      const loop = () => {
        // Assuming Engine is running (if not connected, we might see 0s, which is fine for now)
        // In a real app, we would spin up a local AudioContext here for preview.
        // For this demo, we'll read from the singleton.
        
        const vol = manager.current.getAudioLevels();
        const gr = manager.current.getGainReduction();
        
        setVolumeLevel(vol);
        setGainReduction(gr);
        
        animationFrameRef.current = requestAnimationFrame(loop);
      };
      loop();

    } catch (err: any) {
      console.error("Media Error:", err);
      setPermissionGranted(false);
      setInputs([]);
      setOutputs([]);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionError("Mikrofon izni reddedildi. Lütfen tarayıcı ayarlarından izin verin.");
      } else {
        setPermissionError("Cihazlara erişilemiyor: " + err.message);
      }
    }
  };

  useEffect(() => {
    if (!isDeviceSettingsOpen) return;
    setIsOutputSupported('setSinkId' in HTMLMediaElement.prototype);
    initDevicesAndTest();

    navigator.mediaDevices.addEventListener('devicechange', initDevicesAndTest);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      navigator.mediaDevices.removeEventListener('devicechange', initDevicesAndTest);
    };
  }, [isDeviceSettingsOpen, settings.inputDeviceId]);

  if (!isDeviceSettingsOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={closeDeviceSettings}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl h-[700px] flex bg-surface-elevated rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        >
          {/* Left: Controls */}
          <div className="w-1/3 bg-surface p-6 border-r border-white/5 flex flex-col overflow-y-auto custom-scrollbar">
             <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Settings2 className="text-primary" />
                Ayarlar
             </h2>

             {/* DEVICE SELECTORS */}
             <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
                     <Mic size={14} /> Giriş Cihazı
                   </label>
                   <select 
                      value={settings.inputDeviceId} 
                      onChange={(e) => updateSettings({ inputDeviceId: e.target.value })}
                      className="w-full bg-surface-elevated border border-white/10 rounded-lg p-2 text-sm text-foreground outline-none focus:border-primary transition-colors duration-fast"
                      disabled={!permissionGranted}
                   >
                      {inputs.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                   </select>
                </div>

                <div className="space-y-2">
                   <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
                     <Volume2 size={14} /> Çıkış Cihazı
                   </label>
                   <select 
                      value={settings.outputDeviceId} 
                      onChange={(e) => updateSettings({ outputDeviceId: e.target.value })}
                      className="w-full bg-surface-elevated border border-white/10 rounded-lg p-2 text-sm text-foreground outline-none focus:border-primary transition-colors duration-fast"
                      disabled={!isOutputSupported || !permissionGranted}
                   >
                      {outputs.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                   </select>
                </div>
             </div>

             <div className="h-[1px] bg-white/5 w-full my-6" />

             {/* DSP TOGGLES */}
             <div className="space-y-4">
                <h3 className="text-xs font-bold text-foreground uppercase flex items-center gap-2 mb-2">
                   <Activity size={14} className="text-purple-400" /> Sinyal İşleme
                </h3>
                
                <Toggle 
                   label="Gürültü Kapısı (Gate)" 
                   checked={settings.noiseSuppression} 
                   onChange={(v) => updateSettings({ noiseSuppression: v })} 
                />
                <Toggle 
                   label="Kompresör / AGC" 
                   checked={settings.autoGainControl} 
                   onChange={(v) => updateSettings({ autoGainControl: v })} 
                />
                <Toggle 
                   label="Yüksek Geçiren (HPF)" 
                   checked={settings.highPassFilter} 
                   onChange={(v) => updateSettings({ highPassFilter: v })} 
                />
                <Toggle 
                   label="Yanko Önleme" 
                   checked={settings.echoCancellation} 
                   onChange={(v) => updateSettings({ echoCancellation: v })} 
                />
             </div>
          </div>

          {/* Right: Visualization */}
          <div className="flex-1 bg-black/20 p-6 flex flex-col relative">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                   <BarChart2 size={16} className="text-success" />
                   Gerçek Zamanlı Analiz
                </h3>
                <div className="flex gap-4 text-xs font-mono">
                   <span className="text-foreground-muted">IN: <span className="text-foreground">{(volumeLevel * 0.8 - 80).toFixed(1)} dB</span></span>
                   <span className="text-foreground-muted">GR: <span className="text-yellow-400">{gainReduction.toFixed(1)} dB</span></span>
                </div>
             </div>

             <div className="flex-1 bg-surface-elevated rounded-xl border border-white/10 overflow-hidden relative shadow-inner">
                {/* Visualizer Canvas */}
                <DynamicsVisualizer 
                   inputLevel={volumeLevel}
                   gateThreshold={-45} // Hardcoded in processor currently
                   compThreshold={-24} // Hardcoded in processor currently
                   compRatio={12}      // Hardcoded
                   gainReduction={gainReduction}
                   isActive={settings.noiseSuppression || settings.autoGainControl}
                />
                
                {/* Overlay Grid Labels handled inside canvas now for precision */}
             </div>

             <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                   <div className="text-xs text-foreground-muted mb-1">Gürültü Eşiği</div>
                   <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-surface-hover rounded-full overflow-hidden">
                         <div className="h-full bg-danger w-[40%]" /> 
                      </div>
                      <span className="text-xs font-bold text-foreground">-45dB</span>
                   </div>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                   <div className="text-xs text-foreground-muted mb-1">Sıkıştırma Oranı</div>
                   <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-surface-hover rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500 w-[70%]" /> 
                      </div>
                      <span className="text-xs font-bold text-foreground">12:1</span>
                   </div>
                </div>
             </div>
             
             <div className="absolute top-4 right-4">
               <button onClick={closeDeviceSettings} className="text-foreground-muted hover:text-foreground bg-black/40 p-2 rounded-full hover:bg-white/10 transition-colors duration-fast">
                 <X size={20} />
               </button>
             </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const Toggle = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (v: boolean) => void }) => (
  <div className="flex items-center justify-between bg-surface-elevated p-3 rounded-lg border border-white/5 cursor-pointer hover:border-white/20 transition-all" onClick={() => onChange(!checked)}>
    <span className="text-xs text-foreground-secondary font-medium">{label}</span>
    <button 
      className={`w-8 h-4 rounded-full relative transition-colors duration-fast pointer-events-none ${checked ? 'bg-success' : 'bg-surface-elevated'}`}
    >
      <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all shadow ${checked ? 'left-4.5' : 'left-0.5'}`} />
    </button>
  </div>
);

export default DeviceSettingsModal;