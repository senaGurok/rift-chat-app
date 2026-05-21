// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎮 COSMETICS STORE
// Zustand store for cosmetic catalog, inventory, and equipped items
// Now with Supabase integration for server sync
// ═══════════════════════════════════════════════════════════════

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import type {
    Cosmetic,
    ProfileFrame,
    Banner,
    CardEffect,
    NameEffect,
    UserInventoryItem,
    UserEquippedCosmetics,
    MembershipTier,
    RarityLevel,
    CosmeticType
} from '../types/cosmetics';

import { ALL_FRAMES, FRAMES_BY_ID } from '../data/cosmetics/frames';
import { ALL_BANNERS, BANNERS_BY_ID } from '../data/cosmetics/banners';
import { CARD_EFFECTS, NAME_EFFECTS, CARD_EFFECTS_BY_ID, NAME_EFFECTS_BY_ID } from '../data/cosmetics/effects';

// ─── TYPES ───
interface FilterOptions {
    type?: CosmeticType;
    rarity?: RarityLevel;
    tier?: MembershipTier;
    search?: string;
    purchasable?: boolean;
    owned?: boolean;
}

interface CosmeticsState {
    // Catalog
    frames: ProfileFrame[];
    banners: Banner[];
    cardEffects: CardEffect[];
    nameEffects: NameEffect[];

    // User Inventory
    inventory: UserInventoryItem[];
    equipped: UserEquippedCosmetics | null;

    // User Info
    userTier: MembershipTier;
    coins: number;

    // UI State
    previewCosmetic: Cosmetic | null;
    filterOptions: FilterOptions;
    isLoading: boolean;

    // Actions - Catalog
    getCosmeticById: (id: string) => Cosmetic | undefined;
    getFrameById: (id: string) => ProfileFrame | undefined;
    getBannerById: (id: string) => Banner | undefined;
    getCardEffectById: (id: string) => CardEffect | undefined;
    getNameEffectById: (id: string) => NameEffect | undefined;

    // Actions - Filter
    setFilterOptions: (options: Partial<FilterOptions>) => void;
    getFilteredCosmetics: () => Cosmetic[];
    getAvailableForTier: (tier: MembershipTier) => Cosmetic[];

    // Actions - Inventory
    addToInventory: (item: UserInventoryItem) => void;
    removeFromInventory: (cosmeticId: string) => void;
    isOwned: (cosmeticId: string) => boolean;

    // Actions - Equip
    equipCosmetic: (type: CosmeticType, cosmeticId: string) => void;
    unequipCosmetic: (type: CosmeticType) => void;
    getEquippedFrame: () => ProfileFrame | undefined;
    getEquippedBanner: () => Banner | undefined;
    getEquippedCardEffect: () => CardEffect | undefined;
    getEquippedNameEffect: () => NameEffect | undefined;

    // Actions - Preview
    setPreviewCosmetic: (cosmetic: Cosmetic | null) => void;

    // Actions - User
    setUserTier: (tier: MembershipTier) => void;
    setCoins: (amount: number) => void;
    addCoins: (amount: number) => void;
    spendCoins: (amount: number) => boolean;

    // Utils
    getTierDiscount: () => number;
    getDiscountedPrice: (basePrice: number) => number;
    canPurchase: (cosmetic: Cosmetic) => boolean;

    // ─── SUPABASE SYNC ACTIONS ───
    fetchUserCosmetics: () => Promise<void>;
    syncInventoryToSupabase: () => Promise<void>;
    syncEquippedToSupabase: () => Promise<void>;
    purchaseCosmeticFromStore: (cosmeticId: string) => Promise<{ success: boolean; error?: string }>;

    // ─── PHASE 3: CHANCE GAMES ───
    openMysteryBox: (boxId: string) => Promise<{ success: boolean; reward?: { cosmeticId: string; rarity: string }; error?: string }>;
    spinWheel: () => Promise<{ success: boolean; reward?: { type: string; value?: number; cosmeticId?: string }; error?: string }>;
    wheelSpinsRemaining: number;
    lastWheelSpin: Date | null;

    // ─── PHASE 3: FUSION ───
    performFusion: (recipeId: string, catalystId?: string) => Promise<{ success: boolean; resultCosmeticId?: string; error?: string }>;

    // ─── PHASE 3: SEASON/BATTLE PASS ───
    seasonProgress: { level: number; exp: number; hasPremium: boolean } | null;
    fetchSeasonProgress: () => Promise<void>;
    claimSeasonReward: (level: number, track: 'free' | 'premium') => Promise<{ success: boolean; error?: string }>;
    addSeasonExp: (amount: number) => void;

