// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Hash, Tag } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import { useChatStore } from '../../stores/useChatStore';
import { User, ForumTag } from '../../types';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  channelId: string;
  currentUser: User;
  availableTags: ForumTag[];
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose, channelId, currentUser, availableTags }) => {
  const { createForumPost } = useChatStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    
    createForumPost(channelId, title, content, selectedTags, currentUser);
    onClose();
    setTitle('');
    setContent('');
    setSelectedTags([]);
  };

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(t => t !== tagId));
    } else {
      if (selectedTags.length < 3) {
        setSelectedTags([...selectedTags, tagId]);
      }
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl"
        >
          <GlassPane className="overflow-hidden flex flex-col max-h-[90vh]" intensity="high">
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/20">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Hash className="text-primary" />
                Yeni Konu Başlat
              </h2>
              <button onClick={onClose} className="text-foreground-muted hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground-secondary uppercase">Başlık</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="İlgi çekici bir başlık gir..."
                  className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white outline-none focus:border-primary transition-colors text-lg font-bold"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground-secondary uppercase">İçerik</label>
                <textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Neyden bahsetmek istersin?"
                  className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white outline-none focus:border-primary transition-colors min-h-[150px] resize-none"
                />
              </div>

              {availableTags.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
                    <Tag size={12} /> Etiketler (Maks 3)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => {
                      const isSelected = selectedTags.includes(tag.id);
                      return (
                        <button
                          type="button"
                          key={tag.id}
                          onClick={() => toggleTag(tag.id)}
                          className={`
                            px-3 py-1.5 rounded-full text-xs font-bold border transition-all
                            ${isSelected 
                              ? 'bg-white text-black border-white' 
                              : 'bg-transparent text-foreground-secondary border-white/10 hover:border-white/30'}
                          `}
                        >
                          {tag.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </form>

            <div className="p-4 border-t border-white/5 bg-black/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>Vazgeç</Button>
              <Button onClick={handleSubmit} disabled={!title.trim() || !content.trim()}>
                Yayınla
              </Button>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreatePostModal;