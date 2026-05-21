// RISK: 🟢 LOW
import React from 'react';
import { Home, MessageSquare, Search, Menu } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { useFriendStore } from '../../stores/useFriendStore';
import GlassPane from '../ui/GlassPane';

interface MobileTabBarProps {
  currentUser: any;
}

const MobileTabBar: React.FC<MobileTabBarProps> = ({ currentUser }) => {
  const { toggleMobileMenu, openProfile } = useUIStore();
  const { setActiveServer, activeServerId } = useServerStore();
  const { selectDM } = useFriendStore();

  const handleHomeClick = () => {
    toggleMobileMenu(); 
  };

  const handleMessagesClick = () => {
    setActiveServer(null); 
    selectDM(null); 
  };

  const isMessagesActive = activeServerId === null;

  return (
    <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-full max-w-[340px] px-4 pb-safe">
      <GlassPane className="flex items-center justify-between px-3 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.6)] rounded-2xl border border-white/10 bg-background/80 backdrop-blur-2xl" intensity="strong">
        
        <TabButton 
          icon={<Menu size={22} />} 
          onClick={handleHomeClick} 
          active={false}
          label="Menü"
        />

        <TabButton 
          icon={<MessageSquare size={22} />} 
          onClick={handleMessagesClick} 
          active={isMessagesActive}
          label="DM"
        />

        <TabButton 
          icon={<Search size={22} />} 
          onClick={() => setActiveServer('explore')} 
          active={activeServerId === 'explore'}
          label="Keşfet"
        />

        {/* Profile with Status Dot */}
        <button 
          onClick={() => openProfile(currentUser)} 
          className="p-2 relative group"
          aria-label="Profil"
        >
          <div className="relative">
             <img 
               src={currentUser.avatarUrl} 
               className="w-9 h-9 rounded-full border-2 border-white/10 group-active:scale-90 transition-transform object-cover" 
               alt="Me" 
             />
             <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-surface" />
          </div>
        </button>

      </GlassPane>
    </div>
  );
};

interface TabButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  active: boolean;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ icon, onClick, active, label }) => {
  return (
    <button 
      onClick={onClick}
      className={`
        p-3 rounded-2xl transition-all duration-300 relative overflow-hidden
        ${active ? 'text-white' : 'text-foreground-muted hover:text-white'}
      `}
      aria-label={label}
    >
      {active && (
        <div className="absolute inset-0 bg-primary/20 blur-md rounded-full" />
      )}
      <div className={`relative z-10 ${active ? 'scale-110 drop-shadow-md' : ''} transition-transform`}>
        {icon}
      </div>
    </button>
  );
};

export default MobileTabBar;