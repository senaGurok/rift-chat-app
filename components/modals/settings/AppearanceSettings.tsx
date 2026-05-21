// RISK: 🟢 LOW
import React from 'react';
import { Palette, Type } from 'lucide-react';
import { useThemeStore } from '../../../stores/useThemeStore';
import { AppTheme } from '../../../types';

const AppearanceSettings: React.FC = () => {
  const { theme, setTheme } = useThemeStore();
  
  const themes: { id: AppTheme; label: string; color: string; desc: string }[] = [
    { id: 'dark', label: 'Rift Dark', color: '#121216', desc: 'Klasik karanlık mod.' },
    { id: 'light', label: 'Flashbang', color: '#f0f0f5', desc: 'Gözlerinizi kamaştırır.' },
    { id: 'amoled', label: 'OLED Black', color: '#000000', desc: 'Tam siyah, pil dostu.' },
    { id: 'cyberpunk', label: 'Neon City', color: '#302b63', desc: 'Synthwave estetiği.' },
    { id: 'nature', label: 'Forest', color: '#134e5e', desc: 'Doğa tonları.' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Görünüm</h2>
        <p className="text-foreground-muted text-sm">Rift'in nasıl görüneceğini özelleştir.</p>
      </div>
      
      <div>
         <h3 className="text-xs font-bold text-foreground-secondary uppercase mb-4 flex items-center gap-2">
           <Palette size={14} /> Tema Seçimi
         </h3>
         <div className="grid grid-cols-3 gap-4">
            {themes.map((t) => (
              <div 
                key={t.id} 
                onClick={() => setTheme(t.id)} 
                className={`
                  cursor-pointer rounded-xl border-2 overflow-hidden transition-all group relative
                  ${theme === t.id ? 'border-primary ring-2 ring-primary/20 scale-[1.02]' : 'border-white/10 hover:border-white/30'}
                `}
              >
                <div className="h-24 w-full relative transition-transform duration-500 group-hover:scale-110" style={{ backgroundColor: t.color }}>
                   {/* Mock UI Elements */}
                   <div className="absolute top-2 left-2 right-2 h-2 bg-white/10 rounded-full" />
                   <div className="absolute top-6 left-2 w-8 h-8 bg-white/10 rounded-full" />
                   <div className="absolute top-7 left-12 right-12 h-2 bg-white/10 rounded-full" />
                   <div className="absolute top-10 left-12 right-24 h-2 bg-white/10 rounded-full" />
                </div>
                <div className="bg-surface p-3 relative z-10">
                   <div className="text-sm font-bold text-foreground flex justify-between items-center">
                     {t.label}
                     {theme === t.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                   </div>
                   <div className="text-[10px] text-foreground-muted mt-1">{t.desc}</div>
                </div>
              </div>
            ))}
         </div>
      </div>

      <div className="pt-6 border-t border-white/5">
         <h3 className="text-xs font-bold text-foreground-secondary uppercase mb-4 flex items-center gap-2">
           <Type size={14} /> Erişilebilirlik
         </h3>
         
         <div className="space-y-6">
            <div className="space-y-3">
               <div className="flex justify-between text-sm text-foreground">
                  <span>Sohbet Yazı Boyutu</span>
                  <span className="text-primary font-mono">16px</span>
               </div>
               <input type="range" min="12" max="24" step="2" defaultValue="16" className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-primary" />
               <div className="flex justify-between text-[10px] text-foreground-faint font-mono px-1">
                  <span>12px</span>
                  <span>16px</span>
                  <span>24px</span>
               </div>
            </div>
            
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
               <p className="text-foreground-secondary text-sm">
                  Önizleme: <span className="text-foreground">Merhaba! Rift'in yazı boyutu bu şekilde görünecek.</span>
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;