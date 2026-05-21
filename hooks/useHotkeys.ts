// RISK: 🟢 LOW
import { useEffect } from 'react';
import { useVoiceStore } from '../stores/useVoiceStore';
import { useUIStore } from '../stores/useUIStore';

export const useHotkeys = () => {
  const { toggleMute, toggleDeafen, isConnected } = useVoiceStore();
  const { 
    closeProfile, 
    toggleSettings, 
    closeLevelUp, 
    closeMobileMenu, 
    isSettingsOpen,
    isRiftShopOpen,
    toggleRiftShop
  } = useUIStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input or textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      // --- VOICE CONTROLS ---
      // Toggle Mute: Ctrl + Shift + M
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyM') {
        e.preventDefault();
        if (isConnected) toggleMute();
      }

      // Toggle Deafen: Ctrl + Shift + D
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyD') {
        e.preventDefault();
        if (isConnected) toggleDeafen();
      }

      // --- UI CONTROLS ---
      // Close Modals / Escape
      if (e.key === 'Escape') {
        closeProfile();
        closeLevelUp();
        closeMobileMenu();
        if (isSettingsOpen) toggleSettings();
        if (isRiftShopOpen) toggleRiftShop();
      }

      // Open Settings: Ctrl + ,
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        toggleSettings();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConnected, toggleMute, toggleDeafen, closeProfile, toggleSettings, isSettingsOpen]);
};