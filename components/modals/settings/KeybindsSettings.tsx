// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import Button from '../../ui/Button';
import { useSettingsStore } from '../../../stores/useSettingsStore';
import { Keybind } from '../../../types';

const KeybindsSettings: React.FC = () => {
  const { keybinds, removeKeybind, addKeybind, resetKeybinds } = useSettingsStore();
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [recordedKeys, setRecordedKeys] = useState<string[]>([]);

  // Key Recorder Logic
  useEffect(() => {
    if (!recordingId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const keys: string[] = [];
      if (e.ctrlKey) keys.push('Control');
      if (e.shiftKey) keys.push('Shift');
      if (e.altKey) keys.push('Alt');
      if (e.metaKey) keys.push('Meta');
      
      // Add the main key if it's not a modifier
      if (!['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
        keys.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
      }

      setRecordedKeys(keys);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Finalize recording on key up (basic implementation)
      if (recordedKeys.length > 0) {
         // In a real app, we would update the existing keybind if editing, 
         // or complete the 'new' keybind flow. 
         // For this component structure, we'll just stop recording for now.
         setRecordingId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [recordingId, recordedKeys]);

  const handleAddNew = () => {
    const newBind: Keybind = {
      id: `custom-${Date.now()}`,
      action: 'Yeni Eylem',
      keys: ['Tuş Atanmadı']
    };
    addKeybind(newBind);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Tuş Atamaları</h2>
          <p className="text-foreground-muted text-sm">Klavye kısayollarını ve tuş kombinasyonlarını yönet.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={resetKeybinds} leftIcon={<RotateCcw size={14} />}>
           Varsayılan
        </Button>
      </div>

      <div className="bg-surface/50 border border-white/5 rounded-xl overflow-hidden">
         <div className="grid grid-cols-12 gap-4 p-3 border-b border-white/5 bg-black/20 text-xs font-bold text-foreground-muted uppercase tracking-wider">
            <div className="col-span-6">Eylem</div>
            <div className="col-span-5">Tuş Kombinasyonu</div>
            <div className="col-span-1"></div>
         </div>
         
         <div className="divide-y divide-white/5">
            {keybinds.map(bind => (
               <div key={bind.id} className="grid grid-cols-12 gap-4 p-4 items-center group hover:bg-white/5 transition-colors duration-fast">
                  <div className="col-span-6 font-medium text-foreground">
                     {bind.action}
                  </div>
                  <div className="col-span-5 flex flex-wrap gap-1">
                     {recordingId === bind.id ? (
                        <button 
                          onClick={() => setRecordingId(null)}
                          className="px-3 py-1 bg-danger/20 border border-red-500 text-danger rounded text-xs font-bold animate-pulse"
                        >
                           {recordedKeys.length > 0 ? recordedKeys.join(' + ') : 'TUŞLARA BASIN...'}
                        </button>
                     ) : (
                        <div 
                          className="flex flex-wrap gap-1 cursor-pointer"
                          onClick={() => { setRecordingId(bind.id); setRecordedKeys([]); }}
                        >
                          {bind.keys.map((key, i) => (
                             <kbd key={i} className="px-2 py-1 bg-black/40 border-b-2 border-white/10 rounded-md text-xs font-mono text-foreground-secondary min-w-[24px] text-center shadow-sm">
                                {key}
                             </kbd>
                          ))}
                        </div>
                     )}
                  </div>
                  <div className="col-span-1 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                     {!bind.isDefault && (
                       <button 
                         onClick={() => removeKeybind(bind.id)}
                         className="p-1.5 hover:bg-danger/20 text-foreground-faint hover:text-danger rounded transition-colors duration-fast"
                         title="Sil"
                       >
                          <Trash2 size={16} />
                       </button>
                     )}
                  </div>
               </div>
            ))}
         </div>
      </div>

      <div className="flex justify-center">
         <button 
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-dashed border-white/10 text-foreground-muted hover:text-foreground hover:border-white/30 hover:bg-white/5 transition-all"
            onClick={handleAddNew}
         >
            <Plus size={18} />
            Yeni Tuş Ataması Ekle
         </button>
      </div>
    </div>
  );
};

export default KeybindsSettings;