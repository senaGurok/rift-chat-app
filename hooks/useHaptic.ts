// RISK: 🟢 LOW
import { useCallback } from 'react';

type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning';

export const useHaptic = () => {
  const trigger = useCallback((type: HapticType = 'light') => {
    // Check if navigator.vibrate is supported
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;

    try {
      switch (type) {
        case 'light':
          navigator.vibrate(5); // UI Click
          break;
        case 'medium':
          navigator.vibrate(10); // Toggle / Select
          break;
        case 'heavy':
          navigator.vibrate(15); // Long Press
          break;
        case 'success':
          navigator.vibrate([10, 30, 10]); // Da-Duh
          break;
        case 'warning':
          navigator.vibrate([30, 50, 10]);
          break;
        case 'error':
          navigator.vibrate([50, 50, 50, 50, 50]); // Buzz-Buzz-Buzz
          break;
      }
    } catch (e) {
      // Ignore errors on unsupported devices
    }
  }, []);

  return { trigger };
};