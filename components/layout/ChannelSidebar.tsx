import React, { useState, useRef, useEffect } from 'react';
import { Channel, Server, User } from '../../types';
import { Hash, Volume2, Settings, ChevronDown, Plus, UserPlus, FolderPlus, Store, ShieldAlert, Lock, Settings2, Mic } from 'lucide-react';
import { getChannelIcon } from '../../lib/channelIcons';
import { useVoiceStore } from '../../stores/useVoiceStore';
import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { motion, AnimatePresence } from 'framer-motion';
import { usePermission } from '../../hooks/usePermission';
import GlassPane from '../ui/GlassPane';

interface ChannelSidebarProps {
  server: Server | undefined;
  channels: Channel[];
  activeChannelId: string | null;
  currentUser: User;
  onSelectChannel: (id: string) => void;
}

const ChannelSidebar: React.FC<ChannelSidebarProps> = ({
  server,
  channels,
  activeChannelId,
  currentUser,
  onSelectChannel
}) => {
  const { currentChannelId, joinChannel } = useVoiceStore();
  const { toggleRiftShop } = useUIStore();
  const {
    toggleServerSettings,
    toggleModDashboard,
    openCreateChannel,
    openCreateCategory,
    openInvitePeople,
    openEditChannel,
    categories,
    toggleCategory
  } = useServerStore();

  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { hasPermission } = usePermission(currentUser);
  const canManageChannels = hasPermission('MANAGE_CHANNELS');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChannelClick = (channel: Channel) => {
    if (channel.type === 'voice') {
      joinChannel(channel.id, currentUser);
    }
    onSelectChannel(channel.id);
  };

  if (!server) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-foreground-muted/50 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 mb-4 animate-pulse" />
        <p className="text-sm font-medium">Sunucu Yükleniyor...</p>
      </div>
    );
  }

  const serverCategories = categories[server.id] || [];
  const groupedChannels: Record<string, Channel[]> = {};

  serverCategories.forEach(cat => { groupedChannels[cat.id] = []; });
  groupedChannels['uncategorized'] = [];

  channels.forEach(channel => {
    const catId = channel.categoryId || 'uncategorized';
    if (!groupedChannels[catId]) groupedChannels[catId] = [];
    groupedChannels[catId].push(channel);
  });

  return (
    <div className="w-full h-full flex flex-col min-h-0 pb-24">
      {/* Server Header - Height 48px standard */}
      <div className="relative px-2 pt-3 pb-2 shrink-0 z-20" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!isDropdownOpen)}
          className={`
            w-full h-12 px-4 flex items-center justify-between font-bold text-white rounded-xl transition-all duration-200 border border-transparent
            ${isDropdownOpen ? 'bg-white/10 shadow-lg border-white/5' : 'hover:bg-white/5'}
          `}
        >
          <span className="truncate text-[15px] tracking-tight">{server.name}</span>
          <ChevronDown size={18} className={`text-foreground-muted transition-transform duration-slow ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-[68px] left-2 right-2 z-50 shadow-2xl"
            >
              <GlassPane className="p-1.5 flex flex-col gap-1 border-white/10" intensity="strong">
                <DropdownItem icon={<UserPlus size={18} className="text-primary" />} label="İnsanları Davet Et" onClick={() => { setDropdownOpen(false); openInvitePeople(); }} />
                <DropdownItem icon={<Settings size={18} />} label="Sunucu Ayarları" onClick={() => { setDropdownOpen(false); toggleServerSettings(); }} />
                <DropdownItem icon={<ShieldAlert size={18} className="text-danger" />} label="Güvenlik Merkezi" onClick={() => { setDropdownOpen(false); toggleModDashboard(); }} />

                {canManageChannels && (
                  <>
                    <div className="h-[1px] bg-white/5 my-1" />
                    <DropdownItem icon={<FolderPlus size={18} />} label="Kanal Oluştur" onClick={() => { setDropdownOpen(false); openCreateChannel(); }} />
                    <DropdownItem icon={<FolderPlus size={18} />} label="Kategori Oluştur" onClick={() => { setDropdownOpen(false); openCreateCategory(); }} />
                  </>
                )}

                <div className="h-[1px] bg-white/5 my-1" />
                <DropdownItem icon={<Store size={18} className="text-pink-400" />} label="Rift Shop" onClick={() => { setDropdownOpen(false); toggleRiftShop(); }} />
              </GlassPane>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Channel List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 py-2 custom-scrollbar space-y-6">
        {/* Uncategorized */}
        {groupedChannels['uncategorized']?.length > 0 && (
          <div className="space-y-[2px]">
            {groupedChannels['uncategorized'].map(channel => (
              <ChannelItem
                key={channel.id}
                channel={channel}
                isActive={activeChannelId === channel.id}
                isVoiceConnected={currentChannelId === channel.id}
                onClick={() => handleChannelClick(channel)}
                onEdit={() => openEditChannel(channel.id)}
                canManage={canManageChannels}
              />
            ))}
          </div>
        )}

        {/* Categories */}
        {serverCategories.map(cat => (
          <div key={cat.id} className="space-y-1">
            <div
              onClick={() => toggleCategory(server.id, cat.id)}
              className="flex items-center justify-between px-2 pt-2 pb-1 text-[11px] font-extrabold text-foreground-muted hover:text-foreground-secondary cursor-pointer group uppercase tracking-widest select-none transition-colors duration-fast"
            >
              <div className="flex items-center gap-0.5">
                <motion.div
                  animate={{ rotate: cat.isCollapsed ? -90 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-foreground-faint group-hover:text-foreground-muted"
                >
                  <ChevronDown size={12} />
                </motion.div>
                <span>{cat.name}</span>
              </div>
              {canManageChannels && (
                <button
                  onClick={(e) => { e.stopPropagation(); openCreateChannel(cat.id); }}
                  className="opacity-0 group-hover:opacity-100 text-foreground-muted hover:text-foreground transition-all duration-fast transform hover:scale-110"
                  title="Kanal Oluştur"
                >
                  <Plus size={14} />
                </button>
              )}
            </div>

            <AnimatePresence initial={false}>
              {!cat.isCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-[2px]"
                >
                  {(groupedChannels[cat.id] || []).map(channel => (
                    <ChannelItem
                      key={channel.id}
                      channel={channel}
                      isActive={activeChannelId === channel.id}
                      isVoiceConnected={currentChannelId === channel.id}
                      onClick={() => handleChannelClick(channel)}
                      onEdit={() => openEditChannel(channel.id)}
                      canManage={canManageChannels}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChannelItem: React.FC<{ channel: Channel; isActive: boolean; isVoiceConnected?: boolean; canManage: boolean; onClick: () => void; onEdit: () => void }> = ({ channel, isActive, isVoiceConnected, canManage, onClick, onEdit }) => {
  const Icon = getChannelIcon(channel.icon, channel.type as 'text' | 'voice');

  return (
    <div className="relative group px-2">
      {/* Active Indicator (Pill) */}
      {isActive && (
        <motion.div
          layoutId="activeChannel"
          className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        />
      )}

      <button
        onClick={onClick}
        className={`
          w-full flex items-center gap-2 px-3 py-[6px] rounded-lg text-[15px] font-medium transition-all duration-fast select-none
          ${isActive
            ? 'bg-white/10 text-foreground shadow-sm backdrop-blur-sm'
            : 'text-foreground-muted hover:bg-white/5 hover:text-foreground-secondary'}
          ${isVoiceConnected ? 'text-success hover:text-success' : ''}
        `}
      >
        <Icon
          size={18}
          className={`shrink-0 transition-colors duration-fast ${isVoiceConnected ? 'text-success' : (isActive ? 'text-foreground' : 'text-foreground-faint group-hover:text-foreground-muted')}`}
        />

        <span className="truncate flex-1 text-left flex items-center gap-1.5">
          {channel.name}
          {channel.isPrivate && <Lock size={12} className="opacity-50" />}
        </span>

        {/* Progressive Disclosure: Action Buttons */}
        {canManage && (
          <div
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="opacity-0 group-hover:opacity-100 text-foreground-muted hover:text-foreground transition-all duration-fast p-1 rounded hover:bg-black/20"
            title="Ayarlar"
          >
            <Settings2 size={12} />
          </div>
        )}
      </button>
    </div>
  );
};

const DropdownItem = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-foreground-secondary hover:bg-primary hover:text-foreground transition-colors duration-fast group"
  >
    <span className="group-hover:scale-110 transition-transform duration-fast">{icon}</span>
    <span>{label}</span>
  </button>
);

export default ChannelSidebar;