    // ─── PHASE 3: TRADING ───
    tradeListings: TradeListing[];
    fetchTradeListings: () => Promise<void>;
    createTradeListing: (inventoryItemId: string, priceCoins: number) => Promise<{ success: boolean; listingId?: string; error?: string }>;
    cancelTradeListing: (listingId: string) => Promise<{ success: boolean; error?: string }>;
    buyFromListing: (listingId: string) => Promise<{ success: boolean; error?: string }>;

    // ─── PHASE 3: SOCIAL ───
    likeCosmetic: (cosmeticId: string) => Promise<{ success: boolean; error?: string }>;
    unlikeCosmetic: (cosmeticId: string) => Promise<{ success: boolean; error?: string }>;
    rateCosmetic: (cosmeticId: string, rating: number, reviewText?: string) => Promise<{ success: boolean; error?: string }>;
    giftCosmetic: (cosmeticId: string, recipientId: string, message?: string) => Promise<{ success: boolean; error?: string }>;
}

// ─── TYPES ───
export interface TradeListing {
    id: string;
    sellerId: string;
    inventoryItemId: string;
    priceCoins: number;
    status: 'active' | 'sold' | 'cancelled' | 'expired';
    createdAt: Date;
    expiresAt?: Date;
}

// ─── TIER LEVEL HELPER ───
const tierLevel = (tier: MembershipTier): number => {
    const levels: Record<MembershipTier, number> = {
        free: 0,
        rift_plus: 1,
        rift_pro: 2,
        rift_ultimate: 3
    };
    return levels[tier];
};

// ─── TIER DISCOUNTS ───
const TIER_DISCOUNTS: Record<MembershipTier, number> = {
    free: 0,
    rift_plus: 10,
    rift_pro: 25,
    rift_ultimate: 40
};

