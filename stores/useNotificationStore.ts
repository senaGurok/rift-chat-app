// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'mention' | 'friend_request' | 'system' | 'reply';
  title: string;
  text: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    username: string;
    avatarUrl: string;
  };
}

interface NotificationState {
  // Toasts (Ephemeral)
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // App Notifications (Persistent)
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  subscribeToNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  toasts: [],
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  // --- Toast Logic ---
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { ...toast, id };
    
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    if (toast.duration !== 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, toast.duration || 4000);
    }
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  // --- Persistent Notification Logic ---
  fetchNotifications: async () => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        sender:profiles!sender_id(username, avatar_url)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (data && !error) {
      const formatted: AppNotification[] = data.map((n: any) => ({
        id: n.id,
        userId: n.user_id,
        type: n.type,
        title: n.title,
        text: n.content,
        link: n.link,
        isRead: n.is_read,
        createdAt: n.created_at,
        sender: n.sender ? {
          username: n.sender.username,
          avatarUrl: n.sender.avatar_url
        } : undefined
      }));

      set({ 
        notifications: formatted,
        unreadCount: formatted.filter(n => !n.isRead).length,
        isLoading: false 
      });
    } else {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id) => {
    // Optimistic
    set(state => {
      const updated = state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
      return { 
        notifications: updated,
        unreadCount: updated.filter(n => !n.isRead).length
      };
    });

    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  },

  markAllAsRead: async () => {
    // Optimistic
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0
    }));

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id);
    }
  },

  deleteNotification: async (id) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id)
    }));
    await supabase.from('notifications').delete().eq('id', id);
  },

  subscribeToNotifications: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    supabase.channel(`notifs:${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, 
        async (payload) => {
          const newNotifRaw = payload.new;
          
          // Fetch sender details if needed
          let sender;
          if (newNotifRaw.sender_id) {
             const { data } = await supabase.from('profiles').select('username, avatar_url').eq('id', newNotifRaw.sender_id).single();
             sender = data;
          }

          const newNotif: AppNotification = {
            id: newNotifRaw.id,
            userId: newNotifRaw.user_id,
            type: newNotifRaw.type,
            title: newNotifRaw.title,
            text: newNotifRaw.content,
            link: newNotifRaw.link,
            isRead: false,
            createdAt: newNotifRaw.created_at,
            sender: sender || undefined
          };

          set(state => ({
            notifications: [newNotif, ...state.notifications],
            unreadCount: state.unreadCount + 1
          }));

          // Also trigger a toast
          get().addToast({
            type: 'info',
            title: newNotif.title,
            message: newNotif.text,
            duration: 5000
          });
        }
      )
      .subscribe();
  }
}));