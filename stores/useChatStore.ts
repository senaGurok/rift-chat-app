// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { User, Poll, Sticker, UserStatus } from '../types';
import { supabase } from '../lib/supabase';
import { useAuthStore } from './useAuthStore';
import { useAchievementStore } from './useAchievementStore'; // Added

export interface Attachment {
  id: string;
  url: string;
  type: 'image' | 'video' | 'file';
  name: string;
  size: string;
}

export interface Thread {
  id: string;
  channelId: string;
  parentMessageId: string;
  name: string;
  createdBy: string;
  createdAt: string;
  messageCount: number;
  lastMessageAt: string;
  isPinned: boolean;
  tags?: string[];
  contentPreview?: string;
}

export interface Message {
  id: string;
  channelId: string;
  threadId?: string;
  user: User;
  content: string;
  timestamp: string;
  type: 'default' | 'system' | 'thread_start';
  isEdited: boolean;
  replyToId?: string;
  replyToMessage?: Message;
  attachments?: Attachment[];
  reactions: { emoji: string; count: number; reactedByMe: boolean; isSuper?: boolean }[];
  poll?: Poll;
  sticker?: Sticker;
  isPinned?: boolean;
  isBookmarked?: boolean;
  hasThread?: boolean;
}

interface ChatState {
  messages: Record<string, Message[]>;
  pinnedMessages: Record<string, Message[]>;
  threads: Record<string, Thread[]>;
  threadMessages: Record<string, Message[]>;
  isLoading: boolean;
  isFetchingHistory: boolean;
  editingId: string | null;
  replyingTo: Message | null;
  lastReadTimestamps: Record<string, string>;

  // Actions
  activeChannelType: 'server' | 'dm'; // New state
  typingUsers: Record<string, { id: string; username: string }[]>; // channelId -> users typing

  // Actions
  initializeChannel: (channelId: string, type?: 'server' | 'dm') => void; // Updated signature
  setChannelType: (type: 'server' | 'dm') => void; // New action
  loadMessages: (channelId: string) => Promise<void>;
  loadThreadMessages: (threadId: string) => Promise<void>;
  loadMoreMessages: (channelId: string) => Promise<void>;
  fetchPinnedMessages: (channelId: string) => Promise<void>;
  fetchThreads: (channelId: string) => Promise<void>;

  sendMessage: (channelId: string, user: User, content: string, attachments?: Attachment[], poll?: Poll, sticker?: Sticker, threadId?: string, channelType?: 'server' | 'dm') => Promise<void>;
  editMessage: (channelId: string, messageId: string, newContent: string, threadId?: string) => void;
  deleteMessage: (channelId: string, messageId: string, threadId?: string) => void;
  setEditingId: (id: string | null) => void;
  setReplyingTo: (message: Message | null) => void;

  addReaction: (channelId: string, messageId: string, emoji: string, isSuper: boolean, threadId?: string) => void;
  togglePin: (channelId: string, messageId: string, threadId?: string) => void;
  toggleBookmark: (channelId: string, messageId: string, threadId?: string) => void;
  votePoll: (channelId: string, messageId: string, optionId: string, userId: string) => void;

  createThread: (channelId: string, messageId: string, name: string, creatorId: string) => string;
  createForumPost: (channelId: string, title: string, content: string, tags: string[], user: User) => Promise<void>;

  handleSlashCommand: (command: string, args: string[], channelId: string, user: User) => void;
  subscribeToChannel: (channelId: string) => void;
  unsubscribeFromChannel: (channelId: string) => void;
  markChannelAsRead: (channelId: string) => void;

