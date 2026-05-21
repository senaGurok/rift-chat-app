import React, { useState } from 'react';
import { Message } from '../../stores/useChatStore';
import { User, RiftTier } from '../../types';
import { Smile, Reply, Edit2, Trash2, MoreHorizontal, Copy, Pin, Heart } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';
import { useContextMenuStore } from '../../stores/useContextMenuStore';
import { useUIStore } from '../../stores/useUIStore';
import { usePermission } from '../../hooks/usePermission';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useFriendStore } from '../../stores/useFriendStore';
import { useMobileGestures } from '../../hooks/useMobileGestures';
import Avatar from '../ui/Avatar';
import DateDivider from './DateDivider';
import UrlEmbed from './UrlEmbed';
import { motion, AnimatePresence } from 'framer-motion';

interface MessageItemProps {
  message: Message;
  isConsecutive: boolean;
  currentUser: User;
  onOpenProfile: (user: User, e?: React.MouseEvent) => void;
  threadId?: string;
  showDateDivider?: boolean;
  onJumpTo?: (messageId: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, isConsecutive, currentUser, onOpenProfile, threadId, showDateDivider }) => {
  const { setReplyingTo, deleteMessage, setEditingId, addReaction, togglePin } = useChatStore();
  const { openContextMenu } = useContextMenuStore();
  const { highlightedMessageId } = useUIStore();
  const { hasPermission } = usePermission(currentUser);
  const { addToast } = useNotificationStore();
  const { friends } = useFriendStore();

  const [showHeart, setShowHeart] = useState(false);

  const isOwner = currentUser.id === message.user.id;
  const canDelete = isOwner || hasPermission('MANAGE_SERVER');
  const isBlocked = friends.some(f => f.id === message.user.id && f.relation === 'blocked');
  const isHighlighted = highlightedMessageId === message.id;
  const isMentioned = message.content.includes(`@${currentUser.username}`) || message.content.includes(`@${currentUser.displayName}`);

  // Extract URLs for embedding
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = message.content.match(urlRegex);
  const firstUrl = urls ? urls[0] : null;

  const handleContextMenu = (e: React.MouseEvent) => {
    if (isBlocked) return;

    const items = [
      { label: 'Yanıtla', icon: <Reply size={16} />, action: () => setReplyingTo(message) },
      { label: 'Kopyala', icon: <Copy size={16} />, action: () => { navigator.clipboard.writeText(message.content); addToast({ type: 'success', title: 'Kopyalandı', message: 'Panoya kopyalandı.' }); } },
      { label: message.isPinned ? 'Sabitlemeyi Kaldır' : 'Sabitle', icon: <Pin size={16} />, action: () => togglePin(message.channelId, message.id, threadId) },
      { label: 'Düzenle', icon: <Edit2 size={16} />, action: () => setEditingId(message.id), disabled: !isOwner },
      { label: 'Sil', icon: <Trash2 size={16} />, action: () => deleteMessage(message.channelId, message.id, threadId), danger: true, disabled: !canDelete },
    ];
    openContextMenu(e, items);
  };

  const handleDoubleTap = () => {
    addReaction(message.channelId, message.id, '❤️', false, threadId);
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 800);
    // Haptic feedback if available
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const gestures = useMobileGestures({
    onDoubleTap: handleDoubleTap,
    onLongPress: () => {
      // Logic to trigger context menu on mobile long press would go here if we passed the event
      // Since the hook abstracts it, we rely on the visual indicator or a custom event
    }
  });

  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isBlocked) {
    return (
      <div className="px-6 py-2 opacity-40 text-xs text-foreground-faint italic select-none hover:opacity-60 transition-opacity duration-fast cursor-help" title="Engellenmiş kullanıcı">
        Gizlenmiş mesaj
      </div>
    );
  }

  return (
    <>
      {showDateDivider && <DateDivider date={message.timestamp} />}

      <motion.div
        layout="position"
        id={`msg-${message.id}`}
        onContextMenu={handleContextMenu}
        {...gestures}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`
          group relative px-4 md:px-6 flex transition-all duration-fast ease-out
          ${isConsecutive ? 'py-[2px]' : 'mt-4 py-0.5'}
          ${isHighlighted ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-white/[0.02]'}
          ${isMentioned ? 'bg-warning/[0.04] hover:bg-warning/[0.06] border-l-2 border-l-warning' : ''}
        `}
      >
        {/* Heart Pop Animation */}
        <AnimatePresence>
          {showHeart && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 1, rotate: [0, -10, 10, 0] }}
              exit={{ scale: 0, opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none drop-shadow-2xl"
            >
              <Heart size={64} className="text-danger fill-red-500" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mention Highlight Indicator */}
        {/* Mention indicator moved to parent className */}

        {/* Floating Action Bar - Added delay-100 to prevent accidental flickers */}
        <div className="absolute right-4 -top-4 z-10 opacity-0 group-hover:opacity-100 transition-all duration-fast delay-75 translate-y-1 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto">
          <div className="flex items-center gap-0.5 bg-surface-elevated/95 border border-white/10 rounded-lg shadow-lg p-1 backdrop-blur-md">
            <ActionBtn icon={<Smile size={16} />} onClick={() => addReaction(message.channelId, message.id, '👍', false, threadId)} tooltip="Beğen" />
            <ActionBtn icon={<Reply size={16} />} onClick={() => setReplyingTo(message)} tooltip="Yanıtla" />
            <ActionBtn icon={<Edit2 size={16} />} onClick={() => setEditingId(message.id)} disabled={!isOwner} tooltip="Düzenle" />
            <ActionBtn icon={<MoreHorizontal size={16} />} onClick={handleContextMenu} tooltip="Daha Fazla" />
          </div>
        </div>

        {/* Left Column: Avatar or Timestamp */}
        <div className="w-[48px] shrink-0 mr-3 flex justify-start pt-0.5">
          {!isConsecutive ? (
            <Avatar
              src={message.user.avatarUrl}
              size="md"
              tier={message.user.tier}
              decoration={message.user.avatarDecoration}
              onClick={(e) => onOpenProfile(message.user, e)}
              className="cursor-pointer hover:brightness-110 active:scale-95 transition-all shadow-sm"
            />
          ) : (
            <span className="text-[10px] text-foreground-faint hidden group-hover:inline-block w-full text-left pl-1 font-mono opacity-0 group-hover:opacity-70 transition-opacity duration-fast select-none">
              {formattedTime}
            </span>
          )}
        </div>

        {/* Content Column */}
        <div className="flex-1 min-w-0 overflow-hidden">
          {!isConsecutive && (
            <div className="flex items-baseline gap-2 mb-1">
              <span
                onClick={(e) => onOpenProfile(message.user, e)}
                className={`
                  text-[15px] font-bold cursor-pointer hover:underline
                  ${message.user.tier === RiftTier.ULTRA ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 font-extrabold drop-shadow-sm' : 'text-white'}
                `}
              >
                {message.user.displayName || message.user.username}
              </span>
              <span className="text-[11px] text-foreground-faint font-medium ml-1 select-none">{formattedTime}</span>
            </div>
          )}

          {/* Reply Context */}
          {message.replyToMessage && !isConsecutive && (
            <div className="flex items-center gap-2 mb-1 opacity-60 text-xs cursor-pointer hover:opacity-100 transition-opacity duration-fast">
              <div className="w-8 h-3 border-l-2 border-t-2 border-foreground-faint rounded-tl-lg" />
              <img src={message.replyToMessage.user.avatarUrl} className="w-4 h-4 rounded-full" alt="" />
              <span className="font-semibold text-foreground-secondary">@{message.replyToMessage.user.username}</span>
              <span className="text-foreground-muted truncate max-w-xs">{message.replyToMessage.content}</span>
            </div>
          )}

          <div className={`
            text-foreground-secondary text-[15px] leading-relaxed whitespace-pre-wrap break-words
            ${message.isEdited ? 'opacity-90' : ''}
            ${message.isPinned ? 'bg-primary/5 px-2 py-1 -ml-2 rounded-md border-l-2 border-primary' : ''}
          `}>
            {message.content}
            {message.isEdited && <span className="text-[10px] text-foreground-faint ml-1.5 select-none">(düzenlendi)</span>}
          </div>

          {/* Embeds & Attachments */}
          {(message.attachments?.length ?? 0) > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {message.attachments!.map(att => (
                <div key={att.id} className="relative overflow-hidden rounded-xl border border-white/5 bg-surface max-w-sm hover:border-white/15 transition-all duration-fast cursor-zoom-in group/img shadow-md">
                  {att.type === 'image' ? (
                    <img src={att.url} alt="" className="max-h-80 object-cover" loading="lazy" />
                  ) : (
                    <div className="p-4 flex items-center gap-3">
                      <div className="bg-surface-elevated p-2 rounded-lg text-info font-bold text-xs uppercase">{att.type}</div>
                      <span className="text-sm font-medium text-foreground truncate max-w-[200px]">{att.name}</span>
                      <span className="text-xs text-foreground-muted">{att.size}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Auto Embed for First URL */}
          {firstUrl && !message.attachments?.length && (
            <UrlEmbed url={firstUrl} />
          )}

          {/* Reactions */}
          {message.reactions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {message.reactions.map((r, i) => (
                <button
                  key={i}
                  onClick={() => addReaction(message.channelId, message.id, r.emoji, false, threadId)}
                  className={`
                    group/reaction flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all duration-fast border
                    ${r.reactedByMe
                      ? 'bg-primary/15 border-primary/30 text-primary hover:bg-primary/25'
                      : 'bg-surface-elevated border-transparent text-foreground-secondary hover:bg-surface-hover hover:border-white/10'}
                  `}
                >
                  <span className="scale-100 group-hover/reaction:scale-110 transition-transform duration-fast">{r.emoji}</span>
                  <span className={r.reactedByMe ? 'text-primary' : 'text-foreground-muted'}>{r.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
};

const ActionBtn = ({ icon, onClick, disabled, tooltip }: any) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="p-1.5 rounded-md hover:bg-white/10 text-foreground-muted hover:text-foreground transition-all duration-fast disabled:opacity-30 disabled:cursor-not-allowed relative group/btn"
  >
    {icon}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-surface-elevated text-[10px] font-semibold text-foreground rounded-md opacity-0 group-hover/btn:opacity-100 pointer-events-none transition-opacity duration-fast whitespace-nowrap shadow-lg border border-white/10">
      {tooltip}
    </div>
  </button>
);

export default React.memo(MessageItem);