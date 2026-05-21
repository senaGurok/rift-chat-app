// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderPlus, X } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const CreateCategoryModal: React.FC = () => {
  const { 
    isCreateCategoryOpen, 
    closeCreateCategory, 
    createCategory, 
    activeServerId 
  } = useServerStore();

  const [categoryName, setCategoryName] = useState('');

  if (!isCreateCategoryOpen || !activeServerId) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    createCategory(activeServerId, categoryName);
    setCategoryName('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={closeCreateCategory}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
        >
          <GlassPane className="w-full max-w-sm overflow-hidden" intensity="high">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">Kategori Oluştur</h2>
                <button onClick={closeCreateCategory} className="text-foreground-muted hover:text-foreground"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground-secondary uppercase">Kategori Adı</label>
                  <input 
                    type="text" 
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value.toUpperCase())}
                    placeholder="YENİ KATEGORİ"
                    className="w-full px-4 py-2.5 rounded-lg bg-black/20 border border-white/10 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                    autoFocus
                  />
                </div>
                
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="ghost" type="button" onClick={closeCreateCategory}>İptal</Button>
                  <Button type="submit" disabled={!categoryName.trim()}>Oluştur</Button>
                </div>
              </form>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateCategoryModal;