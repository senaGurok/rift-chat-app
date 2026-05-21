// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';

interface UserXP {
  xp: number;
  level: number;
  lastMessageAt: number; // For cooldown
}

interface LevelState {
  // serverId -> userId -> UserXP (Local Cache)
  levels: Record<string, Record<string, UserXP>>;
  
  // Actions
  addXp: (serverId: string, userId: string) => Promise<{ leveledUp: boolean, newLevel: number }>;
  getUserLevel: (serverId: string, userId: string) => UserXP;
  fetchLeaderboard: (serverId: string) => Promise<{ userId: string, xp: number, level: number, user: any }[]>;
}

const COOLDOWN_MS = 60 * 1000; // 1 minute cooldown per message XP

export const useLevelStore = create<LevelState>()(
  persist(
    (set, get) => ({
      levels: {},

      addXp: async (serverId, userId) => {
        const state = get();
        const serverData = state.levels[serverId] || {};
        const userData = serverData[userId] || { xp: 0, level: 0, lastMessageAt: 0 };

        // Check Cooldown
        const now = Date.now();
        if (now - userData.lastMessageAt < COOLDOWN_MS) {
          return { leveledUp: false, newLevel: userData.level };
        }

        // Add Random XP (15-25)
        const xpGain = Math.floor(Math.random() * 11) + 15;
        const currentTotalXp = userData.xp + xpGain;
        
        // Formula: Level = 0.1 * sqrt(XP)
        const newLevel = Math.floor(0.1 * Math.sqrt(currentTotalXp));
        const oldLevel = userData.level;
        const leveledUp = newLevel > oldLevel;

        // 1. Optimistic Update (Local)
        set({
          levels: {
            ...state.levels,
            [serverId]: {
              ...serverData,
              [userId]: {
                xp: currentTotalXp,
                level: newLevel,
                lastMessageAt: now
              }
            }
          }
        });

        // 2. Database Update (RPC call)
        // Calls the SQL function we created: increment_xp(p_server_id, p_user_id, xp_amount)
        const { error } = await supabase.rpc('increment_xp', { 
          p_server_id: serverId,
          p_user_id: userId, 
          xp_amount: xpGain 
        });

        if (error) {
          console.error("XP Update Failed:", error);
        }

        return { leveledUp, newLevel };
      },

      getUserLevel: (serverId, userId) => {
        const state = get();
        return state.levels[serverId]?.[userId] || { xp: 0, level: 0, lastMessageAt: 0 };
      },

      fetchLeaderboard: async (serverId) => {
        // Fetch top 50 users by XP from user_xp table joining profiles
        const { data, error } = await supabase
          .from('user_xp')
          .select(`
            xp,
            user:profiles(id, username, display_name, avatar_url, tier)
          `)
          .eq('server_id', serverId)
          .order('xp', { ascending: false })
          .limit(50);

        if (error || !data) return [];

        return data.map((entry: any) => ({
          userId: entry.user.id,
          xp: entry.xp || 0,
          level: Math.floor(0.1 * Math.sqrt(entry.xp || 0)),
          user: {
            username: entry.user.username,
            displayName: entry.user.display_name,
            avatarUrl: entry.user.avatar_url,
            tier: entry.user.tier
          }
        }));
      }
    }),
    {
      name: 'rift-levels-storage'
    }
  )
);

// Helper for UI progress bar
export const getLevelProgress = (totalXp: number) => {
  const level = Math.floor(0.1 * Math.sqrt(totalXp));
  const currentLevelXpBoundary = Math.pow(level / 0.1, 2);
  const nextLevelXpBoundary = Math.pow((level + 1) / 0.1, 2);
  
  const xpInLevel = totalXp - currentLevelXpBoundary;
  const xpRequiredForNext = nextLevelXpBoundary - currentLevelXpBoundary;
  
  return {
    level,
    progress: Math.min(100, Math.max(0, (xpInLevel / xpRequiredForNext) * 100)),
    current: Math.floor(xpInLevel),
    next: Math.floor(xpRequiredForNext)
  };
};