// ─── STORE ───
export const useCosmeticsStore = create<CosmeticsState>()(
    persist(
        (set, get) => ({
            // Initial State
            frames: ALL_FRAMES,
            banners: ALL_BANNERS,
            cardEffects: CARD_EFFECTS,
            nameEffects: NAME_EFFECTS,

            inventory: [],
            equipped: null,

            userTier: 'free',
            coins: 100, // Starting coins

            previewCosmetic: null,
            filterOptions: {},
            isLoading: false,

            // ─── CATALOG GETTERS ───
            getCosmeticById: (id: string) => {
                const frame = FRAMES_BY_ID[id];
                if (frame) return frame;

                const banner = BANNERS_BY_ID[id];
                if (banner) return banner;

                const cardEffect = CARD_EFFECTS_BY_ID[id];
                if (cardEffect) return cardEffect;

                const nameEffect = NAME_EFFECTS_BY_ID[id];
                if (nameEffect) return nameEffect;

                return undefined;
            },

            getFrameById: (id: string) => FRAMES_BY_ID[id],
            getBannerById: (id: string) => BANNERS_BY_ID[id],
            getCardEffectById: (id: string) => CARD_EFFECTS_BY_ID[id],
            getNameEffectById: (id: string) => NAME_EFFECTS_BY_ID[id],

            // ─── FILTER ───
            setFilterOptions: (options) => {
                set((state) => ({
                    filterOptions: { ...state.filterOptions, ...options }
                }));
            },

            getFilteredCosmetics: () => {
                const { frames, banners, cardEffects, nameEffects, filterOptions, inventory } = get();
                let all: Cosmetic[] = [...frames, ...banners, ...cardEffects, ...nameEffects];

                if (filterOptions.type) {
                    all = all.filter(c => c.type === filterOptions.type);
                }

                if (filterOptions.rarity) {
                    all = all.filter(c => c.rarity === filterOptions.rarity);
                }

                if (filterOptions.tier) {
                    all = all.filter(c =>
                        !c.requiredTier || tierLevel(filterOptions.tier!) >= tierLevel(c.requiredTier)
                    );
                }

                if (filterOptions.purchasable !== undefined) {
                    all = all.filter(c => c.isPurchasable === filterOptions.purchasable);
                }

                if (filterOptions.owned !== undefined) {
                    const ownedIds = new Set(inventory.map(i => i.cosmeticId));
                    all = all.filter(c =>
                        filterOptions.owned ? ownedIds.has(c.id) : !ownedIds.has(c.id)
                    );
                }

                if (filterOptions.search) {
                    const searchLower = filterOptions.search.toLowerCase();
                    all = all.filter(c =>
                        c.name.toLowerCase().includes(searchLower) ||
                        c.description?.toLowerCase().includes(searchLower)
                    );
                }

                return all;
            },

            getAvailableForTier: (tier: MembershipTier) => {
                const { frames, banners, cardEffects, nameEffects } = get();
                const all: Cosmetic[] = [...frames, ...banners, ...cardEffects, ...nameEffects];

                return all.filter(c =>
                    !c.requiredTier || tierLevel(tier) >= tierLevel(c.requiredTier)
                );
            },

            // ─── INVENTORY ───
            addToInventory: (item) => {
                set((state) => ({
                    inventory: [...state.inventory, item]
                }));
            },

            removeFromInventory: (cosmeticId) => {
                set((state) => ({
                    inventory: state.inventory.filter(i => i.cosmeticId !== cosmeticId)
                }));
            },

            isOwned: (cosmeticId) => {
                return get().inventory.some(i => i.cosmeticId === cosmeticId);
            },

            // ─── EQUIP ───
            equipCosmetic: (type, cosmeticId) => {
                set((state) => {
                    const newEquipped = { ...state.equipped } as UserEquippedCosmetics;

                    switch (type) {
                        case 'profile_frame':
                            newEquipped.profileFrameId = cosmeticId;
                            break;
                        case 'banner':
                            newEquipped.bannerId = cosmeticId;
                            break;
                        case 'card_effect':
                            newEquipped.cardEffectId = cosmeticId;
                            break;
                        case 'name_effect':
                            newEquipped.nameEffectId = cosmeticId;
                            break;
                        case 'avatar_effect':
                            newEquipped.avatarEffectId = cosmeticId;
                            break;
                        case 'chat_bubble':
                            newEquipped.chatBubbleId = cosmeticId;
                            break;
                        case 'status_icon':
                            newEquipped.statusIconId = cosmeticId;
                            break;
                        case 'title':
                            newEquipped.activeTitleId = cosmeticId;
                            break;
                    }

                    newEquipped.updatedAt = new Date();

                    // Update inventory equipped status
                    const inventory = state.inventory.map(item => ({
                        ...item,
                        isEquipped: item.cosmeticId === cosmeticId ? true :
                            (item.cosmetic?.type === type ? false : item.isEquipped)
                    }));

                    return { equipped: newEquipped, inventory };
                });
            },

            unequipCosmetic: (type) => {
                set((state) => {
                    const newEquipped = { ...state.equipped } as UserEquippedCosmetics;

                    switch (type) {
                        case 'profile_frame':
                            newEquipped.profileFrameId = undefined;
                            break;
                        case 'banner':
                            newEquipped.bannerId = undefined;
                            break;
                        case 'card_effect':
                            newEquipped.cardEffectId = undefined;
                            break;
                        case 'name_effect':
                            newEquipped.nameEffectId = undefined;
                            break;
                        case 'avatar_effect':
                            newEquipped.avatarEffectId = undefined;
                            break;
                        case 'chat_bubble':
                            newEquipped.chatBubbleId = undefined;
                            break;
                        case 'status_icon':
                            newEquipped.statusIconId = undefined;
                            break;
                        case 'title':
                            newEquipped.activeTitleId = undefined;
                            break;
                    }

                    newEquipped.updatedAt = new Date();

                    return { equipped: newEquipped };
                });
            },

            getEquippedFrame: () => {
                const { equipped } = get();
                if (!equipped?.profileFrameId) return undefined;
                return FRAMES_BY_ID[equipped.profileFrameId];
            },

            getEquippedBanner: () => {
                const { equipped } = get();
                if (!equipped?.bannerId) return undefined;
                return BANNERS_BY_ID[equipped.bannerId];
            },

            getEquippedCardEffect: () => {
                const { equipped } = get();
                if (!equipped?.cardEffectId) return undefined;
                return CARD_EFFECTS_BY_ID[equipped.cardEffectId];
            },

            getEquippedNameEffect: () => {
                const { equipped } = get();
                if (!equipped?.nameEffectId) return undefined;
                return NAME_EFFECTS_BY_ID[equipped.nameEffectId];
            },

            // ─── PREVIEW ───
            setPreviewCosmetic: (cosmetic) => {
                set({ previewCosmetic: cosmetic });
            },

            // ─── USER ───
            setUserTier: (tier) => {
                set({ userTier: tier });
            },

            setCoins: (amount) => {
                set({ coins: Math.max(0, amount) });
            },

            addCoins: (amount) => {
                set((state) => ({ coins: state.coins + amount }));
            },

            spendCoins: (amount) => {
                const { coins } = get();
                if (coins >= amount) {
                    set({ coins: coins - amount });
                    return true;
                }
                return false;
            },

            // ─── UTILS ───
            getTierDiscount: () => {
                const { userTier } = get();
                return TIER_DISCOUNTS[userTier];
            },

            getDiscountedPrice: (basePrice) => {
                const discount = get().getTierDiscount();
                return Math.floor(basePrice * (1 - discount / 100));
            },

            canPurchase: (cosmetic) => {
                const { coins, userTier, isOwned, getDiscountedPrice } = get();

                // Already owned
                if (isOwned(cosmetic.id)) return false;

                // Check tier requirement
                if (cosmetic.requiredTier && tierLevel(userTier) < tierLevel(cosmetic.requiredTier)) {
                    return false;
                }

                // Check price
                if (!cosmetic.isPurchasable) return false;

                const price = getDiscountedPrice(cosmetic.coinPrice);
                return coins >= price;
            },

            // ─── SUPABASE SYNC ───
            fetchUserCosmetics: async () => {
                set({ isLoading: true });
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) {
                        set({ isLoading: false });
                        return;
                    }

                    // Fetch user profile for tier and coins
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('membership_tier, rift_coins')
                        .eq('id', user.id)
                        .single();

                    if (profile) {
                        set({
                            userTier: (profile.membership_tier as MembershipTier) || 'free',
                            coins: profile.rift_coins || 0
                        });
                    }

                    // Fetch user inventory
                    const { data: inventoryData } = await supabase
                        .from('user_inventory')
                        .select('*')
                        .eq('user_id', user.id);

                    if (inventoryData) {
                        const inventory: UserInventoryItem[] = inventoryData.map((item: any) => ({
                            id: item.id,
                            userId: item.user_id,
                            cosmeticId: item.cosmetic_id,
                            acquiredAt: new Date(item.acquired_at),
                            acquiredVia: item.acquired_via,
                            acquiredFrom: item.acquired_from,
                            isEquipped: item.is_equipped,
                            equippedAt: item.equipped_at ? new Date(item.equipped_at) : undefined,
                            isTradeable: item.is_tradeable,
                            expiresAt: item.expires_at ? new Date(item.expires_at) : undefined,
                            serialNumber: item.serial_number
                        }));
                        set({ inventory });
                    }

                    // Fetch equipped cosmetics
                    const { data: equippedData } = await supabase
                        .from('user_equipped_cosmetics')
                        .select('*')
                        .eq('user_id', user.id)
                        .single();

                    if (equippedData) {
                        set({
                            equipped: {
                                userId: equippedData.user_id,
                                profileFrameId: equippedData.profile_frame_id,
                                bannerId: equippedData.banner_id,
                                avatarEffectId: equippedData.avatar_effect_id,
                                nameEffectId: equippedData.name_effect_id,
                                cardEffectId: equippedData.card_effect_id,
                                chatBubbleId: equippedData.chat_bubble_id,
                                statusIconId: equippedData.status_icon_id,
                                activeTitleId: equippedData.active_title_id,
                                updatedAt: new Date(equippedData.updated_at)
                            }
                        });
                    }
                } catch (error) {
                    console.error('[CosmeticsStore] Fetch error:', error);
                } finally {
                    set({ isLoading: false });
                }
            },

            syncInventoryToSupabase: async () => {
                const { inventory } = get();
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;

                    // Upsert inventory items
                    for (const item of inventory) {
                        await supabase
                            .from('user_inventory')
                            .upsert({
                                id: item.id,
                                user_id: user.id,
                                cosmetic_id: item.cosmeticId,
                                acquired_at: item.acquiredAt.toISOString(),
                                acquired_via: item.acquiredVia,
                                is_equipped: item.isEquipped,
                                is_tradeable: item.isTradeable
                            }, { onConflict: 'user_id,cosmetic_id' });
                    }
                } catch (error) {
                    console.error('[CosmeticsStore] Sync inventory error:', error);
                }
            },

            syncEquippedToSupabase: async () => {
                const { equipped } = get();
                if (!equipped) return;

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;

                    await supabase
                        .from('user_equipped_cosmetics')
                        .upsert({
                            user_id: user.id,
                            profile_frame_id: equipped.profileFrameId,
                            banner_id: equipped.bannerId,
                            avatar_effect_id: equipped.avatarEffectId,
                            name_effect_id: equipped.nameEffectId,
                            card_effect_id: equipped.cardEffectId,
                            chat_bubble_id: equipped.chatBubbleId,
                            status_icon_id: equipped.statusIconId,
                            active_title_id: equipped.activeTitleId,
                            updated_at: new Date().toISOString()
                        }, { onConflict: 'user_id' });
                } catch (error) {
                    console.error('[CosmeticsStore] Sync equipped error:', error);
                }
            },

            purchaseCosmeticFromStore: async (cosmeticId: string) => {
                const { getCosmeticById, canPurchase, getDiscountedPrice, addToInventory } = get();
                const cosmetic = getCosmeticById(cosmeticId);

                if (!cosmetic) {
                    return { success: false, error: 'Kozmetik bulunamadı' };
                }

                if (!canPurchase(cosmetic)) {
                    return { success: false, error: 'Satın alma şartları karşılanmıyor' };
                }

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) {
                        return { success: false, error: 'Giriş yapmalısınız' };
                    }

                    // Try to use the purchase_cosmetic RPC if available
                    const { data, error } = await supabase.rpc('purchase_cosmetic', {
                        p_user_id: user.id,
                        p_cosmetic_id: cosmeticId
                    });

                    if (error) {
                        // Fallback to manual purchase if RPC doesn't exist
                        if (error.message.includes('function') || error.message.includes('does not exist')) {
                            const price = getDiscountedPrice(cosmetic.coinPrice);
                            const currentCoins = get().coins;
                            const newBalance = currentCoins - price;

                            // Update coins in profiles
                            await supabase
                                .from('profiles')
                                .update({ rift_coins: newBalance })
                                .eq('id', user.id);

                            // Add to inventory
                            const newItem: UserInventoryItem = {
                                id: crypto.randomUUID(),
                                userId: user.id,
                                cosmeticId: cosmeticId,
                                acquiredAt: new Date(),
                                acquiredVia: 'purchase',
                                isEquipped: false,
                                isTradeable: true
                            };

                            await supabase
                                .from('user_inventory')
                                .insert({
                                    id: newItem.id,
                                    user_id: user.id,
                                    cosmetic_id: cosmeticId,
                                    acquired_at: newItem.acquiredAt.toISOString(),
                                    acquired_via: 'purchase',
                                    is_equipped: false,
                                    is_tradeable: true
                                });

                            // Update local state
                            set({ coins: newBalance });
                            addToInventory(newItem);

                            return { success: true };
                        }
                        return { success: false, error: error.message };
                    }

                    // RPC succeeded, update local state
                    if (data?.success) {
                        set({ coins: data.new_balance });
                        addToInventory({
                            id: crypto.randomUUID(),
                            userId: user.id,
                            cosmeticId: cosmeticId,
                            acquiredAt: new Date(),
                            acquiredVia: 'purchase',
                            isEquipped: false,
                            isTradeable: true
                        });
                        return { success: true };
                    }

                    return { success: false, error: data?.error || 'Bilinmeyen hata' };
                } catch (error: any) {
                    console.error('[CosmeticsStore] Purchase error:', error);
                    return { success: false, error: error.message || 'Satın alma başarısız' };
                }
            },

            // ─── PHASE 3: CHANCE GAMES ───
            wheelSpinsRemaining: 1,
            lastWheelSpin: null,

            openMysteryBox: async (boxId: string) => {
                const { coins, spendCoins, addToInventory, getCosmeticById } = get();

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    // Get box data
                    const { data: box } = await supabase
                        .from('mystery_boxes')
                        .select('*')
                        .eq('id', boxId)
                        .eq('is_active', true)
                        .single();

                    if (!box) {
                        // Fallback to local data
                        const { MYSTERY_BOXES_BY_ID, selectFromLootTable } = await import('../data/cosmetics/chanceGames');
                        const localBox = MYSTERY_BOXES_BY_ID[boxId];
                        if (!localBox) return { success: false, error: 'Kutu bulunamadı' };

                        if (coins < localBox.coinPrice) {
                            return { success: false, error: 'Yetersiz coin' };
                        }

                        spendCoins(localBox.coinPrice);
                        const resultCosmeticId = selectFromLootTable(localBox.lootTable);
                        const cosmetic = getCosmeticById(resultCosmeticId);

                        if (cosmetic) {
                            addToInventory({
                                id: crypto.randomUUID(),
                                userId: user.id,
                                cosmeticId: resultCosmeticId,
                                acquiredAt: new Date(),
                                acquiredVia: 'drop',
                                isEquipped: false,
                                isTradeable: true
                            });
                        }

                        return { success: true, reward: { cosmeticId: resultCosmeticId, rarity: cosmetic?.rarity || 'common' } };
                    }

                    // Use Supabase box
                    if (coins < box.coin_price) {
                        return { success: false, error: 'Yetersiz coin' };
                    }

                    spendCoins(box.coin_price);

                    // Random select from loot table
                    const lootTable = box.loot_table as { cosmetic_id: string; weight: number }[];
                    const totalWeight = lootTable.reduce((sum, item) => sum + item.weight, 0);
                    let random = Math.random() * totalWeight;
                    let resultCosmeticId = lootTable[0]?.cosmetic_id || '';

                    for (const item of lootTable) {
                        random -= item.weight;
                        if (random <= 0) {
                            resultCosmeticId = item.cosmetic_id;
                            break;
                        }
                    }

                    // Save to history
                    await supabase.from('user_mystery_box_history').insert({
                        user_id: user.id,
                        box_id: boxId,
                        result_cosmetic_id: resultCosmeticId,
                        coins_spent: box.coin_price
                    });

                    addToInventory({
                        id: crypto.randomUUID(),
                        userId: user.id,
                        cosmeticId: resultCosmeticId,
                        acquiredAt: new Date(),
                        acquiredVia: 'drop',
                        isEquipped: false,
                        isTradeable: true
                    });

                    return { success: true, reward: { cosmeticId: resultCosmeticId, rarity: box.guaranteed_rarity || 'common' } };
                } catch (error: any) {
                    console.error('[CosmeticsStore] Open box error:', error);
                    return { success: false, error: error.message || 'Kutu açma başarısız' };
                }
            },

            spinWheel: async () => {
                const { wheelSpinsRemaining, addCoins, addToInventory } = get();

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    if (wheelSpinsRemaining <= 0) {
                        return { success: false, error: 'Günlük çevirme hakkınız doldu' };
                    }

                    // Use local wheel rewards
                    const { WHEEL_REWARDS, selectWheelReward } = await import('../data/cosmetics/chanceGames');
                    const reward = selectWheelReward(WHEEL_REWARDS);

                    set({
                        wheelSpinsRemaining: wheelSpinsRemaining - 1,
                        lastWheelSpin: new Date()
                    });

                    // Save to history
                    supabase.from('user_wheel_history').insert({
                        user_id: user.id,
                        reward_id: reward.id,
                        result_type: reward.rewardType,
                        result_value: reward.rewardValue
                    }).then(() => { }); // Fire and forget - ignore if table doesn't exist

                    // Apply reward
                    switch (reward.rewardType) {
                        case 'coins':
                        case 'jackpot':
                            addCoins(reward.rewardValue || 0);
                            break;
                        case 'free_spin':
                            set({ wheelSpinsRemaining: get().wheelSpinsRemaining + 1 });
                            break;
                        case 'cosmetic':
                            if (reward.rewardCosmeticId) {
                                addToInventory({
                                    id: crypto.randomUUID(),
                                    userId: user.id,
                                    cosmeticId: reward.rewardCosmeticId,
                                    acquiredAt: new Date(),
                                    acquiredVia: 'drop',
                                    isEquipped: false,
                                    isTradeable: true
                                });
                            }
                            break;
                    }

                    return { success: true, reward: { type: reward.rewardType, value: reward.rewardValue, cosmeticId: reward.rewardCosmeticId } };
                } catch (error: any) {
                    console.error('[CosmeticsStore] Spin wheel error:', error);
                    return { success: false, error: error.message || 'Çark çevirme başarısız' };
                }
            },

            // ─── PHASE 3: FUSION ───
            performFusion: async (recipeId: string, catalystId?: string) => {
                const { coins, spendCoins, addToInventory, userTier } = get();

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    // Get recipe from local data
                    const { FUSION_RECIPES_BY_ID, FUSION_CATALYSTS_BY_ID } = await import('../data/cosmetics/fusion');
                    const recipe = FUSION_RECIPES_BY_ID[recipeId];
                    if (!recipe || !recipe.isActive) return { success: false, error: 'Tarif bulunamadı' };

                    // Check tier requirement
                    if (recipe.requiredTier) {
                        const tierLevels = { free: 0, rift_plus: 1, rift_pro: 2, rift_ultimate: 3 };
                        if (tierLevels[userTier] < tierLevels[recipe.requiredTier]) {
                            return { success: false, error: 'Yetersiz üyelik seviyesi' };
                        }
                    }

                    // Check coins
                    if (coins < recipe.requiredCoins) {
                        return { success: false, error: 'Yetersiz coin' };
                    }

                    // Calculate success rate
                    let successRate = recipe.successRate;
                    let catalystCost = 0;
                    if (catalystId) {
                        const catalyst = FUSION_CATALYSTS_BY_ID[catalystId];
                        if (catalyst) {
                            successRate = Math.min(100, successRate + catalyst.successBonus);
                            catalystCost = catalyst.coinPrice;
                        }
                    }

                    // Spend coins
                    if (!spendCoins(recipe.requiredCoins + catalystCost)) {
                        return { success: false, error: 'Yetersiz coin' };
                    }

                    // Roll for success
                    const roll = Math.random() * 100;
                    const isSuccess = roll <= successRate;

                    // Save to history
                    supabase.from('user_fusion_history').insert({
                        user_id: user.id,
                        recipe_id: recipeId,
                        success: isSuccess,
                        result_cosmetic_id: isSuccess ? recipe.resultCosmeticId : null,
                        coins_spent: recipe.requiredCoins + catalystCost
                    }).then(() => { }); // Fire and forget

                    if (isSuccess) {
                        addToInventory({
                            id: crypto.randomUUID(),
                            userId: user.id,
                            cosmeticId: recipe.resultCosmeticId,
                            acquiredAt: new Date(),
                            acquiredVia: 'achievement',
                            isEquipped: false,
                            isTradeable: true
                        });
                        return { success: true, resultCosmeticId: recipe.resultCosmeticId };
                    } else {
                        return { success: false, error: 'Birleştirme başarısız oldu' };
                    }
                } catch (error: any) {
                    console.error('[CosmeticsStore] Fusion error:', error);
                    return { success: false, error: error.message || 'Birleştirme başarısız' };
                }
            },

            // ─── PHASE 3: SEASON/BATTLE PASS ───
            seasonProgress: null,

            fetchSeasonProgress: async () => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;

                    const { data } = await supabase
                        .from('user_season_progress')
                        .select('*')
                        .eq('user_id', user.id)
                        .single();

                    if (data) {
                        set({
                            seasonProgress: {
                                level: data.current_level || 1,
                                exp: data.current_exp || 0,
                                hasPremium: data.has_premium_pass || false
                            }
                        });
                    } else {
                        set({ seasonProgress: { level: 1, exp: 0, hasPremium: false } });
                    }
                } catch (error) {
                    console.error('[CosmeticsStore] Fetch season progress error:', error);
                    set({ seasonProgress: { level: 1, exp: 0, hasPremium: false } });
                }
            },

            claimSeasonReward: async (level: number, track: 'free' | 'premium') => {
                const { seasonProgress, addToInventory, addCoins } = get();
                if (!seasonProgress) return { success: false, error: 'Sezon ilerlemesi yüklenemedi' };

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    if (seasonProgress.level < level) {
                        return { success: false, error: 'Bu seviyeye henüz ulaşmadınız' };
                    }

                    if (track === 'premium' && !seasonProgress.hasPremium) {
                        return { success: false, error: 'Premium pass gerekli' };
                    }

                    // Get reward from season data
                    const { SEASON_1, getRewardAtLevel } = await import('../data/seasons/season1');
                    const reward = getRewardAtLevel(level, track, SEASON_1);
                    if (!reward) return { success: false, error: 'Ödül bulunamadı' };

                    // Apply reward
                    if (reward.type === 'coins' && reward.value) {
                        addCoins(reward.value);
                    } else if (reward.type === 'cosmetic' && reward.cosmeticId) {
                        addToInventory({
                            id: crypto.randomUUID(),
                            userId: user.id,
                            cosmeticId: reward.cosmeticId,
                            acquiredAt: new Date(),
                            acquiredVia: 'achievement',
                            isEquipped: false,
                            isTradeable: false
                        });
                    }

                    return { success: true };
                } catch (error: any) {
                    console.error('[CosmeticsStore] Claim reward error:', error);
                    return { success: false, error: error.message || 'Ödül alma başarısız' };
                }
            },

            addSeasonExp: (amount: number) => {
                const { seasonProgress } = get();
                if (!seasonProgress) return;

                const expPerLevel = 1000;
                let newExp = seasonProgress.exp + amount;
                let newLevel = seasonProgress.level;

                while (newExp >= expPerLevel && newLevel < 50) {
                    newExp -= expPerLevel;
                    newLevel++;
                }

                set({ seasonProgress: { ...seasonProgress, exp: newExp, level: newLevel } });
            },

            // ─── PHASE 3: TRADING ───
            tradeListings: [],

            fetchTradeListings: async () => {
                try {
                    const { data } = await supabase
                        .from('trade_listings')
                        .select('*')
                        .eq('status', 'active')
                        .order('created_at', { ascending: false });

                    if (data) {
                        const listings: TradeListing[] = data.map((l: any) => ({
                            id: l.id,
                            sellerId: l.seller_id,
                            inventoryItemId: l.inventory_item_id,
                            priceCoins: l.price_coins,
                            status: l.status,
                            createdAt: new Date(l.created_at),
                            expiresAt: l.expires_at ? new Date(l.expires_at) : undefined
                        }));
                        set({ tradeListings: listings });
                    }
                } catch (error) {
                    console.error('[CosmeticsStore] Fetch listings error:', error);
                }
            },

            createTradeListing: async (inventoryItemId: string, priceCoins: number) => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    const { data, error } = await supabase
                        .from('trade_listings')
                        .insert({
                            seller_id: user.id,
                            inventory_item_id: inventoryItemId,
                            price_coins: priceCoins,
                            status: 'active',
                            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 gün
                        })
                        .select()
                        .single();

                    if (error) return { success: false, error: error.message };
                    return { success: true, listingId: data?.id };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Liste oluşturma başarısız' };
                }
            },

            cancelTradeListing: async (listingId: string) => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    const { error } = await supabase
                        .from('trade_listings')
                        .update({ status: 'cancelled' })
                        .eq('id', listingId)
                        .eq('seller_id', user.id);

                    if (error) return { success: false, error: error.message };

                    // Update local state
                    set({ tradeListings: get().tradeListings.filter(l => l.id !== listingId) });
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'İptal başarısız' };
                }
            },

            buyFromListing: async (listingId: string) => {
                const { coins, spendCoins, addToInventory, tradeListings } = get();
                const listing = tradeListings.find(l => l.id === listingId);
                if (!listing) return { success: false, error: 'Liste bulunamadı' };

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    if (coins < listing.priceCoins) {
                        return { success: false, error: 'Yetersiz coin' };
                    }

                    // Update listing status
                    const { error } = await supabase
                        .from('trade_listings')
                        .update({ status: 'sold', buyer_id: user.id, sold_at: new Date().toISOString() })
                        .eq('id', listingId)
                        .eq('status', 'active');

                    if (error) return { success: false, error: error.message };

                    // Spend coins
                    spendCoins(listing.priceCoins);

                    // Add item to buyer's inventory
                    addToInventory({
                        id: crypto.randomUUID(),
                        userId: user.id,
                        cosmeticId: listing.inventoryItemId,
                        acquiredAt: new Date(),
                        acquiredVia: 'purchase',
                        isEquipped: false,
                        isTradeable: true
                    });

                    // Remove from local listings
                    set({ tradeListings: get().tradeListings.filter(l => l.id !== listingId) });
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Satın alma başarısız' };
                }
            },

            // ─── PHASE 3: SOCIAL ───
            likeCosmetic: async (cosmeticId: string) => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    const { error } = await supabase
                        .from('cosmetic_likes')
                        .insert({ user_id: user.id, cosmetic_id: cosmeticId });

                    if (error) return { success: false, error: error.message };
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Beğeni başarısız' };
                }
            },

            unlikeCosmetic: async (cosmeticId: string) => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    const { error } = await supabase
                        .from('cosmetic_likes')
                        .delete()
                        .eq('user_id', user.id)
                        .eq('cosmetic_id', cosmeticId);

                    if (error) return { success: false, error: error.message };
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Beğeni kaldırma başarısız' };
                }
            },

            rateCosmetic: async (cosmeticId: string, rating: number, reviewText?: string) => {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    if (rating < 1 || rating > 5) {
                        return { success: false, error: 'Puan 1-5 arasında olmalı' };
                    }

                    const { error } = await supabase
                        .from('cosmetic_reviews')
                        .upsert({
                            user_id: user.id,
                            cosmetic_id: cosmeticId,
                            rating: rating,
                            review_text: reviewText
                        }, { onConflict: 'user_id,cosmetic_id' });

                    if (error) return { success: false, error: error.message };
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Değerlendirme başarısız' };
                }
            },

            giftCosmetic: async (cosmeticId: string, recipientId: string, message?: string) => {
                const { coins, spendCoins, getCosmeticById, getDiscountedPrice } = get();
                const cosmetic = getCosmeticById(cosmeticId);
                if (!cosmetic) return { success: false, error: 'Kozmetik bulunamadı' };

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return { success: false, error: 'Giriş yapmalısınız' };

                    const price = getDiscountedPrice(cosmetic.coinPrice);
                    if (coins < price) {
                        return { success: false, error: 'Yetersiz coin' };
                    }

                    // Create gift record
                    const { error } = await supabase
                        .from('cosmetic_gifts')
                        .insert({
                            sender_id: user.id,
                            recipient_id: recipientId,
                            cosmetic_id: cosmeticId,
                            message: message,
                            coins_spent: price,
                            status: 'pending'
                        });

                    if (error) return { success: false, error: error.message };

                    spendCoins(price);
                    return { success: true };
                } catch (error: any) {
                    return { success: false, error: error.message || 'Hediye gönderme başarısız' };
                }
            }
        }),
        {
            name: 'rift-cosmetics-storage',
            partialize: (state) => ({
                inventory: state.inventory,
                equipped: state.equipped,
                userTier: state.userTier,
                coins: state.coins
            })
        }
    )
);

// ─── SELECTOR HOOKS ───
export const useEquippedFrame = () => useCosmeticsStore((state) => state.getEquippedFrame());
export const useEquippedBanner = () => useCosmeticsStore((state) => state.getEquippedBanner());
export const useEquippedCardEffect = () => useCosmeticsStore((state) => state.getEquippedCardEffect());
export const useEquippedNameEffect = () => useCosmeticsStore((state) => state.getEquippedNameEffect());
export const useUserTier = () => useCosmeticsStore((state) => state.userTier);
export const useCoins = () => useCosmeticsStore((state) => state.coins);
export const useInventory = () => useCosmeticsStore((state) => state.inventory);
