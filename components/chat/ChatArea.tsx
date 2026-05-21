// RISK: 🟢 LOW
import React, { useEffect, useRef, useState } from 'react';
import { Channel, User } from '../../types';
import { Hash, Bell, Users, Pin, Search, Loader2, Bookmark, ArrowDown, Volume2, MessageSquare } from 'lucide-react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { AnimatePresence, motion } from 'framer-motion';

import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { useChatStore } from '../../stores/useChatStore';
import { useAuthStore } from '../../stores/useAuthStore';

import MessageItem from '../chat/MessageItem';
import SystemMessage from '../chat/SystemMessage';
import ChatInput from '../chat/ChatInput';
import PinnedMessagesPane from '../chat/PinnedMessagesPane';
import SearchResultsPane from '../chat/SearchResultsPane';
import BookmarksPane from '../chat/BookmarksPane';
import ThreadPane from '../chat/ThreadPane';

interface ChatAreaProps {
  channel: Channel | undefined;
}

const ChatArea: React.FC<ChatAreaProps> = ({ channel }) => {
  const virtuosoRef = useRef<VirtuosoHandle>(null);

  const {
    openProfile,
    togglePinnedMessages,
    toggleSearch,
    isPinnedMessagesOpen,
    isSearchOpen,
    activeThreadId,
    closeSidebars
  } = useUIStore();

  const { toggleMemberList, isMemberListOpen, activeServerId } = useServerStore();
  const { user: currentUser } = useAuthStore();

  const { messages, initializeChannel, loadMoreMessages, isFetchingHistory } = useChatStore();

  const [isBookmarksOpen, setBookmarksOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  const safeUser = currentUser || {
    id: 'me', username: 'Siz', discriminator: '0000', tier: 'ultra',
    avatarUrl: 'https://ui-avatars.com/api/?name=You',
    createdAt: '', email: '', status: 'online'
  };

  const channelMessages = channel ? messages[channel.id] || [] : [];

  useEffect(() => {
    closeSidebars();
    setBookmarksOpen(false);
  }, [channel?.id, closeSidebars]);

  useEffect(() => {
    if (channel) {
      initializeChannel(channel.id);

      const interval = setInterval(() => {
        if (Math.random() > 0.95) {
          const names = ['NeonRider', 'Glitch', 'Kedicik', 'Admin'];
          const randomUser = names[Math.floor(Math.random() * names.length)];
          setTypingUsers([randomUser]);
          setTimeout(() => setTypingUsers([]), 3000);
        }
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [channel?.id]);

  useEffect(() => {
    if (channelMessages.length > 0) {
      const lastMessage = channelMessages[channelMessages.length - 1];
      const isMyMessage = lastMessage.user.id === safeUser.id;

      if (isMyMessage) {
        scrollToBottom();
      }
    }
  }, [channelMessages.length, safeUser.id]);

  useEffect(() => {
    if (channelMessages.length > 0) {
      scrollToBottom();
    }
  }, [channel?.id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      virtuosoRef.current?.scrollToIndex({ index: channelMessages.length - 1, align: 'end', behavior: 'smooth' });
      setShowScrollBottom(false);
    }, 50);
  };

  const handleStartReached = () => {
    if (channel && !isFetchingHistory) {
      loadMoreMessages(channel.id);
    }
  };

  const handleScroll = (isAtBottom: boolean) => {
    setShowScrollBottom(!isAtBottom);
  };

  const handleToggleBookmarks = () => {
    setBookmarksOpen(!isBookmarksOpen);
    if (!isBookmarksOpen) closeSidebars();
  };

  const handleOpenProfile = (user: User, e?: React.MouseEvent) => {
    if (e) {
      openProfile(user, { x: e.clientX, y: e.clientY });
    } else {
      openProfile(user);
    }
  };

  if (!channel) return (
    <div className="flex-1 flex items-center justify-center bg-transparent">
      <div className="text-center space-y-4 animate-in fade-in zoom-in duration-500 p-6 glass-panel rounded-2xl">
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
          <MessageSquare size={32} className="text-foreground-faint" />
        </div>
        <h2 className="text-xl font-bold text-white">Hoş Geldiniz</h2>
        <p className="text-foreground-muted text-sm">Soldan bir kanal seçerek sohbete başlayın.</p>
      </div>
    </div>
  );

  const isServerContext = activeServerId !== null;
  const ChannelIcon = channel.type === 'voice' ? Volume2 : Hash;

  return (
    <div className="flex flex-col h-full w-full bg-transparent relative overflow-hidden">
      <AnimatePresence>
        {isPinnedMessagesOpen && <PinnedMessagesPane channel={channel} />}
        {isSearchOpen && <SearchResultsPane channel={channel} />}
        {isBookmarksOpen && <BookmarksPane onClose={() => setBookmarksOpen(false)} />}
        {activeThreadId && <ThreadPane channelId={channel.id} currentUser={safeUser as any} />}
      </AnimatePresence>

      {/* HEADER - Sticky Top */}
      <div className="h-14 px-4 md:px-6 flex items-center justify-between z-20 shrink-0 border-b border-white/5 bg-surface/90 backdrop-blur-md sticky top-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <ChannelIcon size={20} className="text-foreground-muted" />
          <div className="flex flex-col min-w-0">
            <h3 className="font-bold text-white truncate leading-tight text-base md:text-lg">{channel.name}</h3>
            {channel.topic && (
              <span className="text-xs text-foreground-muted truncate max-w-[200px] md:max-w-lg block opacity-70">{channel.topic}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 text-foreground-muted">
          <HeaderAction icon={<Pin size={18} />} active={isPinnedMessagesOpen} onClick={togglePinnedMessages} tooltip="Sabitlenenler" className="hidden md:block" />
          <HeaderAction icon={<Bookmark size={18} />} active={isBookmarksOpen} onClick={handleToggleBookmarks} tooltip="Yer İmleri" className="hidden md:block" />
          <HeaderAction icon={<Search size={18} />} active={isSearchOpen} onClick={toggleSearch} tooltip="Ara" />

          <div className="h-5 w-[1px] bg-white/10 hidden md:block" />

          <HeaderAction icon={<Bell size={18} />} onClick={() => { }} tooltip="Bildirimler" />

          {isServerContext && (
            <HeaderAction
              icon={<Users size={18} />}
              active={isMemberListOpen}
              onClick={toggleMemberList}
              tooltip="Üyeler"
              className="hidden lg:flex"
            />
          )}
        </div>
      </div>

      {/* MESSAGE LIST - Takes remaining height */}
      <div className="flex-1 min-h-0 relative">
        {isFetchingHistory && (
          <div className="absolute top-4 left-0 w-full flex justify-center z-20 pointer-events-none">
            <div className="bg-black/60 rounded-full px-4 py-1 backdrop-blur-md border border-white/5 flex items-center gap-2 text-xs text-foreground-secondary shadow-lg">
              <Loader2 size={12} className="animate-spin text-primary" />
              <span>Yükleniyor...</span>
            </div>
          </div>
        )}

        {channelMessages.length === 0 && !isFetchingHistory ? (
          <div className="h-full flex flex-col justify-end p-6 md:p-8 pb-4">
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mb-4 border border-white/5">
              <Hash size={28} className="text-white opacity-50" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">#{channel.name} kanalına hoş geldin!</h1>
            <p className="text-foreground-muted text-sm">Bu kanalın başlangıcı burası.</p>
          </div>
        ) : (
          <Virtuoso
            ref={virtuosoRef}
            style={{ height: '100%' }}
            data={channelMessages}
            initialTopMostItemIndex={channelMessages.length - 1}
            firstItemIndex={10000 - channelMessages.length}
            startReached={handleStartReached}
            atBottomStateChange={handleScroll}
            alignToBottom
            className="custom-scrollbar"
            itemContent={(index, msg) => {
              const prevMsg = channelMessages[index - 1];

              const isConsecutive = prevMsg &&
                prevMsg.user.id === msg.user.id &&
                prevMsg.type === 'default' &&
                msg.type === 'default' &&
                (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime() < 300000);

              const isNewDay = !prevMsg ||
                new Date(msg.timestamp).toDateString() !== new Date(prevMsg.timestamp).toDateString();

              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="mt-2 mb-2">
                    {isNewDay && <div className="px-6 py-4"><div className="h-[1px] bg-white/5" /></div>}
                    <SystemMessage message={msg} />
                  </div>
                );
              }

              return (
                <MessageItem
                  message={msg}
                  isConsecutive={!!isConsecutive && !isNewDay}
                  currentUser={safeUser as any}
                  onOpenProfile={handleOpenProfile}
                  showDateDivider={isNewDay}
                />
              );
            }}
          />
        )}

        <AnimatePresence>
          {showScrollBottom && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={scrollToBottom}
              className="absolute bottom-4 right-4 md:bottom-6 md:right-8 p-3 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white rounded-full shadow-lg border border-white/10 z-20 transition-all hover:scale-110"
            >
              <ArrowDown size={20} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* INPUT AREA - Fixed at bottom */}
      <div className="shrink-0 z-30 px-2 md:px-4 pb-2 md:pb-4 pt-2 bg-transparent">
        {typingUsers.length > 0 && (
          <div className="absolute -top-6 left-6 flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-foreground-muted rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-foreground-muted rounded-full animate-bounce delay-75" />
              <div className="w-1.5 h-1.5 bg-foreground-muted rounded-full animate-bounce delay-150" />
            </div>
            <span className="text-xs font-bold text-foreground-muted">
              {typingUsers.join(', ')} yazıyor...
            </span>
          </div>
        )}

        <ChatInput
          channelName={channel.name}
          channelId={channel.id}
          currentUser={safeUser as any}
        />
      </div>
    </div>
  );
};

const HeaderAction = ({ icon, active, onClick, tooltip, className }: any) => (
  <button
    onClick={onClick}
    className={`
      p-2 rounded-lg transition-all relative group
      ${active ? 'bg-white/10 text-white' : 'text-foreground-muted hover:text-white hover:bg-white/5'}
      ${className}
    `}
    title={tooltip}
  >
    {icon}
  </button>
);

export default ChatArea;