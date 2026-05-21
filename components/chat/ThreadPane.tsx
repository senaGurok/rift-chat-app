// RISK: 🟢 LOW
import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Hash, X, Bell } from 'lucide-react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { useChatStore } from '../../stores/useChatStore';
import { useUIStore } from '../../stores/useUIStore';
import MessageItem from './MessageItem';
import ChatInput from './ChatInput';
import { User } from '../../types';

interface ThreadPaneProps {
  channelId: string;
  currentUser: User;
}

const ThreadPane: React.FC<ThreadPaneProps> = ({ channelId, currentUser }) => {
  const { activeThreadId, closeThread } = useUIStore();
  const { threads, threadMessages, messages } = useChatStore();
  const virtuosoRef = useRef<VirtuosoHandle>(null);

  const thread = (threads[channelId] || []).find(t => t.id === activeThreadId);
  const currentMessages = activeThreadId ? (threadMessages[activeThreadId] || []) : [];
  
  // Find parent message for context
  const parentMessage = thread ? messages[channelId]?.find(m => m.id === thread.parentMessageId) : null;

  useEffect(() => {
    if (currentMessages.length > 0) {
      setTimeout(() => {
        virtuosoRef.current?.scrollToIndex({ index: currentMessages.length - 1, align: 'end' });
      }, 100);
    }
  }, [activeThreadId, currentMessages.length]);

  if (!activeThreadId || !thread) return null;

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
        <div className="flex items-center gap-2 font-bold text-white truncate mr-4">
          <Hash size={18} className="text-foreground-muted" />
          <span className="truncate">{thread.name}</span>
        </div>
        <div className="flex items-center gap-2">
           <button className="text-foreground-muted hover:text-white" title="Bildirimler">
             <Bell size={18} />
           </button>
           <button onClick={closeThread} className="p-1 rounded hover:bg-white/10 text-foreground-muted hover:text-white transition-colors">
             <X size={20} />
           </button>
        </div>
      </div>

      {/* Parent Message Context */}
      {parentMessage && (
        <div className="p-3 bg-surface/50 border-b border-white/5 text-sm">
           <div className="flex items-center gap-2 mb-1">
             <span className="text-foreground-muted text-xs">Başlatan:</span>
             <img src={parentMessage.user.avatarUrl} className="w-4 h-4 rounded-full" alt="" />
             <span className="font-bold text-white text-xs">{parentMessage.user.username}</span>
           </div>
           <div className="text-foreground-secondary line-clamp-2 pl-4 border-l-2 border-white/10">
             {parentMessage.content}
           </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-hidden relative bg-surface/20">
        <Virtuoso
          ref={virtuosoRef}
          style={{ height: '100%' }}
          data={currentMessages}
          initialTopMostItemIndex={currentMessages.length - 1}
          alignToBottom
          className="no-scrollbar"
          itemContent={(index, msg) => {
            const prevMsg = currentMessages[index - 1];
            const isConsecutive = prevMsg && 
              prevMsg.user.id === msg.user.id && 
              prevMsg.id !== msg.id && 
              (new Date('1970/01/01 ' + msg.timestamp).getTime() - new Date('1970/01/01 ' + prevMsg.timestamp).getTime() < 300000); 

            return (
              <MessageItem 
                message={msg} 
                isConsecutive={!!isConsecutive} 
                currentUser={currentUser}
                onOpenProfile={() => {}} 
                threadId={activeThreadId}
              />
            );
          }}
        />
      </div>

      {/* Input */}
      <div className="shrink-0 bg-surface border-t border-white/5">
        <ChatInput 
          channelName={thread.name} 
          channelId={channelId} 
          currentUser={currentUser} 
          threadId={activeThreadId} // CRITICAL: Pass thread ID
        />
      </div>
    </motion.div>
  );
};

export default ThreadPane;