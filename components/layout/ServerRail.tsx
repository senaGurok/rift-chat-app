// RISK: 🟢 LOW
import React, { useState } from 'react';
import { Server } from '../../types';
import { Plus, Compass, Home, Download, ShoppingBag, Crown, Gift, Sparkles, Trophy } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { useUIStore } from '../../stores/useUIStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useHaptic } from '../../hooks/useHaptic';

interface ServerRailProps {
  servers: Server[];
  selectedServerId: string | null;
  onSelectServer: (id: string | null) => void;
}

const ServerRail: React.FC<ServerRailProps> = ({ servers, selectedServerId, onSelectServer }) => {
  const { openCreateServer } = useServerStore();
  const { deferredPrompt, setDeferredPrompt } = useUIStore();
  const { trigger } = useHaptic();

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleSelect = (id: string | null) => {
    trigger('medium');
    onSelectServer(id);
  };

  return (
    <nav className="w-full h-full flex flex-col items-center py-3 gap-2 overflow-y-auto no-scrollbar" aria-label="Sunucu Listesi">

      {/* Home Button */}
      <RailItem
        label="Ana Sayfa"
        isActive={selectedServerId === null}
        onClick={() => handleSelect(null)}
        icon={<Home size={24} />}
        color="bg-primary"
      />

      <Separator />

      {/* Server List */}
      <div className="flex flex-col gap-2 w-full items-center flex-1">
        {servers.map((server) => (
          <RailItem
            key={server.id}
            label={server.name}
            isActive={selectedServerId === server.id}
            onClick={() => handleSelect(server.id)}
            image={server.iconUrl}
          />
        ))}

        <RailItem
          label="Sunucu Ekle"
          isActive={false}
          onClick={openCreateServer}
          icon={<Plus size={24} className="text-green-500" />}
          className="bg-surface group-hover:!bg-green-500 group-hover:text-white transition-colors"
        />

        <RailItem
          label="Keşfet"
          isActive={selectedServerId === 'explore'}
          onClick={() => handleSelect('explore')}
          icon={<Compass size={24} className="text-accent" />}
          className="bg-surface group-hover:!bg-accent group-hover:text-white transition-colors"
        />
      </div>

      {/* Cosmetics Section */}
      <Separator />

      <div className="flex flex-col gap-2 w-full items-center">
        <RailItem
          label="Mağaza"
          isActive={selectedServerId === 'shop'}
          onClick={() => handleSelect('shop')}
          icon={<ShoppingBag size={22} />}
          className="bg-surface group-hover:bg-primary group-hover:text-white transition-colors"
        />

        <RailItem
          label="Battle Pass"
          isActive={selectedServerId === 'battle-pass'}
          onClick={() => handleSelect('battle-pass')}
          icon={<Crown size={22} />}
          className="bg-surface group-hover:bg-primary group-hover:text-white transition-colors"
        />

        <RailItem
          label="Şans Oyunları"
          isActive={selectedServerId === 'chance'}
          onClick={() => handleSelect('chance')}
          icon={<Gift size={22} />}
          className="bg-surface group-hover:bg-primary group-hover:text-white transition-colors"
        />

        <RailItem
          label="Atölye"
          isActive={selectedServerId === 'fusion'}
          onClick={() => handleSelect('fusion')}
          icon={<Sparkles size={22} />}
          className="bg-surface group-hover:bg-primary group-hover:text-white transition-colors"
        />

        <RailItem
          label="Liderlik"
          isActive={selectedServerId === 'leaderboard'}
          onClick={() => handleSelect('leaderboard')}
          icon={<Trophy size={22} />}
          className="bg-surface group-hover:bg-primary group-hover:text-white transition-colors"
        />
      </div>

      {/* Footer */}
      {deferredPrompt && (
        <div className="mt-auto pt-2">
          <RailItem
            label="Uygulamayı Yükle"
            isActive={false}
            onClick={handleInstallClick}
            icon={<Download size={20} className="text-blue-400" />}
            className="bg-surface group-hover:!bg-blue-500 group-hover:text-white"
          />
        </div>
      )}
    </nav>
  );
};

const Separator = () => (
  <div className="w-8 h-[2px] bg-white/5 rounded-full my-1 shrink-0" />
);

interface RailItemProps {
  isActive: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  image?: string;
  label: string;
  color?: string; // Custom background color for active state
  className?: string; // Additional classes
}

const RailItem: React.FC<RailItemProps> = ({ isActive, onClick, icon, image, label, color, className }) => {
  const [isHovered, setIsHovered] = useState(false);
  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  return (
    <div
      className="relative group flex items-center justify-center w-full h-12 mb-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Pill Indicator (Left Bar) - Elastic Physics */}
      <div className="absolute left-0 flex items-center justify-start w-[8px] h-full overflow-hidden pointer-events-none">
        <motion.div
          initial={false}
          animate={{
            height: isActive ? 40 : (isHovered ? 20 : 8),
            opacity: isActive || isHovered ? 1 : 0,
            x: isActive || isHovered ? -4 : -8 // Slide in effect
          }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="w-[8px] bg-white rounded-r-full"
        />
      </div>

      <button
        onClick={onClick}
        aria-label={label}
        className="relative group focus:outline-none"
      >
        <motion.div
          initial={false}
          animate={{
            borderRadius: isActive || isHovered ? "16px" : "24px", // Circle to Squircle
            backgroundColor: isActive ? (color || "hsl(235, 86%, 65%)") : "", // Default to primary if no color
          }}
          className={`
            w-12 h-12 flex items-center justify-center transition-colors duration-300 overflow-hidden
            ${!isActive && !isHovered && !image ? 'bg-surface-elevated text-foreground-muted group-hover:text-foreground group-hover:bg-primary' : ''}
            ${className || ''}
            ${isActive && !image && !className ? 'bg-primary text-foreground' : ''}
          `}
        >
          {image ? (
            <img
              src={image}
              alt={label}
              className="w-full h-full object-cover transition-transform duration-300 group-active:scale-95"
            />
          ) : (
            <span className={`font-bold transition-transform duration-200 group-active:scale-90 ${icon ? '' : 'text-sm'}`}>
              {icon || getInitials(label)}
            </span>
          )}
        </motion.div>
      </button>

      {/* Tooltip (Right) - Animated */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 5, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-[calc(100%+16px)] z-[60] pointer-events-none whitespace-nowrap"
          >
            <div className="bg-surface-elevated text-foreground text-sm font-bold px-3 py-2 rounded-lg shadow-lg border border-white/10 relative">
              {label}
              {/* Arrow */}
              <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-surface-elevated border-l border-b border-white/10 transform rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ServerRail;