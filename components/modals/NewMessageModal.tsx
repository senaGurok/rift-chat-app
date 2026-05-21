// RISK: 🟢 LOW
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, CheckCircle2, Circle } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useFriendStore } from '../../stores/useFriendStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const NewMessageModal: React.FC = () => {
  const { isNewMessageOpen, toggleNewMessage } = useUIStore();
  const { friends, startDM, createGroupDM } = useFriendStore();
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Filter only actual friends
  const availableFriends = useMemo(() => 
    friends.filter(f => f.relation === 'friend' && 
      (f.username.toLowerCase().includes(search.toLowerCase()) || 
       f.displayName?.toLowerCase().includes(search.toLowerCase()))
    ),
  [friends, search]);

  if (!isNewMessageOpen) return null;

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      if (selectedIds.length < 9) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 1) {
      startDM(selectedIds[0]);
    } else if (selectedIds.length > 1) {
      createGroupDM(selectedIds);
    }
    handleClose();
  };

  const handleClose = () => {
    setSelectedIds([]);
    setSearch('');
    toggleNewMessage();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={handleClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md h-[500px] flex flex-col"
        >
          <GlassPane className="flex-1 flex flex-col overflow-hidden" intensity="high">
            <div className="p-4 border-b border-white/5">
              <h2 className="text-lg font-bold text-foreground mb-2">Arkadaşlarını Seç</h2>
              <div className="relative">
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Arkadaş ara..."
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-foreground focus:border-primary outline-none transition-colors duration-fast"
                  autoFocus
                />
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
              </div>
              
              {/* Selected Chips */}
              {selectedIds.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3 max-h-16 overflow-y-auto custom-scrollbar">
                  {selectedIds.map(id => {
                    const friend = friends.find(f => f.id === id);
                    return (
                      <span key={id} className="flex items-center gap-1 bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded text-xs font-medium cursor-pointer hover:bg-primary/30" onClick={() => toggleSelection(id)}>
                        {friend?.displayName || friend?.username}
                        <X size={12} />
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              {availableFriends.length === 0 ? (
                <div className="text-center py-10 text-foreground-faint text-sm">
                  {search ? 'Sonuç bulunamadı.' : 'Hiç arkadaşın yok mu? 🥺'}
                </div>
              ) : (
                <div className="space-y-1">
                  {availableFriends.map(friend => {
                    const isSelected = selectedIds.includes(friend.id);
                    return (
                      <div 
                        key={friend.id}
                        onClick={() => toggleSelection(friend.id)}
                        className={`
                          flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors duration-fast group
                          ${isSelected ? 'bg-white/10' : 'hover:bg-white/5'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <img src={friend.avatarUrl} className="w-9 h-9 rounded-full bg-surface-hover" alt="" />
                          <div>
                            <div className="text-sm font-bold text-foreground group-hover:text-foreground">
                              {friend.displayName || friend.username}
                            </div>
                            <div className="text-xs text-foreground-muted">
                              {friend.status === 'online' ? 'Çevrimiçi' : friend.username}
                            </div>
                          </div>
                        </div>
                        <div className={`text-foreground-muted transition-colors duration-fast ${isSelected ? 'text-success' : 'group-hover:text-foreground-secondary'}`}>
                          {isSelected ? <CheckCircle2 size={20} className="fill-green-400/20" /> : <Circle size={20} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/5 bg-black/20 flex justify-end">
              <div className="flex gap-3 w-full">
                 <div className="flex-1 flex items-center text-xs text-foreground-muted">
                    {selectedIds.length === 0 ? 'Kimse seçilmedi' : `${selectedIds.length} kişi seçildi`}
                 </div>
                 <Button 
                   onClick={handleSubmit} 
                   disabled={selectedIds.length === 0}
                   className="px-6"
                 >
                   {selectedIds.length > 1 ? 'Grup Oluştur' : 'Mesaj Gönder'}
                 </Button>
              </div>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default NewMessageModal;