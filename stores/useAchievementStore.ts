// RISK: 🟢 LOW
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Achievement, UserStats, AchievementCriteria } from '../types';
import { supabase } from '../lib/supabase';
import { useAuthStore } from './useAuthStore';
import { useInventoryStore } from './useInventoryStore';
import { useNotificationStore } from './useNotificationStore';
import { MessageSquare, Mic, UserPlus, Trophy, Zap, Award } from 'lucide-react';

// Icon Mapper since DB stores strings
const ICON_MAP: Record<string, any> = {
  'MessageSquare': MessageSquare,
  'Mic': Mic,
  'UserPlus': UserPlus,
  'Trophy': Trophy,
  'Zap': Zap,
  'Award': Award
};

interface AchievementState {
  stats: UserStats;
  unlockedAchievementIds: string[];
  achievements: Achievement[];

  // Actions
  fetchStats: () => Promise<void>;
  fetchAchievements: () => Promise<void>;
  incrementStat: (criteria: AchievementCriteria, amount: number) => void;
  checkAchievements: () => void;
  createAchievement: (ach: Partial<Achievement>) => Promise<void>;
}

export const useAchievementStore = create<AchievementState>((set, get) => ({
  stats: {
    messageCount: 0,
    voiceMinutes: 0,
    serverJoinCount: 0,
    friendCount: 0
  },
  unlockedAchievementIds: [],
  achievements: [],

  fetchAchievements: async () => {
    const { data, error } = await supabase
      .from('global_achievements')
      .select('*');

    if (data && !error) {
      const mappedAchievements: Achievement[] = data.map((a: any) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        icon: ICON_MAP[a.icon_name] || Trophy,
        criteria: a.criteria as AchievementCriteria,
        threshold: a.threshold,
        xpReward: a.xp_reward,
        rewardItemId: a.reward_item_id,
        rarity: a.rarity
      }));
      set({ achievements: mappedAchievements });
    }
  },

  fetchStats: async () => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    // Ensure achievements are loaded
    if (get().achievements.length === 0) {
      await get().fetchAchievements();
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('stats, achievements')
      .eq('id', user.id)
      .single();

    if (data && !error) {
      set({
        stats: (data.stats as UserStats) || get().stats,
        unlockedAchievementIds: data.achievements || []
      });
    }
  },

  incrementStat: (criteria, amount) => {
    const state = get();
    const newStats = { ...state.stats };

    switch (criteria) {
      case 'message_count':
        newStats.messageCount += amount;
        break;
      case 'voice_minutes':
        newStats.voiceMinutes += amount;
        break;
      case 'server_join_count':
        newStats.serverJoinCount += amount;
        break;
      case 'friend_count':
        newStats.friendCount += amount;
        break;
    }

    set({ stats: newStats });
    get().checkAchievements();

    const { user } = useAuthStore.getState();
    if (user) {
      // Debounce logic could be added here for performance
      supabase.from('profiles').update({ stats: newStats }).eq('id', user.id).then();
    }
  },

  checkAchievements: () => {
    const { stats, unlockedAchievementIds, achievements } = get();
    const { addToast } = useNotificationStore.getState();
    const { grantItem } = useInventoryStore.getState();
    const { user } = useAuthStore.getState();

    if (!user) return;

    const newUnlocks: string[] = [];

    achievements.forEach(ach => {
      if (unlockedAchievementIds.includes(ach.id)) return;

      let currentVal = 0;
      switch (ach.criteria) {
        case 'message_count': currentVal = stats.messageCount; break;
        case 'voice_minutes': currentVal = stats.voiceMinutes; break;
        case 'server_join_count': currentVal = stats.serverJoinCount; break;
        case 'friend_count': currentVal = stats.friendCount; break;
      }

      if (currentVal >= ach.threshold) {
        newUnlocks.push(ach.id);

        // Trigger Reward
        addToast({
          type: 'success',
          title: 'Başarım Açıldı!',
          message: `${ach.title} - ${ach.xpReward} XP kazanıldı.`,
          duration: 5000
        });

        if (ach.rewardItemId) {
          grantItem(ach.rewardItemId);
          addToast({
            type: 'info',
            title: 'Ödül Kazanıldı',
            message: 'Envanterine yeni bir eşya eklendi.',
            duration: 5000
          });
        }
      }
    });

    if (newUnlocks.length > 0) {
      const updatedList = [...unlockedAchievementIds, ...newUnlocks];
      set({ unlockedAchievementIds: updatedList });

      supabase.from('profiles').update({ achievements: updatedList }).eq('id', user.id).then();
    }
  },

  createAchievement: async (ach) => {
    const { data, error } = await supabase.from('global_achievements').insert({
      title: ach.title,
      description: ach.description,
      icon_name: 'Trophy', // Default for now
      criteria: ach.criteria,
      threshold: ach.threshold,
      xp_reward: ach.xpReward,
      rarity: ach.rarity,
      reward_item_id: ach.rewardItemId
    }).select().single();

    if (data && !error) {
      const newAch: Achievement = {
        id: data.id,
        title: data.title,
        description: data.description,
        icon: ICON_MAP['Trophy'],
        criteria: data.criteria,
        threshold: data.threshold,
        xpReward: data.xp_reward,
        rarity: data.rarity,
        rewardItemId: data.reward_item_id
      };
      set(state => ({ achievements: [...state.achievements, newAch] }));
    }
  }
}));
