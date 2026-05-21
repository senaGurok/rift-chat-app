// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wand2, Radio, Bot, Mic2, Activity, Sliders, Save, RefreshCw, Box, MoveHorizontal, Waves } from 'lucide-react';
import { useVoiceStore, VoiceEffectType, EQ_PRESETS } from '../../stores/useVoiceStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const EFFECTS: { id: VoiceEffectType; name: string; icon: any; color: string; desc: string }[] = [
  { id: 'none', name: 'Normal', icon: Mic2, color: 'text-foreground', desc: 'Doğal sesiniz.' },
  { id: 'radio', name: 'Telsiz', icon: Radio, color: 'text-yellow-400', desc: 'Walkie-talkie efekti.' },
  { id: 'robot', name: 'Robot', icon: Bot, color: 'text-blue-400', desc: 'Mekanik ve metalik.' },
  { id: 'echo', name: 'Mağara', icon: Wand2, color: 'text-purple-400', desc: 'Derin yankı ve atmosfer.' },
];

const VoiceFXModal: React.FC = () => {
  const { isVoiceFXOpen, toggleVoiceFX, setVoiceEffect, settings, setEqGain, setEqPreset, updateSettings } = useVoiceStore();
  const [activeTab, setActiveTab] = useState<'fx' | 'eq' | 'spatial'>('fx');

  if (!isVoiceFXOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/60 backdrop-blur-md p-4" onClick={toggleVoiceFX}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg"
        >
          <GlassPane className="overflow-hidden shadow-2xl ring-1 ring-white/10 flex flex-col max-h-[85vh]" intensity="high">
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/20">
              <div className="flex items-center gap-4">
                 <button 
                   onClick={() => setActiveTab('fx')}
                   className={`flex items-center gap-2 font-bold transition-colors duration-fast ${activeTab === 'fx' ? 'text-foreground' : 'text-foreground-muted hover:text-foreground'}`}
                 >
                   <Wand2 size={20} className={activeTab === 'fx' ? 'text-accent' : ''} />
                   Efektler
                 </button>
                 <div className="w-[1px] h-4 bg-white/10" />
                 <button 
                   onClick={() => setActiveTab('eq')}
                   className={`flex items-center gap-2 font-bold transition-colors duration-fast ${activeTab === 'eq' ? 'text-foreground' : 'text-foreground-muted hover:text-foreground'}`}
                 >
                   <Activity size={20} className={activeTab === 'eq' ? 'text-success' : ''} />
                   Ekolayzır
                 </button>
                 <div className="w-[1px] h-4 bg-white/10" />
                 <button 
                   onClick={() => setActiveTab('spatial')}
                   className={`flex items-center gap-2 font-bold transition-colors duration-fast ${activeTab === 'spatial' ? 'text-foreground' : 'text-foreground-muted hover:text-foreground'}`}
                 >
                   <Box size={20} className={activeTab === 'spatial' ? 'text-blue-400' : ''} />
                   Atmosfer
                 </button>
              </div>
              <button onClick={toggleVoiceFX} className="text-foreground-muted hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            {/* TAB: FX */}
            {activeTab === 'fx' && (
              <div className="p-4 grid grid-cols-1 gap-2">
                {EFFECTS.map((fx) => {
                  const isActive = settings.voiceEffect === fx.id;
                  const Icon = fx.icon;
                  return (
                    <button
                      key={fx.id}
                      onClick={() => setVoiceEffect(fx.id)}
                      className={`
                        flex items-center gap-4 p-3 rounded-xl border transition-all group text-left
                        ${isActive ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(88,101,242,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}
                      `}
                    >
                      <div className={`p-3 rounded-full ${isActive ? 'bg-primary text-foreground' : 'bg-black/20 ' + fx.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <div className={`font-bold ${isActive ? 'text-foreground' : 'text-foreground-secondary'}`}>{fx.name}</div>
                        <div className="text-xs text-foreground-muted">{fx.desc}</div>
                      </div>
                      {isActive && <div className="ml-auto w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_currentColor]" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB: SPATIAL & ATMOSPHERE */}
            {activeTab === 'spatial' && (
              <div className="p-6 flex flex-col gap-8">
                 <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between mb-4">
                       <label className="text-sm font-bold text-foreground flex items-center gap-2">
                         <Waves size={18} className="text-purple-400" /> Yankı (Reverb)
                       </label>
                       <button 
                         onClick={() => updateSettings({ reverbEnabled: !settings.reverbEnabled })}
                         className={`w-10 h-6 rounded-full relative transition-colors duration-fast ${settings.reverbEnabled ? 'bg-success' : 'bg-foreground-faint'}`}
                       >
                         <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${settings.reverbEnabled ? 'left-5' : 'left-1'}`} />
                       </button>
                    </div>
                    
                    <div className={`space-y-4 transition-opacity ${settings.reverbEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                       <div className="space-y-2">
                          <div className="flex justify-between text-xs text-foreground-muted">
                             <span>Kuru (Dry)</span>
                             <span>Islak (Wet) - {settings.reverbMix}%</span>
                          </div>
                          <input 
                            type="range" min="0" max="100" 
                            value={settings.reverbMix}
                            onChange={(e) => updateSettings({ reverbMix: parseInt(e.target.value) })}
                            className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-purple-500"
                          />
                       </div>
                       <p className="text-[10px] text-foreground-faint">Mekansal derinlik katar. Stüdyo kalitesi için %10-20, mağara etkisi için %60+ önerilir.</p>
                    </div>
                 </div>

                 <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between mb-4">
                       <label className="text-sm font-bold text-foreground flex items-center gap-2">
                         <MoveHorizontal size={18} className="text-blue-400" /> Konum (Pan)
                       </label>
                       <button onClick={() => updateSettings({ spatialPan: 0 })} className="text-[10px] text-foreground-muted hover:text-foreground">SIFIRLA</button>
                    </div>
                    
                    <div className="space-y-2">
                       <div className="flex justify-between text-xs text-foreground-muted">
                          <span>Sol</span>
                          <span>Merkez</span>
                          <span>Sağ</span>
                       </div>
                       <input 
                         type="range" min="-1" max="1" step="0.1"
                         value={settings.spatialPan}
                         onChange={(e) => updateSettings({ spatialPan: parseFloat(e.target.value) })}
                         className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-blue-500"
                       />
                    </div>
                 </div>
              </div>
            )}

            {/* TAB: EQ */}
            {activeTab === 'eq' && (
              <div className="p-6 flex flex-col gap-6">
                 {/* EQ Header Controls */}
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <label className="text-xs font-bold text-foreground-secondary uppercase">10-Bant Ekolayzır</label>
                       <button 
                         onClick={() => updateSettings({ eqEnabled: !settings.eqEnabled })}
                         className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors duration-fast ${settings.eqEnabled ? 'bg-success text-foreground' : 'bg-surface-hover text-foreground-muted'}`}
                       >
                         {settings.eqEnabled ? 'AÇIK' : 'KAPALI'}
                       </button>
                    </div>
                    <select 
                      value={settings.eqPresetId}
                      onChange={(e) => setEqPreset(e.target.value)}
                      className="bg-surface border border-white/10 rounded-lg px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
                    >
                      <option value="custom">Özel Ayar</option>
                      {EQ_PRESETS.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                 </div>

                 {/* Graphic EQ Sliders */}
                 <div className={`flex justify-between items-end h-40 gap-2 transition-opacity ${settings.eqEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none grayscale'}`}>
                    {['32', '63', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'].map((label, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 h-full flex-1">
                         <div className="relative flex-1 w-full flex justify-center bg-black/20 rounded-full py-1">
                            <div className="absolute top-2 bottom-2 w-0.5 bg-white/10" />
                            <div className="absolute top-1/2 left-1 right-1 h-0.5 bg-white/5" />
                            <input 
                              type="range" min="-12" max="12" step="1"
                              value={settings.eqGains[i]}
                              onChange={(e) => setEqGain(i, parseFloat(e.target.value))}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              title={`${label}: ${settings.eqGains[i]}dB`}
                            />
                            <motion.div 
                              className="w-3 h-3 rounded-full bg-primary border border-white shadow-lg z-0 pointer-events-none"
                              animate={{ top: `${50 - ((settings.eqGains[i] / 12) * 50)}%` }}
                              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                              style={{ position: 'absolute' }}
                            />
                            <motion.div 
                              className={`w-1 rounded-full absolute left-1/2 -translate-x-1/2 ${settings.eqGains[i] > 0 ? 'bg-success/50' : 'bg-danger/50'}`}
                              animate={{ 
                                top: settings.eqGains[i] > 0 ? `${50 - ((settings.eqGains[i] / 12) * 50)}%` : '50%',
                                height: `${Math.abs(settings.eqGains[i] / 12) * 50}%`
                              }}
                            />
                         </div>
                         <span className="text-[9px] text-foreground-muted font-mono">{label}</span>
                      </div>
                    ))}
                 </div>
                 
                 <div className="flex justify-between items-center text-[10px] text-foreground-faint">
                    <button onClick={() => setEqPreset('flat')} className="hover:text-foreground flex items-center gap-1"><RefreshCw size={10} /> Sıfırla</button>
                    <span>±12dB Aralığı</span>
                 </div>
              </div>
            )}
            
            <div className="p-3 bg-black/20 text-center border-t border-white/5">
               <p className="text-[10px] text-foreground-faint">
                 {activeTab === 'fx' ? 'Efektler yazılımsaldır.' : 'DSP zinciri: EQ -> Reverb -> Pan -> Limiter'}
               </p>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default VoiceFXModal;
