// RISK: 🟢 LOW
import React from 'react';
import { User, Users, MessageSquare, Plus, X, UserX, UserCheck, Eye, Trash2, Search } from 'lucide-react';
import { useFriendStore } from '../../stores/useFriendStore';
import { useUIStore } from '../../stores/useUIStore';
import { useChatStore } from '../../stores/useChatStore';
import { useContextMenuStore } from '../../stores/useContextMenuStore';
import { User as UserType } from '../../types';
import Avatar from '../ui/Avatar';

interface DMSidebarProps {
  currentUser: UserType;
}

const DMSidebar: React.FC<DMSidebarProps> = ({ currentUser }) => {
  const { dmChannels, activeDMChannelId, selectDM, friends, blockUser } = useFriendStore();
  const { toggleSettings, toggleNewMessage, openProfile } = useUIStore();
  const { openContextMenu } = useContextMenuStore();
  const { initializeChannel, typingUsers } = useChatStore(); // Get typing status

  const getRecipients = (recipientId: string, recipients?: string[]) => {
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    // ... existing logic ...
    if (!recipients || recipients.length === 0) {
      const friend = friends.find(f => f.id === recipientId);
      if (friend) return friend;
      return {
        id: recipientId,
        username: 'Unknown',
        displayName: 'Unknown',
        avatarUrl: `https://ui-avatars.com/api/?name=Unknown`,
        status: 'offline'
      };
    }
    // Group DM (Return simulated object)
    return {
      id: 'group',
      username: `${recipients.length} Kişi`,
      displayName: `${recipients.length} Kişi`,
      avatarUrl: '',
      status: 'online'
    };
  };

  const handleContextMenu = (e: React.MouseEvent, dmId: string, recipientUser: any) => {
    e.preventDefault();
    const isGroup = recipientUser.id === 'group';

    const items = [
      {
        label: 'Okundu İşaretle',
        icon: <UserCheck size={16} />,
        action: () => { /* Mark as read - to be implemented */ },
      },
      {
        label: 'Profili Gör',
        icon: <Eye size={16} />,
        action: () => openProfile(recipientUser as any),
        disabled: isGroup
      },
      {
        label: 'DM\'i Kapat',
        icon: <X size={16} />,
        action: () => { /* Close DM - to be implemented */ },
      },
      {
        label: 'Engelle',
        icon: <UserX size={16} />,
        action: () => blockUser(recipientUser.id),
        danger: true,
        disabled: isGroup
      }
    ];

    openContextMenu(e, items);
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 pb-24">
      {/* Search Header - Fixed height matching ChannelSidebar */}
      <div className="h-12 px-3 flex items-center border-b border-transparent shrink-0 mb-2 mt-2">
        <button
          onClick={toggleNewMessage}
          className="w-full h-8 px-2 flex items-center gap-2 bg-black/20 hover:bg-black/30 rounded-lg text-xs font-medium text-foreground-muted hover:text-foreground-secondary transition-all border border-white/5 hover:border-white/10 group"
        >
          <Search size={14} className="group-hover:text-foreground-secondary" />
          <span>Bir konuşma başlat veya bul...</span>
        </button>
      </div>

      {/* Main Nav */}
      <div className="px-2 space-y-1 mb-4">
        <button
          onClick={() => selectDM(null)}
          className={`
            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-bold text-[15px] transition-all group
            ${activeDMChannelId === null
              ? 'bg-surface-elevated text-white shadow-md'
              : 'text-foreground-secondary hover:bg-white/5 hover:text-foreground'}
          `}
        >
          <Users size={22} className={activeDMChannelId === null ? 'text-white' : 'text-foreground-muted group-hover:text-foreground-secondary'} />
          <span>Arkadaşlar</span>
        </button>
      </div>

      {/* DM List Header */}
      <div className="px-4 pb-2 flex items-center justify-between group cursor-default">
        <h3 className="text-[11px] font-extrabold text-foreground-muted uppercase tracking-widest group-hover:text-foreground-secondary transition-colors">
          Direkt Mesajlar
        </h3>
        <button
          onClick={toggleNewMessage}
          className="text-foreground-muted opacity-0 group-hover:opacity-100 hover:text-white transition-all transform hover:scale-110"
          title="DM Oluştur"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* DM List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 space-y-1 custom-scrollbar">
        {dmChannels.map(dm => {
          const recipient = getRecipients(dm.recipientId, dm.recipients);
          const isActive = activeDMChannelId === dm.id;
          const isGroup = dm.isGroup;

          return (
            <button
              key={dm.id}
              onClick={() => {
                selectDM(dm.id);
                initializeChannel(dm.id, 'dm');
              }}
              onContextMenu={(e) => handleContextMenu(e, dm.id, recipient)}
              className={`
                w-full flex items-center gap-3 px-2 py-2 rounded-xl transition-all group relative
                ${isActive
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-foreground-secondary hover:bg-white/5 hover:text-foreground'}
              `}
            >
              <div className="relative shrink-0">
                {isGroup ? (
                  <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center overflow-hidden" style={{ backgroundColor: dm.iconColor }}>
                    <Users size={16} className="text-white/80" />
                  </div>
                ) : (
                  <Avatar
                    src={recipient.avatarUrl}
                    username={recipient.username}
                    status={recipient.status as any}
                    size="sm"
                    className="bg-surface-hover"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between">
                  <span className={`text-[14px] font-semibold truncate ${isActive ? 'text-white' : 'text-foreground-secondary group-hover:text-white'}`}>
                    {isGroup ? dm.name : (recipient.displayName || recipient.username)}
                  </span>
                </div>
                <div className="text-[11px] text-foreground-muted truncate group-hover:text-foreground-secondary">
                  {/* Show typing indicator if someone is typing */}
                  {typingUsers[dm.id]?.length > 0 && typingUsers[dm.id].some(u => u.id !== currentUser.id) ? (
                    <span className="text-primary animate-pulse">yazıyor...</span>
                  ) : !isGroup && recipient.status === 'online' ? (
                    'Çevrimiçi'
                  ) : isGroup ? (
                    `${dm.recipients?.length} üye`
                  ) : (
                    dm.lastMessage?.substring(0, 30) || ''
                  )}
                </div>
              </div>

              {/* Close Button (Hover) */}
              <div
                className="absolute right-2 opacity-0 group-hover:opacity-100 text-foreground-muted hover:text-white cursor-pointer p-1 rounded hover:bg-black/20 transition-all"
                onClick={(e) => { e.stopPropagation(); /* Close DM Logic */ }}
              >
                <X size={14} />
              </div>

              {/* Unread Badge */}
              {dm.unreadCount && dm.unreadCount > 0 && (
                <div className="absolute right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 min-w-[16px] h-4 flex items-center justify-center rounded-full shadow-md">
                  {dm.unreadCount}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DMSidebar;