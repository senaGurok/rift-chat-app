// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pin, X, MessageSquare, ExternalLink, Loader2 } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';
import { useUIStore } from '../../stores/useUIStore';
import GlassPane from '../ui/GlassPane';
import { Channel } from '../../types';

interface PinnedMessagesPaneProps {
  channel: Channel;
}

const PinnedMessagesPane: React.FC<PinnedMessagesPaneProps> = ({ channel }) => {
  const { pinnedMessages, togglePin, fetchPinnedMessages } = useChatStore();
  const { togglePinnedMessages } = useUIStore();

  useEffect(() => {
    fetchPinnedMessages(channel.id);
  }, [channel.id]);

  const pins = pinnedMessages[channel.id] || [];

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
          <Pin size={18} className="text-foreground-muted rotate-45" />
          Sabitlenen Mesajlar
        </div>
        <button onClick={togglePinnedMessages} className="p-1 rounded hover:bg-white/10 text-foreground-muted hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-surface/50">
        {pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-foreground-faint opacity-60">
            <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mb-4">
               <Pin size={40} />
            </div>
            <p className="text-sm">Bu kanalda sabitlenmiş mesaj yok.</p>
            <p className="text-xs mt-2 text-center max-w-[200px]">Önemli mesajları sağ tık menüsünden sabitleyebilirsin.</p>
          </div>
        ) : (
          pins.map((msg) => (
            <GlassPane key={msg.id} className="p-3 group relative" intensity="low">
              <div className="flex items-start gap-3">
                <img src={msg.user.avatarUrl} className="w-8 h-8 rounded-full bg-surface-hover" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-white text-xs">{msg.user.displayName || msg.user.username}</span>
                    <span className="text-[10px] text-foreground-faint">
                      {new Date(msg.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-foreground-secondary line-clamp-4">{msg.content}</p>
                </div>
              </div>
              
              {/* Actions Overlay */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-surface/80 rounded-lg p-0.5 border border-white/10 backdrop-blur-sm">
                <button 
                  onClick={() => togglePin(msg.channelId, msg.id)}
                  className="p-1.5 text-foreground-muted hover:text-white hover:bg-white/10 rounded" 
                  title="Kaldır"
                >
                  <X size={12} />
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

export default PinnedMessagesPane;