// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { User, UserStatus, Channel, RiftTier } from '../types';
import { supabase } from '../lib/supabase';
import { useAuthStore } from './useAuthStore';
import { useNotificationStore } from './useNotificationStore';

export type FriendStatus = 'online' | 'offline' | 'idle' | 'dnd';
export type RelationType = 'friend' | 'pending_incoming' | 'pending_outgoing' | 'blocked';

export interface Friend extends User {
  relation: RelationType;
  friendshipId?: string;
}

export interface DMChannel extends Channel {
  recipientId: string;
  recipients?: string[];
  isGroup?: boolean;
  iconColor?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

interface FriendState {
  friends: Friend[];
  dmChannels: DMChannel[];
  activeDMChannelId: string | null;
  selectedFriendTab: 'online' | 'all' | 'pending' | 'blocked' | 'add';
  isLoading: boolean;

  // Actions
  fetchFriends: () => Promise<void>;
  fetchDMChannels: () => Promise<void>;
  refreshUnreadCounts: () => Promise<void>; // NEW
  subscribeToUpdates: () => void;
  subscribeToDMMessages: () => void; // NEW
  unsubscribeFromUpdates: () => void;

  setFriendTab: (tab: 'online' | 'all' | 'pending' | 'blocked' | 'add') => void;
  selectDM: (id: string | null) => void;
  startDM: (userId: string) => Promise<void>;
  createGroupDM: (userIds: string[]) => Promise<void>;

