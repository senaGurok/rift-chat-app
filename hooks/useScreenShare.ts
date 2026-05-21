// RISK: 🟡 MEDIUM
import { useCallback } from 'react';
import { useVoiceStore } from '../stores/useVoiceStore';
import { useNotificationStore } from '../stores/useNotificationStore';

export const useScreenShare = () => {
  const { startScreenShare, stopScreenShare } = useVoiceStore();
  const { addToast } = useNotificationStore();

  const startShare = useCallback(async (resolution: '720p' | '1080p' | '4k', fps: 30 | 60) => {
    try {
      // Calculate constraints based on selection
      const height = resolution === '4k' ? 2160 : resolution === '1080p' ? 1080 : 720;
      
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          height: { ideal: height },
          frameRate: { ideal: fps }
        },
        audio: true // Also capture system audio if sharing a tab
      });

      // Handle stream stop via browser UI
      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
        addToast({ type: 'info', title: 'Yayın Durdu', message: 'Ekran paylaşımı sonlandırıldı.' });
      };

      startScreenShare(stream, { resolution, fps });
      
    } catch (err: any) {
      if (err.name !== 'NotAllowedError') {
        console.error('Screen share error:', err);
        addToast({ type: 'error', title: 'Hata', message: 'Ekran paylaşımı başlatılamadı.' });
      }
    }
  }, [startScreenShare, stopScreenShare, addToast]);

  return { startShare };
};
