// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, X, ExternalLink, Trash2 } from 'lucide-react';
import { useChatStore, Message } from '../../stores/useChatStore';
import GlassPane from '../ui/GlassPane';

interface BookmarksPaneProps {
  onClose: () => void;
}

const BookmarksPane: React.FC<BookmarksPaneProps> = ({ onClose }) => {
  const { messages, toggleBookmark } = useChatStore();

  // Aggregate all bookmarked messages across ALL channels
  // Explicitly typing the array to fix TypeScript inference issues
  const allMessages: Message[] = (Object.values(messages) as Message[][]).flat();
  const bookmarks = allMessages.filter((m) => m.isBookmarked);

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="absolute top-0 right-0 h-full w-full md:w-[400px] z-20 shadow-2xl bg-surface border-l border-white/10 flex flex-col"
    >
      {/* Header */}
      <div className="h-12 px-4 flex items-center justify-between bg-surface border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2 font-bold text-white">
          <Bookmark size={18} className="text-yellow-500 fill-yellow-500" />
          Yer İmleri
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-foreground-muted hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-surface/50">
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-foreground-faint opacity-60">
            <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mb-4">
               <Bookmark size={40} />
            </div>
            <p className="text-sm">Henüz yer imi eklemedin.</p>
            <p className="text-xs mt-2 text-center max-w-[200px]">Mesajlara sağ tıklayarak kaydedebilirsin.</p>
          </div>
        ) : (
          bookmarks.map((msg) => (
            <GlassPane key={msg.id} className="p-3 group relative border-yellow-500/20" intensity="low">
              <div className="flex items-start gap-3">
                <img src={msg.user.avatarUrl} className="w-8 h-8 rounded-full bg-surface-hover" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-white text-xs">{msg.user.displayName || msg.user.username}</span>
                    <span className="text-[10px] text-foreground-faint">{msg.timestamp}</span>
                  </div>
                  <p className="text-xs text-foreground-secondary line-clamp-4">{msg.content}</p>
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-foreground-faint">
                     <span>#{msg.channelId} kanalında</span>
                  </div>
                </div>
              </div>
              
              {/* Actions Overlay */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-surface/80 rounded-lg p-0.5 border border-white/10 backdrop-blur-sm">
                <button 
                  onClick={() => toggleBookmark(msg.channelId, msg.id)}
                  className="p-1.5 text-foreground-muted hover:text-danger hover:bg-white/10 rounded" 
                  title="Kaldır"
                >
                  <Trash2 size={12} />
                </button>
                <button className="p-1.5 text-foreground-muted hover:text-white hover:bg-white/10 rounded" title="Mesaja Git">
                  <ExternalLink size={12} />
                </button>
              </div>
            </GlassPane>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default BookmarksPane;