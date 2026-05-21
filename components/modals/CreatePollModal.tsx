// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, BarChart2 } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

interface CreatePollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (question: string, options: string[], allowMultiple: boolean) => void;
}

const CreatePollModal: React.FC<CreatePollModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);

  if (!isOpen) return null;

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOption = () => {
    if (options.length < 10) setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim());
    if (question.trim() && validOptions.length >= 2) {
      onSubmit(question, validOptions, allowMultiple);
      onClose();
      // Reset
      setQuestion('');
      setOptions(['', '']);
      setAllowMultiple(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md"
        >
          <GlassPane className="overflow-hidden" intensity="high">
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/20">
              <div className="flex items-center gap-2 text-foreground font-bold">
                <BarChart2 size={20} className="text-primary" />
                Anket Oluştur
              </div>
              <button onClick={onClose} className="text-foreground-muted hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Soru</label>
                <input 
                  type="text" 
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Bu akşam ne oynayalım?"
                  className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Seçenekler</label>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                  {options.map((opt, i) => (
                    <div key={i} className="flex gap-2">
                      <input 
                        type="text" 
                        value={opt}
                        onChange={(e) => handleOptionChange(i, e.target.value)}
                        placeholder={`Seçenek ${i + 1}`}
                        className="flex-1 px-4 py-2.5 rounded-lg bg-surface border border-white/5 text-foreground outline-none focus:border-white/20 transition-colors duration-fast"
                      />
                      {options.length > 2 && (
                        <button 
                          type="button" 
                          onClick={() => removeOption(i)}
                          className="p-2 text-foreground-faint hover:text-danger transition-colors duration-fast"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {options.length < 10 && (
                  <button 
                    type="button" 
                    onClick={addOption}
                    className="flex items-center gap-2 text-sm text-primary hover:text-accent transition-colors duration-fast mt-2"
                  >
                    <Plus size={16} />
                    Seçenek Ekle
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center justify-between mb-6">
                   <label className="text-sm text-foreground-secondary">Çoklu seçime izin ver</label>
                   <input 
                     type="checkbox" 
                     checked={allowMultiple} 
                     onChange={(e) => setAllowMultiple(e.target.checked)}
                     className="w-5 h-5 rounded border-foreground-faint bg-surface text-primary focus:ring-primary"
                   />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={!question.trim() || options.filter(o => o.trim()).length < 2}
                >
                  Anketi Başlat
                </Button>
              </div>
            </form>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreatePollModal;