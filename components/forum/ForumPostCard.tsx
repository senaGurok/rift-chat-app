// RISK: 🟢 LOW
import React from 'react';
import { MessageSquare, Pin, Clock, Eye, MessageCircle } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';
import { Thread } from '../../types';
import { useServerStore } from '../../stores/useServerStore';
import { useUIStore } from '../../stores/useUIStore';
import GlassPane from '../ui/GlassPane';
import Avatar from '../ui/Avatar';

interface ForumPostCardProps {
  thread: Thread;
  onClick: () => void;
}

const ForumPostCard: React.FC<ForumPostCardProps> = ({ thread, onClick }) => {
  const { activeServerId, members, channels } = useServerStore();
  const { messages } = useChatStore();
  
  // Find creator details
  const creator = activeServerId 
    ? members[activeServerId]?.find(m => m.userId === thread.createdBy)?.user
    : null;

  // Find tags config for this channel
  const channel = activeServerId ? channels[activeServerId]?.find(c => c.id === thread.channelId) : null;
  const availableTags = channel?.availableTags || [];

  return (
    <div onClick={onClick} className="group cursor-pointer h-full">
      <GlassPane 
        className={`
          h-full p-4 flex flex-col transition-all duration-300 border-l-2
          ${thread.isPinned ? 'border-l-accent bg-surface/80' : 'border-l-transparent hover:border-l-primary bg-surface/40 hover:bg-surface/60'}
        `} 
        intensity="low"
        hoverEffect
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0 pr-4">
            <h3 className={`font-bold text-white text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors ${thread.isPinned ? 'flex items-center gap-2' : ''}`}>
              {thread.isPinned && <Pin size={16} className="text-accent shrink-0 rotate-45" />}
              {thread.name}
            </h3>
          </div>
          {creator && (
            <Avatar src={creator.avatarUrl} size="sm" username={creator.username} />
          )}
        </div>

        <p className="text-sm text-foreground-secondary line-clamp-3 mb-4 flex-1">
          {thread.contentPreview}
        </p>

        <div className="mt-auto space-y-3">
          {/* Tags */}
          {thread.tags && thread.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {thread.tags.map(tagId => {
                const tagConfig = availableTags.find(t => t.id === tagId) || { name: tagId, color: '#5865F2' };
                return (
                  <span 
                    key={tagId} 
                    className="text-[10px] px-2 py-0.5 rounded-full font-bold border border-white/5 opacity-80"
                    style={{ backgroundColor: `${tagConfig.color}30`, color: tagConfig.color }}
                  >
                    {tagConfig.name}
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-foreground-muted pt-2 border-t border-white/5">
             <div className="flex items-center gap-3">
               <span className="flex items-center gap-1" title="Mesajlar">
                 <MessageCircle size={14} /> {thread.messageCount}
               </span>
               <span className="flex items-center gap-1" title="Son Aktivite">
                 <Clock size={14} /> {new Date(thread.lastMessageAt).toLocaleDateString()}
               </span>
             </div>
             
             <div className="opacity-0 group-hover:opacity-100 transition-opacity text-primary font-bold flex items-center gap-1">
               Görüntüle <MessageSquare size={14} />
             </div>
          </div>
        </div>
      </GlassPane>
    </div>
  );
};

export default ForumPostCard;