  // Typing indicator actions
  setTyping: (channelId: string, isTyping: boolean) => void;
  subscribeToTyping: (channelId: string) => void;
  unsubscribeFromTyping: (channelId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: {},
  pinnedMessages: {},
  threads: {},
  threadMessages: {},
  isLoading: false,
  isFetchingHistory: false,
  editingId: null,
  replyingTo: null,
  lastReadTimestamps: {},
  activeChannelType: 'server', // Default
  typingUsers: {}, // channelId -> users typing

  setChannelType: (type) => set({ activeChannelType: type }),

  initializeChannel: (channelId, type = 'server') => {
    set({ activeChannelType: type });
    get().loadMessages(channelId);
    if (type === 'server') {
      get().fetchThreads(channelId);
    }
    get().subscribeToChannel(channelId);

    // For DM: Subscribe to typing and mark as read
    if (type === 'dm') {
      get().subscribeToTyping(channelId);
      get().markChannelAsRead(channelId);
    }
  },

  loadMessages: async (channelId) => {
    set({ isLoading: true });
    const isDM = get().activeChannelType === 'dm';

    // Choose table based on type
    const query = isDM
      ? supabase
        .from('direct_messages')
        .select(`*, user:sender_id(*)`) // In DM table, user is sender_id
        .eq('dm_channel_id', channelId)
      : supabase
        .from('messages')
        .select(`*, user:profiles(*)`)
        .eq('channel_id', channelId)
        .is('thread_id', null);

    const { data, error } = await query
      .order('created_at', { ascending: true })
      .limit(50);

    if (error) {
      console.error('Error loading messages:', error);
      set({ isLoading: false });
      return;
    }

    const formattedMessages: Message[] = data.map((msg: any) => ({
      id: msg.id,
      channelId: isDM ? msg.dm_channel_id : msg.channel_id,
      content: msg.content,
      timestamp: msg.created_at,
      type: msg.type || 'default',
      isEdited: msg.is_edited,
      isPinned: msg.is_pinned,
      attachments: msg.attachments || [],
      reactions: [],
      user: (isDM ? msg.user : msg.user) ? { // Handles both profile join structures
        id: msg.user.id,
        username: msg.user.username,
        discriminator: msg.user.discriminator || '0000',
        displayName: msg.user.display_name,
        avatarUrl: msg.user.avatar_url,
        status: UserStatus.ONLINE,
        tier: msg.user.tier || 'standard',
        email: '',
        createdAt: msg.user.created_at,
        coins: msg.user.coins || 0
      } : { id: 'unknown', username: 'Unknown', discriminator: '0000', status: UserStatus.OFFLINE, tier: 'standard', email: '', createdAt: '', coins: 0 } as User
    }));

    set((state) => ({
      messages: { ...state.messages, [channelId]: formattedMessages },
      isLoading: false
    }));
  },

  fetchThreads: async (channelId) => {
    const { data, error } = await supabase
      .from('threads')
      .select('*')
      .eq('channel_id', channelId)
      .order('last_message_at', { ascending: false });

    if (error || !data) return;

    const formattedThreads: Thread[] = data.map((t: any) => ({
      id: t.id,
      channelId: t.channel_id,
      parentMessageId: t.parent_message_id,
      name: t.name,
      createdBy: t.created_by,
      createdAt: t.created_at,
      messageCount: t.message_count || 0,
      lastMessageAt: t.last_message_at,
      isPinned: t.is_pinned,
      tags: t.tags || [],
      contentPreview: t.content_preview
    }));

    set(state => ({
      threads: { ...state.threads, [channelId]: formattedThreads }
    }));
  },

  fetchPinnedMessages: async (channelId) => {
    const { data, error } = await supabase
      .from('messages')
      .select(`*, user:profiles(*)`)
      .eq('channel_id', channelId)
      .eq('is_pinned', true)
      .order('created_at', { ascending: false });

    if (error || !data) return;

    const formattedMessages: Message[] = data.map((msg: any) => ({
      id: msg.id,
      channelId: msg.channel_id,
      content: msg.content,
      timestamp: msg.created_at,
      type: msg.type || 'default',
      isEdited: msg.is_edited,
      isPinned: true,
      attachments: msg.attachments || [],
      reactions: [],
      user: msg.user ? {
        id: msg.user.id,
        username: msg.user.username,
        discriminator: msg.user.discriminator || '0000',
        displayName: msg.user.display_name,
        avatarUrl: msg.user.avatar_url,
        status: UserStatus.ONLINE,
        tier: msg.user.tier || 'standard',
        email: '',
        createdAt: msg.user.created_at,
        coins: msg.user.coins || 0
      } : { id: 'unknown', username: 'Unknown', discriminator: '0000', status: UserStatus.OFFLINE, tier: 'standard', email: '', createdAt: '', coins: 0 } as User
    }));

    set(state => ({
      pinnedMessages: { ...state.pinnedMessages, [channelId]: formattedMessages }
    }));
  },

  loadThreadMessages: async (threadId) => {
    const { data, error } = await supabase
      .from('messages')
      .select(`*, user:profiles(*)`)
      .eq('thread_id', threadId)
      .order('created_at', { ascending: true });

    if (error || !data) return;

    const formattedMessages: Message[] = data.map((msg: any) => ({
      id: msg.id,
      channelId: msg.channel_id,
      threadId: msg.thread_id,
      content: msg.content,
      timestamp: msg.created_at,
      type: msg.type || 'default',
      isEdited: msg.is_edited,
      attachments: msg.attachments || [],
      reactions: [],
      user: msg.user ? {
        id: msg.user.id,
        username: msg.user.username,
        discriminator: msg.user.discriminator || '0000',
        displayName: msg.user.display_name,
        avatarUrl: msg.user.avatar_url,
        status: UserStatus.ONLINE,
        tier: msg.user.tier || 'standard',
        email: '',
        createdAt: msg.user.created_at,
        coins: msg.user.coins || 0
      } : { id: 'unknown', username: 'Unknown', discriminator: '0000', status: UserStatus.OFFLINE, tier: 'standard', email: '', createdAt: '', coins: 0 } as User
    }));

    set((state) => ({
      threadMessages: { ...state.threadMessages, [threadId]: formattedMessages }
    }));
  },

  loadMoreMessages: async (channelId) => {
    set({ isFetchingHistory: false });
  },

  sendMessage: async (channelId, user, content, attachments, poll, sticker, threadId, channelType) => {
    const optimisticId = `temp-${Date.now()}`;
    const newMessage: Message = {
      id: optimisticId,
      channelId,
      threadId,
      user,
      content,
      timestamp: new Date().toISOString(),
      type: 'default',
      isEdited: false,
      attachments: attachments || [],
      reactions: [],
      poll,
      sticker,
      replyToMessage: get().replyingTo || undefined
    };

    if (threadId) {
      set(state => ({
        threadMessages: {
          ...state.threadMessages,
          [threadId]: [...(state.threadMessages[threadId] || []), newMessage]
        },
        replyingTo: null
      }));

      await supabase.from('threads').update({
        last_message_at: new Date().toISOString(),
        message_count: (get().threadMessages[threadId]?.length || 0) + 1
      }).eq('id', threadId);

    } else {
      set(state => ({
        messages: {
          ...state.messages,
          [channelId]: [...(state.messages[channelId] || []), newMessage]
        },
        replyingTo: null
      }));
    }

    // Branching logic for DB Write
    // Use fallback to store state if channelType is not provided
    const isDM = channelType === 'dm' || get().activeChannelType === 'dm';

    if (isDM) {
      const { error } = await supabase.from('direct_messages').insert({
        dm_channel_id: channelId,
        sender_id: user.id,
        content: content,
        attachment_url: attachments?.[0]?.url || null,
        // DM table schema check: does it support poll/sticker? Probably not yet, or basic content.
      });
      if (error) {
        console.error('Error sending DM:', error);
      } else {
        // Trigger typing OFF
        get().setTyping(channelId, false);
      }

    } else {
      // Server Message
      const { error } = await supabase.from('messages').insert({
        channel_id: channelId,
        thread_id: threadId,
        user_id: user.id,
        content: content,
        attachments: attachments || [],
        type: 'default',
        poll_data: poll,
        sticker_data: sticker
      });

      if (error) {
        console.error('Error sending message:', error);
      } else {
        useAchievementStore.getState().incrementStat('message_count', 1);
      }
    }
  },

  editMessage: (channelId, messageId, newContent, threadId) => {
    set(state => {
      const targetList = threadId ? state.threadMessages[threadId] : state.messages[channelId];
      const updatedList = targetList?.map(m => m.id === messageId ? { ...m, content: newContent, isEdited: true } : m) || [];
      return threadId
        ? { threadMessages: { ...state.threadMessages, [threadId]: updatedList }, editingId: null }
        : { messages: { ...state.messages, [channelId]: updatedList }, editingId: null };
    });

    supabase.from('messages').update({ content: newContent, is_edited: true }).eq('id', messageId);
  },

  deleteMessage: (channelId, messageId, threadId) => {
    set(state => {
      const targetList = threadId ? state.threadMessages[threadId] : state.messages[channelId];
      const updatedList = targetList?.filter(m => m.id !== messageId) || [];
      return threadId
        ? { threadMessages: { ...state.threadMessages, [threadId]: updatedList } }
        : { messages: { ...state.messages, [channelId]: updatedList } };
    });

    supabase.from('messages').delete().eq('id', messageId);
  },

  setEditingId: (id) => set({ editingId: id }),
  setReplyingTo: (message) => set({ replyingTo: message }),

  addReaction: (channelId, messageId, emoji, isSuper, threadId) => {
    set(state => {
      const targetList = threadId ? state.threadMessages[threadId] : state.messages[channelId];
      if (!targetList) return {};

      const updatedList = targetList.map(msg => {
        if (msg.id !== messageId) return msg;
        const existingReaction = msg.reactions.find(r => r.emoji === emoji);
        let newReactions = [...msg.reactions];

        if (existingReaction) {
          if (existingReaction.reactedByMe) {
            if (existingReaction.count === 1) {
              newReactions = newReactions.filter(r => r.emoji !== emoji);
            } else {
              newReactions = newReactions.map(r => r.emoji === emoji ? { ...r, count: r.count - 1, reactedByMe: false } : r);
            }
          } else {
            newReactions = newReactions.map(r => r.emoji === emoji ? { ...r, count: r.count + 1, reactedByMe: true } : r);
          }
        } else {
          newReactions.push({ emoji, count: 1, reactedByMe: true, isSuper });
        }
        return { ...msg, reactions: newReactions };
      });

      return threadId
        ? { threadMessages: { ...state.threadMessages, [threadId]: updatedList } }
        : { messages: { ...state.messages, [channelId]: updatedList } };
    });
  },

  togglePin: async (channelId, messageId, threadId) => {
    const state = get();
    const targetList = threadId ? state.threadMessages[threadId] : state.messages[channelId];
    const message = targetList?.find(m => m.id === messageId);
    if (!message) return;

    const newPinnedState = !message.isPinned;

    // Optimistic
    set(state => {
      const list = threadId ? state.threadMessages[threadId] : state.messages[channelId];
      const updatedList = list?.map(m => m.id === messageId ? { ...m, isPinned: newPinnedState } : m) || [];
      return threadId
        ? { threadMessages: { ...state.threadMessages, [threadId]: updatedList } }
        : { messages: { ...state.messages, [channelId]: updatedList } };
    });

    // DB Update
    await supabase.from('messages').update({ is_pinned: newPinnedState }).eq('id', messageId);

    // Refresh Pins List
    get().fetchPinnedMessages(channelId);
  },

  toggleBookmark: (channelId, messageId, threadId) => {
    set(state => {
      const targetList = threadId ? state.threadMessages[threadId] : state.messages[channelId];
      const updatedList = targetList?.map(m => m.id === messageId ? { ...m, isBookmarked: !m.isBookmarked } : m) || [];
      return threadId
        ? { threadMessages: { ...state.threadMessages, [threadId]: updatedList } }
        : { messages: { ...state.messages, [channelId]: updatedList } };
    });
  },

  votePoll: (channelId, messageId, optionId, userId) => {
    set(state => {
      const msgs = state.messages[channelId] || [];
      const updated = msgs.map(m => {
        if (m.id !== messageId || !m.poll) return m;
        const newOptions = m.poll.options.map(opt => {
          if (opt.id === optionId) {
            const hasVoted = opt.voters.includes(userId);
            return {
              ...opt,
              votes: hasVoted ? opt.votes - 1 : opt.votes + 1,
              voters: hasVoted ? opt.voters.filter(v => v !== userId) : [...opt.voters, userId]
            };
          }
          if (!m.poll?.allowMultiple && opt.voters.includes(userId)) {
            return { ...opt, votes: opt.votes - 1, voters: opt.voters.filter(v => v !== userId) };
          }
          return opt;
        });
        return { ...m, poll: { ...m.poll, options: newOptions } };
      });
      return { messages: { ...state.messages, [channelId]: updated } };
    });
  },

  createThread: (channelId, messageId, name, creatorId) => {
    const threadId = crypto.randomUUID();
    const newThread: Thread = {
      id: threadId,
      channelId,
      parentMessageId: messageId,
      name,
      createdBy: creatorId,
      createdAt: new Date().toISOString(),
      messageCount: 0,
      lastMessageAt: new Date().toISOString(),
      isPinned: false
    };

    // Optimistic
    set(state => ({
      threads: { ...state.threads, [channelId]: [...(state.threads[channelId] || []), newThread] },
      messages: { ...state.messages, [channelId]: state.messages[channelId]?.map(m => m.id === messageId ? { ...m, hasThread: true } : m) || [] }
    }));

    // DB Write
    supabase.from('threads').insert({
      id: threadId,
      channel_id: channelId,
      parent_message_id: messageId,
      name: name,
      created_by: creatorId,
      created_at: new Date().toISOString(),
      last_message_at: new Date().toISOString(),
      message_count: 0
    }).then(({ error }) => {
      if (error) console.error("Thread creation failed:", error);
    });

    return threadId;
  },

  createForumPost: async (channelId, title, content, tags, user) => {
    const threadId = crypto.randomUUID();
    const contentPreview = content.substring(0, 200) + (content.length > 200 ? '...' : '');

    // 1. Create Thread (Forum Post)
    const { error: tError } = await supabase.from('threads').insert({
      id: threadId,
      channel_id: channelId,
      name: title,
      created_by: user.id,
      created_at: new Date().toISOString(),
      last_message_at: new Date().toISOString(),
      message_count: 1,
      tags: tags,
      content_preview: contentPreview
    });

    if (tError) {
      console.error("Failed to create forum thread:", tError);
      return;
    }

    // 2. Create Initial Message inside thread
    const { error: mError } = await supabase.from('messages').insert({
      channel_id: channelId, // Optional: keeps reference clean
      thread_id: threadId,
      user_id: user.id,
      content: content,
      type: 'default',
    });

    if (!mError) {
      // Refresh
      get().fetchThreads(channelId);
      // Increment Stats
      useAchievementStore.getState().incrementStat('message_count', 1);
    }
  },

  handleSlashCommand: (command, args, channelId, user) => {
    if (command === '/clear') {
      set(state => ({ messages: { ...state.messages, [channelId]: [] } }));
    }
  },

  subscribeToChannel: (channelId) => {
    const isDM = get().activeChannelType === 'dm';
    const tableName = isDM ? 'direct_messages' : 'messages';
    const filter = isDM ? `dm_channel_id=eq.${channelId}` : `channel_id=eq.${channelId}`;

    supabase.channel(`chat:${channelId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: tableName, filter: filter },
        async (payload) => {
          const newMessage = payload.new;
          const state = get();

          if (!isDM && newMessage.thread_id) {
            // If we have loaded this thread, update it
            if (state.threadMessages[newMessage.thread_id]) {
              const { data: userData } = await supabase.from('profiles').select('*').eq('id', newMessage.user_id).single();
              const formattedMsg = formatMessage(newMessage, userData);
              set(s => ({
                threadMessages: {
                  ...s.threadMessages,
                  [newMessage.thread_id]: [...s.threadMessages[newMessage.thread_id], formattedMsg]
                }
              }));
            }
            return;
          }

          if (state.messages[channelId]?.find(m => m.id === newMessage.id)) return;

          // For DM, user_id is sender_id
          const senderId = isDM ? newMessage.sender_id : newMessage.user_id;

          const { data: userData } = await supabase.from('profiles').select('*').eq('id', senderId).single();
          const formattedMsg = formatMessage(newMessage, userData, isDM);

          set(state => ({
            messages: { ...state.messages, [channelId]: [...(state.messages[channelId] || []), formattedMsg] }
          }));
        }
      )
      .subscribe();
  },

  unsubscribeFromChannel: (channelId) => {
    supabase.channel(`chat:${channelId}`).unsubscribe();
  },

  markChannelAsRead: (channelId) => {
    const isDM = get().activeChannelType === 'dm';

    set(state => ({
      lastReadTimestamps: { ...state.lastReadTimestamps, [channelId]: new Date().toISOString() }
    }));

    // For DM, also update server-side read status
    if (isDM) {
      supabase.rpc('mark_dm_as_read', { p_dm_channel_id: channelId });
    }
  },

  // ========== TYPING INDICATOR ==========
  setTyping: (channelId, isTyping) => {
    // Only for DM for now (or improve to support servers)
    // We will check activeChannelType but also we need to be careful
    // If we call this, we assume it's valid.

    supabase.rpc('set_typing_status', {
      p_dm_channel_id: channelId,
      p_is_typing: isTyping
    });
  },

  subscribeToTyping: (channelId) => {
    supabase.channel(`typing:${channelId}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'dm_typing_status', filter: `dm_channel_id=eq.${channelId}` },
        async (payload) => {
          const typingData = payload.new as any;
          if (!typingData) return;

          // Get user info for typing indicator
          if (typingData.is_typing) {
            const { data: userData } = await supabase
              .from('profiles')
              .select('id, username')
              .eq('id', typingData.user_id)
              .single();

            if (userData) {
              set(state => {
                const currentTyping = state.typingUsers[channelId] || [];
                // Avoid duplicates
                if (currentTyping.some(u => u.id === userData.id)) return state;
                return {
                  typingUsers: {
                    ...state.typingUsers,
                    [channelId]: [...currentTyping, { id: userData.id, username: userData.username }]
                  }
                };
              });
            }
          } else {
            // User stopped typing
            set(state => ({
              typingUsers: {
                ...state.typingUsers,
                [channelId]: (state.typingUsers[channelId] || []).filter(u => u.id !== typingData.user_id)
              }
            }));
          }
        }
      )
      .subscribe();
  },

  unsubscribeFromTyping: (channelId) => {
    supabase.channel(`typing:${channelId}`).unsubscribe();
  }
}));

// Helper
const formatMessage = (msg: any, userData: any, isDM: boolean = false): Message => ({
  id: msg.id,
  channelId: isDM ? msg.dm_channel_id : msg.channel_id,
  threadId: msg.thread_id,
  content: msg.content,
  timestamp: msg.created_at,
  type: msg.type || 'default',
  isEdited: msg.is_edited,
  isPinned: msg.is_pinned,
  attachments: msg.attachments || [],
  reactions: [],
  user: userData ? {
    id: userData.id,
    username: userData.username,
    discriminator: userData.discriminator,
    avatarUrl: userData.avatar_url,
    status: UserStatus.ONLINE,
    tier: userData.tier,
    email: '',
    createdAt: userData.created_at,
    coins: userData.coins
  } : { id: 'unknown', username: 'Unknown', discriminator: '0000', status: UserStatus.OFFLINE, tier: 'standard', email: '', createdAt: '', coins: 0 } as User
});