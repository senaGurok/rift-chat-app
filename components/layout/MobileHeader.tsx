// RISK: 🟢 LOW
import React from 'react';
import { Menu, Hash, Volume2, Users } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { Channel, Server } from '../../types';

interface MobileHeaderProps {
  server?: Server;
  channel?: Channel;
  title?: string; // Fallback title (e.g. "Arkadaşlar")
}

const MobileHeader: React.FC<MobileHeaderProps> = ({ server, channel, title }) => {
  const { toggleMobileMenu } = useUIStore();
  const { toggleMemberList, isMemberListOpen, activeServerId } = useServerStore();

  const Icon = channel?.type === 'voice' ? Volume2 : Hash;
  const isServerContext = activeServerId !== null && activeServerId !== 'explore';

  return (
    <div className="md:hidden h-14 bg-surface/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 gap-4 shrink-0 z-30 sticky top-0 shadow-sm">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button 
          onClick={toggleMobileMenu}
          className="p-2 -ml-2 text-foreground-secondary hover:text-white active:scale-95 transition-transform"
          aria-label="Menüyü Aç"
        >
          <Menu size={24} />
        </button>

        <div className="flex flex-col overflow-hidden min-w-0">
          {server ? (
            <>
              <h1 className="text-[10px] font-black text-foreground-muted uppercase tracking-widest truncate leading-tight">
                {server.name}
              </h1>
              <div className="flex items-center gap-1.5 text-white font-bold truncate text-sm">
                {channel && <Icon size={14} className="text-foreground-muted shrink-0" />}
                <span className="truncate">{channel?.name || 'Kanal Seç'}</span>
              </div>
            </>
          ) : (
            <h1 className="text-base font-bold text-white truncate flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              {title || 'Rift'}
            </h1>
          )}
        </div>
      </div>

      {/* Member List Toggle (Right) - Only in Server Context */}
      {isServerContext && (
        <button 
          onClick={toggleMemberList}
          className={`
            p-2 rounded-lg transition-colors 
            ${isMemberListOpen ? 'text-white bg-white/10' : 'text-foreground-muted hover:text-white active:bg-white/5'}
          `}
          aria-label="Üyeler"
        >
          <Users size={24} />
        </button>
      )}
    </div>
  );
};

export default MobileHeader;