  addFriend: (username: string) => Promise<void>;
  acceptRequest: (friendshipId: string) => Promise<void>;
  rejectRequest: (friendshipId: string) => Promise<void>;
  cancelRequest: (friendshipId: string) => Promise<void>;
  removeFriend: (friendshipId: string) => Promise<void>;
  blockUser: (userId: string) => Promise<void>;
  unblockUser: (friendshipId: string) => Promise<void>;
}

export const useFriendStore = create<FriendState>((set, get) => ({
  friends: [],
  dmChannels: [],
  activeDMChannelId: null,
  selectedFriendTab: 'online',
  isLoading: false,

  setFriendTab: (tab) => set({ selectedFriendTab: tab }),
  selectDM: (id) => set({ activeDMChannelId: id }),

  fetchFriends: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Step 1: Get friendships only
    const { data: friendships, error: fError } = await supabase
      .from('friendships')
      .select('id, user_id_1, user_id_2, status')
      .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`);

    if (fError) {
      console.error('[FriendsStore] Error fetching friendships:', fError);
      return;
    }

    if (!friendships || friendships.length === 0) {
      console.log('[FriendsStore] No friendships found');
      set({ friends: [] });
      return;
    }

    console.log('[FriendsStore] Friendships:', friendships);

    // Step 2: Collect all other user IDs
    const otherUserIds = friendships.map(f =>
      f.user_id_1 === user.id ? f.user_id_2 : f.user_id_1
    ).filter(Boolean);

    console.log('[FriendsStore] Other user IDs to fetch:', otherUserIds);

    // Step 3: Fetch profiles separately
    const { data: profiles, error: pError } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, status, discriminator')
      .in('id', otherUserIds);

    if (pError) {
      console.error('[FriendsStore] Error fetching profiles:', pError);
    }

    console.log('[FriendsStore] Profiles fetched:', profiles);

    // Create a map for quick lookup
    const profileMap = new Map(
      (profiles || []).map(p => [p.id, p])
    );

    // Step 4: Map friendships to Friend objects
    const mappedFriends: Friend[] = friendships.map((f: any) => {
      const isSender = f.user_id_1 === user.id;
      const otherUserId = isSender ? f.user_id_2 : f.user_id_1;
      const otherProfile = profileMap.get(otherUserId);

      let relation: RelationType = 'friend';

      if (f.status === 'accepted') {
        relation = 'friend';
      } else if (f.status === 'pending') {
        relation = isSender ? 'pending_outgoing' : 'pending_incoming';
      } else if (f.status === 'blocked') {
        if (isSender) relation = 'blocked';
        else return null;
      }

      console.log('[FriendsStore] Mapping friend:', { otherUserId, profile: otherProfile, relation });

      return {
        id: otherUserId,
        friendshipId: f.id,
        username: otherProfile?.username || 'Bilinmeyen Kullanıcı',
        discriminator: otherProfile?.discriminator || '0000',
        displayName: otherProfile?.display_name || otherProfile?.username || 'Bilinmeyen',
        avatarUrl: otherProfile?.avatar_url,
        status: (otherProfile?.status as UserStatus) || UserStatus.OFFLINE,
        relation: relation,
        tier: RiftTier.STANDARD,
        email: '',
        createdAt: '',
        coins: 0
      };
    }).filter(Boolean) as Friend[];

    console.log('[FriendsStore] Final mapped friends:', mappedFriends);
    set({ friends: mappedFriends });
  },

  fetchDMChannels: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // 1. Get DMs I am a participant in
    const { data: myDMs, error } = await supabase
      .from('dm_participants')
      .select('dm_id')
      .eq('user_id', user.id);

    if (error) {
      console.error('[FriendsStore] Error fetching my DM participations:', error);
      return;
    }

    if (!myDMs || myDMs.length === 0) {
      set({ dmChannels: [] });
      return;
    }

    const dmIds = myDMs.map(d => d.dm_id);

    // 2. Fetch all participants for these DMs
    const { data: allParticipants, error: partError } = await supabase
      .from('dm_participants')
      .select('dm_id, user_id')
      .in('dm_id', dmIds);

    if (partError) {
      console.error('[FriendsStore] Error fetching DM participants:', partError);
      return;
    }

    // 3. Get unique other user IDs
    const otherUserIds = [...new Set(
      (allParticipants || [])
        .filter(p => p.user_id !== user.id)
        .map(p => p.user_id)
    )];

    // 4. Fetch profiles for other users
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, status')
      .in('id', otherUserIds);

    const profileMap = new Map(
      (profiles || []).map(p => [p.id, p])
    );

    // 5. Fetch DM channel info
    const { data: dmChannels } = await supabase
      .from('dm_channels')
      .select('id, created_at')
      .in('id', dmIds)
      .order('created_at', { ascending: false });

    // 6. Build channel list with unread counts
    const mappedChannels: DMChannel[] = await Promise.all((dmChannels || []).map(async (dm: any) => {
      const participants = (allParticipants || []).filter(p => p.dm_id === dm.id);
      const otherParticipant = participants.find(p => p.user_id !== user.id);
      const recipient = otherParticipant ? profileMap.get(otherParticipant.user_id) : null;

      // Get unread count for this DM channel
      let unreadCount = 0;
      try {
        const { data: countData } = await supabase.rpc('get_dm_unread_count', { p_dm_channel_id: dm.id });
        unreadCount = countData || 0;
      } catch (err) {
        console.warn('[FriendsStore] Failed to get unread count for DM:', dm.id);
      }

      // Get last message
      const { data: lastMsgData } = await supabase
        .from('direct_messages')
        .select('content, created_at')
        .eq('dm_channel_id', dm.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      return {
        id: dm.id,
        serverId: '@me',
        name: recipient?.display_name || recipient?.username || 'Bilinmeyen Kullanıcı',
        type: 'text' as const,
        position: 0,
        isPrivate: true,
        recipientId: otherParticipant?.user_id || 'unknown',
        unreadCount: unreadCount,
        lastMessage: lastMsgData?.content?.substring(0, 50) || 'Sohbeti görüntüle',
        lastMessageTime: lastMsgData?.created_at
          ? new Date(lastMsgData.created_at).toLocaleDateString()
          : new Date(dm.created_at).toLocaleDateString()
      };
    }));

    console.log('[FriendsStore] DM channels loaded with unread counts:', mappedChannels);
    set({ dmChannels: mappedChannels });
  },

  // Refresh unread counts without full reload
  refreshUnreadCounts: async () => {
    const currentChannels = get().dmChannels;
    if (currentChannels.length === 0) return;

    const updatedChannels = await Promise.all(currentChannels.map(async (dm) => {
      try {
        const { data: countData } = await supabase.rpc('get_dm_unread_count', { p_dm_channel_id: dm.id });
        return { ...dm, unreadCount: countData || 0 };
      } catch {
        return dm;
      }
    }));

    set({ dmChannels: updatedChannels });
  },

  subscribeToUpdates: () => {
    const setupChannel = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Friendships Listener - for current user only
      const friendsChannel = supabase.channel(`friend-updates-${user.id}`)
        .on('postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `user_id_1=eq.${user.id}`
          },
          () => {
            console.log('[FriendsStore] Realtime: friendships changed (as sender)');
            get().fetchFriends();
          }
        )
        .on('postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `user_id_2=eq.${user.id}`
          },
          () => {
            console.log('[FriendsStore] Realtime: friendships changed (as receiver)');
            get().fetchFriends();
          }
        )
        .subscribe();

      // 2. DM Channels Listener (via dm_participants)
      const dmChannel = supabase.channel(`dm-updates-${user.id}`)
        .on('postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'dm_participants',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            console.log('[FriendsStore] Realtime: new DM participant added');
            get().fetchDMChannels();
          }
        )
        .subscribe();
    };

    setupChannel();
  },

  // Subscribe to new DM messages for notifications
  subscribeToDMMessages: () => {
    const setupListener = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get all DM channel IDs user participates in
      const { data: participations } = await supabase
        .from('dm_participants')
        .select('dm_id')
        .eq('user_id', user.id);

      if (!participations || participations.length === 0) return;

      const dmIds = participations.map(p => p.dm_id);

      // Listen to all DM channels
      dmIds.forEach(dmId => {
        supabase.channel(`dm-msg-notify-${dmId}`)
          .on('postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'direct_messages',
              filter: `dm_channel_id=eq.${dmId}`
            },
            async (payload) => {
              const newMsg = payload.new as any;
              // Don't notify for own messages
              if (newMsg.sender_id === user.id) return;

              // Don't notify if we're currently viewing this DM
              const activeDMId = get().activeDMChannelId;
              if (activeDMId === dmId) {
                // Just refresh unread counts
                get().refreshUnreadCounts();
                return;
              }

              // Get sender info
              const { data: senderData } = await supabase
                .from('profiles')
                .select('username, display_name, avatar_url')
                .eq('id', newMsg.sender_id)
                .single();

              const senderName = senderData?.display_name || senderData?.username || 'Birileri';

              // Show toast notification
              useNotificationStore.getState().addToast({
                type: 'info',
                title: `📩 ${senderName}`,
                message: newMsg.content?.substring(0, 100) || 'Yeni mesaj',
                duration: 5000
              });

              // Refresh unread counts
              get().refreshUnreadCounts();

              console.log('[FriendsStore] New DM received, notification shown');
            }
          )
          .subscribe();
      });
    };

    setupListener();
  },

  unsubscribeFromUpdates: () => {
    supabase.removeAllChannels();
  },

  startDM: async (userId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Import necessary stores dynamically
    const { useServerStore } = await import('./useServerStore');
    const { useChatStore } = await import('./useChatStore');

    // Use RPC for atomic get-or-create operation
    const { data: dmChannelId, error } = await supabase
      .rpc('get_or_create_dm_channel', { target_user_id: userId });

    if (error || !dmChannelId) {
      console.error('[FriendsStore] Failed to get or create DM:', error);
      return;
    }

    // Refresh Sidebar list
    await get().fetchDMChannels();

    // Navigate and Initialize
    set({ activeDMChannelId: dmChannelId });

    // Switch to @me view and initialize DM channel
    useServerStore.getState().setActiveServer('@me');
    useChatStore.getState().initializeChannel(dmChannelId, 'dm');

    console.log('[FriendsStore] Started DM with user:', userId, 'channel:', dmChannelId);
  },

  createGroupDM: async (userIds) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: newDM } = await supabase.from('dm_channels').insert({}).select().single();
    if (!newDM) return;

    const participants = [user.id, ...userIds].map(uid => ({
      dm_id: newDM.id,
      user_id: uid
    }));

    await supabase.from('dm_participants').insert(participants);
    await get().fetchDMChannels();
    set({ activeDMChannelId: newDM.id });
  },

  addFriend: async (username) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: targetUser, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    if (userError || !targetUser) throw new Error('Kullanıcı bulunamadı.');
    if (targetUser.id === user.id) throw new Error('Kendini ekleyemezsin.');

    const { error } = await supabase.from('friendships').insert({
      user_id_1: user.id,
      user_id_2: targetUser.id,
      status: 'pending'
    });

    if (error) {
      if (error.code === '23505') throw new Error('Zaten arkadaşsınız veya istek gönderilmiş.');
      else throw error;
    } else {
      get().fetchFriends();
    }
  },

  acceptRequest: async (friendshipId) => {
    await supabase.from('friendships').update({ status: 'accepted' }).eq('id', friendshipId);
    get().fetchFriends();
  },

  rejectRequest: async (friendshipId) => {
    await supabase.from('friendships').delete().eq('id', friendshipId);
    get().fetchFriends();
  },

  cancelRequest: async (friendshipId) => {
    await supabase.from('friendships').delete().eq('id', friendshipId);
    get().fetchFriends();
  },

  removeFriend: async (friendshipId) => {
    await supabase.from('friendships').delete().eq('id', friendshipId);
    get().fetchFriends();
  },

  blockUser: async (userId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: existing } = await supabase
      .from('friendships')
      .select('id')
      .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${userId}),and(user_id_1.eq.${userId},user_id_2.eq.${user.id})`)
      .single();

    if (existing) {
      await supabase
        .from('friendships')
        .update({ status: 'blocked', user_id_1: user.id, user_id_2: userId })
        .eq('id', existing.id);
    } else {
      await supabase.from('friendships').insert({
        user_id_1: user.id,
        user_id_2: userId,
        status: 'blocked'
      });
    }
    get().fetchFriends();
  },

  unblockUser: async (friendshipId) => {
    await supabase.from('friendships').delete().eq('id', friendshipId);
    get().fetchFriends();
  }
}));

// Initialize Listeners
const store = useFriendStore.getState();
store.fetchFriends();
store.fetchDMChannels();
store.subscribeToUpdates();
store.subscribeToDMMessages(); // Enable DM message notifications