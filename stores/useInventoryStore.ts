// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { User } from '../types';
import { useAuthStore } from './useAuthStore';
import { supabase } from '../lib/supabase';

export type ItemType = 'avatar_decoration' | 'profile_effect' | 'profile_banner';

export interface InventoryItem {
  id: string;
  type: ItemType;
  name: string;
  description: string;
  assetUrl: string; // Image or Lottie URL or CSS Class ID
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  price: number; // Rift Coins
  previewUrl?: string; // For animated previews
}

interface InventoryState {
  items: InventoryItem[];
  ownedItemIds: string[];
  isLoading: boolean;

  // Actions
  fetchInventory: () => Promise<void>;
  fetchShopItems: () => Promise<void>;
  equipItem: (itemId: string) => Promise<void>;
  unequipItem: (type: ItemType) => Promise<void>;
  purchaseItem: (item: InventoryItem) => Promise<{ success: boolean; message: string }>;
  grantItem: (itemId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  createItem: (item: Partial<InventoryItem>) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  ownedItemIds: [],
  isLoading: false,

  fetchShopItems: async () => {
    set({ isLoading: true });

    // Fetch from Supabase
    const { data, error } = await supabase
      .from('shop_items')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    if (error) {
      console.error('Failed to fetch shop items:', error);
      set({ isLoading: false });
      return;
    }

    if (data) {
      const mappedItems: InventoryItem[] = data.map((i: any) => ({
        id: i.id,
        type: i.type,
        name: i.name,
        description: i.description,
        assetUrl: i.asset_url,
        rarity: i.rarity,
        price: i.price,
        previewUrl: i.preview_url
      }));
      set({ items: mappedItems, isLoading: false });
    }
  },

  fetchInventory: async () => {
    // First ensure we have the shop items loaded
    if (get().items.length === 0) {
      await get().fetchShopItems();
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('inventory')
      .eq('id', user.id)
      .single();

    if (data && !error) {
      set({ ownedItemIds: data.inventory || [] });
    }
  },

  equipItem: async (itemId) => {
    const item = get().items.find(i => i.id === itemId);
    if (!item) return;

    const authStore = useAuthStore.getState();
    const currentUser = authStore.user;
    if (!currentUser) return;

    // Optimistic Update in UI
    const updatePayload: Partial<User> = {};
    if (item.type === 'avatar_decoration') updatePayload.avatarDecoration = item.assetUrl;
    if (item.type === 'profile_banner') updatePayload.bannerUrl = item.assetUrl;
    if (item.type === 'profile_effect') updatePayload.profileEffect = item.assetUrl;

    authStore.updateProfile(updatePayload);
  },

  unequipItem: async (type) => {
    const authStore = useAuthStore.getState();

    const updatePayload: Partial<User> = {};
    if (type === 'avatar_decoration') updatePayload.avatarDecoration = undefined;
    if (type === 'profile_banner') updatePayload.bannerUrl = undefined;
    if (type === 'profile_effect') updatePayload.profileEffect = undefined;

    authStore.updateProfile(updatePayload);
  },

  purchaseItem: async (item) => {
    const authStore = useAuthStore.getState();
    const currentUser = authStore.user;
    const state = get();

    if (!currentUser) return { success: false, message: 'Giriş yapmalısınız.' };
    if (state.ownedItemIds.includes(item.id)) return { success: false, message: 'Buna zaten sahipsiniz.' };
    if (currentUser.coins < item.price) return { success: false, message: 'Yetersiz bakiye.' };

    const newCoins = currentUser.coins - item.price;
    const newInventory = [...state.ownedItemIds, item.id];

    // Optimistic update
    authStore.updateProfile({ coins: newCoins });
    set({ ownedItemIds: newInventory });

    // DB Transaction
    const { error } = await supabase
      .from('profiles')
      .update({
        coins: newCoins,
        inventory: newInventory
      })
      .eq('id', currentUser.id);

    if (error) {
      // Rollback (Not implemented for simplicity, but recommended)
      return { success: false, message: 'Satın alma işlemi sırasında bir hata oluştu.' };
    }

    return { success: true, message: 'Satın alım başarılı!' };
  },

  grantItem: async (itemId) => {
    const authStore = useAuthStore.getState();
    const currentUser = authStore.user;
    const state = get();

    if (!currentUser || state.ownedItemIds.includes(itemId)) return;

    const newInventory = [...state.ownedItemIds, itemId];
    set({ ownedItemIds: newInventory });

    await supabase.from('profiles').update({ inventory: newInventory }).eq('id', currentUser.id);
  },

  removeItem: async (itemId) => {
    const authStore = useAuthStore.getState();
    const currentUser = authStore.user;
    const state = get();

    if (!currentUser) return;

    const newInventory = state.ownedItemIds.filter(id => id !== itemId);
    set({ ownedItemIds: newInventory });

    await supabase.from('profiles').update({ inventory: newInventory }).eq('id', currentUser.id);
  },

  createItem: async (item) => {
    const { data, error } = await supabase.from('shop_items').insert({
      name: item.name,
      type: item.type,
      description: item.description,
      asset_url: item.assetUrl,
      price: item.price,
      rarity: item.rarity,
      is_active: true
    }).select().single();

    if (data && !error) {
      const newItem: InventoryItem = {
        id: data.id,
        name: data.name,
        type: data.type,
        description: data.description,
        assetUrl: data.asset_url,
        price: data.price,
        rarity: data.rarity
      };
      set(state => ({ items: [...state.items, newItem] }));
    }
  }
}));
