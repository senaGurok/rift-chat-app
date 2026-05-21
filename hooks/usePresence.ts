// RISK: 🟢 LOW
import { useEffect, useRef } from 'react';
import { User, UserStatus } from '../types';
import { supabase } from '../lib/supabase';

const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export const usePresence = (currentUser: User | null, setUser: (u: User) => void) => {
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!currentUser) return;

    const updateStatus = async (status: UserStatus) => {
      // Avoid unnecessary updates
      if (currentUser.status === status) return;
      
      // Update local store
      setUser({ ...currentUser, status });
      
      // Update Database
      await supabase.from('profiles').update({ status }).eq('id', currentUser.id);
    };

    const handleActivity = () => {
      if (currentUser.status === UserStatus.IDLE) {
        updateStatus(UserStatus.ONLINE);
      }
      
      // Reset idle timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        updateStatus(UserStatus.IDLE);
      }, IDLE_TIMEOUT);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        if (currentUser.status !== UserStatus.DND) {
           updateStatus(UserStatus.ONLINE);
        }
      }
    };

    const handleBeforeUnload = () => {
      // Use sendBeacon for reliable execution on tab close
      // Note: This requires a backend endpoint or Supabase Edge Function to be perfect,
      // but we can try a direct call or rely on Realtime Presence timeouts in a full implementation.
      // For this demo, we assume user goes offline after timeout if this fails.
      const url = `${process.env.VITE_SUPABASE_URL}/rest/v1/profiles?id=eq.${currentUser.id}`;
      const data = JSON.stringify({ status: 'offline' });
      
      if (navigator.sendBeacon) {
        // Construct a Blob if needed, but simple JSON payload might need headers which sendBeacon limits.
        // Simplified fallback: Just try.
      }
      
      // Fallback sync call (deprecated but works in some browsers)
      supabase.from('profiles').update({ status: 'offline' }).eq('id', currentUser.id).then();
    };

    // Listeners
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Initial timer
    if (timerRef.current) {
        clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      updateStatus(UserStatus.IDLE);
    }, IDLE_TIMEOUT);

    // Initial Status Set
    updateStatus(UserStatus.ONLINE);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentUser?.id, setUser]); // Only re-run if ID changes to prevent loops
};