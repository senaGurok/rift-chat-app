// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import { useChatStore } from '../../stores/useChatStore';
import { useServerStore } from '../../stores/useServerStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { User, Channel, Thread } from '../../types';
import { ArrowLeft, Clock, MessageCircle, Pin, Tag, MoreHorizontal, Bell } from 'lucide-react';
import Avatar from '../ui/Avatar';
import ChatInput from '../chat/ChatInput';
import MessageItem from '../chat/MessageItem';
import { Virtuoso } from 'react-virtuoso';

interface ForumThreadViewProps {
  thread: Thread;
  channel: Channel;
  onBack: () => void;
}

const ForumThreadView: React.FC<ForumThreadViewProps> = ({ thread, channel, onBack }) => {
  const { threadMessages, loadThreadMessages } = useChatStore();
  const { activeServerId, members } = useServerStore();
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    loadThreadMessages(thread.id);
  }, [thread.id]);

  const currentMessages = threadMessages[thread.id] || [];
  
  // Find creator info
  const creator = activeServerId 
    ? members[activeServerId]?.find(m => m.userId === thread.createdBy)?.user
    : null;

  const availableTags = channel.availableTags || [];

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/5 bg-surface/90 backdrop-blur-md shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg text-foreground-muted hover:text-white hover:bg-white/5 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h2 className="text-white font-bold text-base flex items-center gap-2">
              {thread.isPinned && <Pin size={14} className="text-accent rotate-45" />}
              {thread.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-foreground-muted">
              <span className="bg-surface px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">{channel.name}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Clock size={10} /> {new Date(thread.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <button className="p-2 text-foreground-muted hover:text-white transition-colors" title="Takip Et">
             <Bell size={20} />
           </button>
           <button className="p-2 text-foreground-muted hover:text-white transition-colors">
             <MoreHorizontal size={20} />
           </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative bg-surface/20">
        <Virtuoso
          style={{ height: '100%' }}
          data={currentMessages}
          initialTopMostItemIndex={currentMessages.length - 1}
          alignToBottom
          className="no-scrollbar"
          components={{
            Header: () => (
              <div className="p-6 pb-2 mb-4 border-b border-white/5">
                 {/* Thread OP Header */}
                 <div className="flex items-start gap-4 mb-4">
                    <Avatar src={creator?.avatarUrl} username={creator?.username} size="lg" tier={creator?.tier} />
                    <div className="flex-1">
                       <h1 className="text-2xl font-bold text-white mb-2">{thread.name}</h1>
                       <div className="flex flex-wrap gap-2 mb-4">
                          {thread.tags?.map(tagId => {
                             const tag = availableTags.find(t => t.id === tagId);
                             return tag ? (
                               <span 
                                 key={tagId} 
                                 className="flex items-center gap-1 px-2 py-1 rounded text-xs font-bold border"
                                 style={{ 
                                   backgroundColor: `${tag.color}20`, 
                                   color: tag.color,
                                   borderColor: `${tag.color}40`
                                 }}
                               >
                                 <Tag size={10} /> {tag.name}
                               </span>
                             ) : null;
                          })}
                       </div>
                       <p className="text-foreground text-base leading-relaxed whitespace-pre-wrap">
                         {thread.contentPreview}
                       </p>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-2 text-xs text-foreground-faint font-bold uppercase tracking-wider py-2">
                    <MessageCircle size={14} />
                    {currentMessages.length} Yanıt
                 </div>
              </div>
            )
          }}
          itemContent={(index, msg) => {
            // Hide OP message if duplicated logic exists, but kept simple here
            const prevMsg = currentMessages[index - 1];
            const isConsecutive = prevMsg && 
              prevMsg.user.id === msg.user.id && 
              prevMsg.id !== msg.id && 
              (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime() < 300000); 

            return (
              <MessageItem 
                message={msg} 
                isConsecutive={!!isConsecutive} 
                currentUser={currentUser!}
                onOpenProfile={() => {}} 
                threadId={thread.id}
              />
            );
          }}
        />
      </div>

      {/* Input */}
      <div className="shrink-0 bg-surface border-t border-white/5 z-20">
        <ChatInput 
          channelName={thread.name} 
          channelId={channel.id} 
          currentUser={currentUser!} 
          threadId={thread.id} 
        />
      </div>
    </div>
  );
};

export default ForumThreadView;