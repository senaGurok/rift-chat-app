// RISK: 🟢 LOW
import { useEffect, useRef } from 'react';
import { useVoiceStore } from '../stores/useVoiceStore';
import { useNotificationStore } from '../stores/useNotificationStore';
import { useSettingsStore } from '../stores/useSettingsStore';

// Simple oscillators for synthesized UI sounds to avoid large base64 strings
const playTone = (freq: number, type: OscillatorType, duration: number, vol = 0.1) => {
  const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
  if (!AudioContextClass) return;

  const ctx = new AudioContextClass();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
};

export const useSoundEffects = () => {
  const { isMuted, isDeafened, isConnected } = useVoiceStore();
  const { toasts } = useNotificationStore();
  const { notifications } = useSettingsStore();

  // Track previous states to detect changes
  const prevMuted = useRef(isMuted);
  const prevDeafened = useRef(isDeafened);
  const prevConnected = useRef(isConnected);
  const prevToastCount = useRef(toasts.length);

  // Mute/Unmute Sounds
  useEffect(() => {
    if (prevMuted.current !== isMuted && notifications.sounds.mute) {
      if (isMuted) {
        // Mute Sound (Descending pitch)
        playTone(400, 'sine', 0.1);
        setTimeout(() => playTone(300, 'sine', 0.1), 100);
      } else {
        // Unmute Sound (Ascending pitch)
        playTone(300, 'sine', 0.1);
        setTimeout(() => playTone(400, 'sine', 0.1), 100);
      }
      prevMuted.current = isMuted;
    }
  }, [isMuted, notifications.sounds.mute]);

  // Deafen Sounds
  useEffect(() => {
    if (prevDeafened.current !== isDeafened && notifications.sounds.mute) {
      playTone(isDeafened ? 200 : 600, 'triangle', 0.15);
      prevDeafened.current = isDeafened;
    }
  }, [isDeafened, notifications.sounds.mute]);

  // Connection Sounds
  useEffect(() => {
    if (prevConnected.current !== isConnected) {
      if (isConnected && notifications.sounds.userJoin) {
        // Connected (Happy chirp)
        playTone(500, 'sine', 0.1);
        setTimeout(() => playTone(800, 'sine', 0.2), 100);
      } else if (!isConnected && notifications.sounds.userJoin) {
        // Disconnected (Soft descending tone)
        playTone(400, 'sine', 0.15, 0.08);
        setTimeout(() => playTone(280, 'sine', 0.2, 0.06), 100);
      }
      prevConnected.current = isConnected;
    }
  }, [isConnected, notifications.sounds.userJoin]);

  // Notification Toast Sounds
  useEffect(() => {
    if (toasts.length > prevToastCount.current && notifications.sounds.message) {
      const newToast = toasts[toasts.length - 1];
      // Only play sound for success/error/warning
      if (newToast.type === 'error') {
        playTone(150, 'sawtooth', 0.3);
      } else if (newToast.type === 'success') {
        playTone(800, 'sine', 0.1, 0.05);
      } else {
        playTone(400, 'sine', 0.1, 0.05);
      }
    }
    prevToastCount.current = toasts.length;
  }, [toasts, notifications.sounds.message]);
};