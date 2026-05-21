// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, User, Shield, LogOut, Sliders, Palette, Keyboard, ShieldAlert, Bell, ChevronRight } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useAuthStore } from '../../stores/useAuthStore';

// Import Modular Settings Components
import AccountSettings from './settings/AccountSettings';
import AudioVideoSettings from './settings/AudioVideoSettings';
import AppearanceSettings from './settings/AppearanceSettings';
import PrivacySettings from './settings/PrivacySettings';
import KeybindsSettings from './settings/KeybindsSettings';
import NotificationsSettings from './settings/NotificationsSettings';
import AdvancedSettings from './settings/AdvancedSettings';

interface SettingsItem {
  id?: string;
  label?: string;
  icon?: any;
  type?: 'header' | 'divider';
  danger?: boolean;
  action?: () => void;
  special?: boolean;
}

const SettingsModal: React.FC = () => {
  const { isSettingsOpen, toggleSettings, toggleGodMode } = useUIStore();
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('account');

  if (!isSettingsOpen) return null;

  const handleLogout = () => {
    logout();
    toggleSettings();
  };

  const isAdmin = user?.username === 'xStana' || user?.id === 'xstana-id';

  const handleGodMode = () => {
    toggleSettings();
    setTimeout(() => toggleGodMode(), 200);
  };

  const sidebarItems: SettingsItem[] = [
    { type: 'header', label: 'Kullanıcı' },
    { id: 'account', label: 'Hesabım', icon: User },
    { id: 'privacy', label: 'Gizlilik', icon: Shield },

    { type: 'header', label: 'Uygulama' },
    { id: 'audio', label: 'Ses & Görüntü', icon: Mic },
    { id: 'appearance', label: 'Görünüm', icon: Palette },
    { id: 'notifications', label: 'Bildirimler', icon: Bell },
    { id: 'keybinds', label: 'Tuşlar', icon: Keyboard },
    { id: 'advanced', label: 'Gelişmiş', icon: Sliders },

    { type: 'divider' },
    { id: 'logout', label: 'Çıkış Yap', icon: LogOut, danger: true, action: handleLogout },
  ];

  if (isAdmin) {
    const logoutIndex = sidebarItems.findIndex(i => i.id === 'logout');
    sidebarItems.splice(logoutIndex, 0, {
      id: 'godmode',
      label: 'GOD MODE',
      icon: ShieldAlert,
      danger: true,
      action: handleGodMode,
      special: true
    });
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-10">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
          onClick={toggleSettings}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-6xl h-[85vh] z-10 flex relative"
        >
          {/* Close Button Floating Outside */}
          <div className="absolute -top-12 right-0 flex flex-col items-center gap-1 group cursor-pointer" onClick={toggleSettings}>
            <div className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-foreground transition-all duration-fast hover:rotate-90">
              <X size={20} />
            </div>
            <span className="text-[10px] font-bold text-foreground-faint group-hover:text-foreground uppercase tracking-wider">ESC</span>
          </div>

          <div className="flex-1 flex overflow-hidden shadow-2xl border border-white/10 rounded-2xl bg-[rgba(15,17,23,0.85)] backdrop-blur-[24px]">
            {/* Sidebar */}
            <div className="w-64 md:w-72 bg-black/20 border-r border-white/5 flex flex-col py-8 px-4 overflow-y-auto custom-scrollbar shrink-0">
              <div className="space-y-1">
                {sidebarItems.map((item, idx) => {
                  if (item.type === 'header') return <h2 key={idx} className="px-4 pb-2 pt-6 text-[10px] font-black text-foreground-faint uppercase tracking-widest">{item.label}</h2>;
                  if (item.type === 'divider') return <div key={idx} className="h-[1px] bg-white/5 my-4 mx-4" />;

                  const Icon = item.icon as any;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id || idx}
                      onClick={() => item.action ? item.action() : setActiveTab(item.id!)}
                      className={`
                        w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-fast group
                        ${isActive ? 'bg-white/10 text-foreground shadow-md' : 'text-foreground-muted hover:bg-white/5 hover:text-foreground'}
                        ${item.danger && !isActive ? 'text-danger hover:bg-danger/10 hover:text-danger' : ''}
                        ${item.special ? 'bg-danger/10 text-danger border border-danger/20 hover:bg-danger/20 animate-pulse' : ''}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        {Icon && <Icon size={18} className={isActive ? 'text-primary' : ''} />}
                        {item.label}
                      </div>
                      {isActive && <ChevronRight size={14} className="text-foreground-faint" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Content */}
            <div className="flex-1 bg-gradient-to-br from-surface/50 to-background/50 relative flex flex-col min-w-0">
              <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar">
                <div className="max-w-3xl mx-auto pb-20">
                  {activeTab === 'account' && <AccountSettings />}
                  {activeTab === 'privacy' && <PrivacySettings />}
                  {activeTab === 'audio' && <AudioVideoSettings />}
                  {activeTab === 'appearance' && <AppearanceSettings />}
                  {activeTab === 'notifications' && <NotificationsSettings />}
                  {activeTab === 'keybinds' && <KeybindsSettings />}
                  {activeTab === 'advanced' && <AdvancedSettings />}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SettingsModal;