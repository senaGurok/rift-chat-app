// RISK: 🟢 LOW
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserStatus } from '../../types';
import GlassPane from './GlassPane';
import { useUIStore } from '../../stores/useUIStore';

interface UserStatusMenuProps {
  isOpen: boolean;
  currentStatus: UserStatus;
  onChange: (status: UserStatus) => void;
  onClose: () => void;
}

const UserStatusMenu: React.FC<UserStatusMenuProps> = ({ isOpen, currentStatus, onChange, onClose }) => {
  const { toggleCustomStatus } = useUIStore();

  if (!isOpen) return null;

  const statuses = [
    { id: UserStatus.ONLINE, label: 'Çevrimiçi', color: 'bg-green-500', desc: 'Müsait' },
    { id: UserStatus.IDLE, label: 'Boşta', color: 'bg-yellow-500', desc: 'Uzakta' },
    { id: UserStatus.DND, label: 'Rahatsız Etmeyin', color: 'bg-red-500', desc: 'Bildirimler kapalı' },
    { id: UserStatus.INVISIBLE, label: 'Görünmez', color: 'bg-foreground-muted', desc: 'Çevrimdışı görün' },
  ];

  const handleCustomStatus = () => {
    onClose();
    toggleCustomStatus();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="absolute bottom-16 left-2 w-60 z-50"
      >
        <GlassPane className="overflow-hidden p-1.5" intensity="high">
          <div className="space-y-1">
            {statuses.map((status) => (
              <button
                key={status.id}
                onClick={() => { onChange(status.id); onClose(); }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group text-left
                  ${currentStatus === status.id ? 'bg-white/10' : 'hover:bg-white/5'}
                `}
              >
                <div className={`w-3.5 h-3.5 rounded-full ${status.color} border-2 border-transparent group-hover:scale-110 transition-transform`} />
                <div className="flex-1">
                  <div className={`text-sm font-bold ${currentStatus === status.id ? 'text-white' : 'text-foreground-secondary group-hover:text-white'}`}>
                    {status.label}
                  </div>
                  <div className="text-[10px] text-foreground-muted">{status.desc}</div>
                </div>
                {currentStatus === status.id && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </button>
            ))}
          </div>
          
          <div className="h-[1px] bg-white/10 my-1.5 mx-2" />
          
          <button 
            onClick={handleCustomStatus}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-left text-foreground-secondary hover:text-white transition-colors"
          >
             <div className="w-3.5 h-3.5 rounded-full border-2 border-foreground-muted flex items-center justify-center">
               <div className="w-1 h-1 bg-foreground-muted rounded-full" />
             </div>
             <span className="text-sm font-medium">Özel Durum Ayarla</span>
          </button>
        </GlassPane>
        
        {/* Backdrop for click outside */}
        <div className="fixed inset-0 -z-10" onClick={onClose} />
      </motion.div>
    </AnimatePresence>
  );
};

export default UserStatusMenu;