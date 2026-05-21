// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserStatus, RiftTier } from '../types';
import { supabase } from '../lib/supabase';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  setStatus: (status: UserStatus) => void;
  initialize: () => Promise<void>;
}

// Helper: Profil oluşana kadar bekle ve çek (Retry Logic)
const getProfileWithRetry = async (userId: string, email: string, retries = 5): Promise<User | null> => {
  for (let i = 0; i < retries; i++) {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && profile) {
      return {
        id: profile.id,
        username: profile.username || email.split('@')[0],
        discriminator: profile.discriminator || '0000',
        displayName: profile.display_name,
        email: email,
        avatarUrl: profile.avatar_url,
        status: profile.status || UserStatus.ONLINE,
        tier: (profile.tier as RiftTier) || RiftTier.STANDARD,
        createdAt: profile.created_at,
        coins: profile.coins || 0,
        bio: profile.bio,
        themeColor: profile.theme_color,

        // Premium Fields
        avatarDecoration: profile.avatar_decoration,
        profileEffect: profile.profile_effect,
        bannerUrl: profile.banner_url,
        badges: profile.badges || [],

        customStatus: profile.custom_status
      };
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return null;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      initialize: async () => {
        set({ isLoading: true });
        try {
          const { data: { session } } = await supabase.auth.getSession();

          if (session?.user) {
            const profile = await getProfileWithRetry(session.user.id, session.user.email!);
            if (profile) {
              set({ user: profile, isAuthenticated: true });
            }
          }
        } catch (error) {
          console.error('Auth initialization failed:', error);
        } finally {
          set({ isLoading: false });
        }

        supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            const profile = await getProfileWithRetry(session.user.id, session.user.email!);
            if (profile) {
              set({ user: profile, isAuthenticated: true });
            }
          } else if (event === 'SIGNED_OUT') {
            set({ user: null, isAuthenticated: false });
          }
        });
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) throw error;

          if (data.user) {
            const profile = await getProfileWithRetry(data.user.id, data.user.email!);

            if (profile) {
              set({ user: profile, isAuthenticated: true, error: null });
            } else {
              throw new Error("Profil verisi alınamadı. Lütfen sayfayı yenileyip tekrar deneyin.");
            }
          }
        } catch (err: any) {
          console.error("Login failed:", err);
          let msg = 'Giriş başarısız.';
          if (err.message.includes('Invalid login') || err.message.includes('invalid_grant')) {
            msg = 'E-posta adresi veya şifre hatalı.';
          } else if (err.message.includes('Email not confirmed')) {
            msg = 'Lütfen önce e-posta adresinizi doğrulayın.';
          }
          set({ error: msg });
        } finally {
          set({ isLoading: false });
        }
      },

      signUp: async (email, password, username) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { username }
            }
          });

          if (error) throw error;

          if (data.user) {
            if (data.session) {
              const profile = await getProfileWithRetry(data.user.id, email);
              if (profile) {
                set({ user: profile, isAuthenticated: true, error: null });
              } else {
                set({ error: 'Hesap oluşturuldu ancak profil hazırlanıyor. Lütfen giriş yapın.' });
              }
            } else {
              set({ error: 'Kayıt başarılı! Giriş yapabilmek için lütfen e-posta kutunuzu kontrol edin.' });
            }
          }
        } catch (err: any) {
          console.error("Signup failed:", err);
          let msg = err.message || 'Kayıt başarısız.';
          if (msg.includes('already registered')) {
            msg = 'Bu e-posta adresi zaten kullanımda.';
          } else if (msg.includes('Password should be')) {
            msg = 'Şifre çok zayıf. En az 6 karakter kullanın.';
          }
          set({ error: msg });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, isAuthenticated: false });
        window.location.reload();
      },

      updateProfile: async (data) => {
        const currentUser = get().user;
        if (!currentUser) return;

        set({ user: { ...currentUser, ...data } });

        try {
          const { error } = await supabase
            .from('profiles')
            .update({
              display_name: data.displayName,
              avatar_url: data.avatarUrl,
              bio: data.bio,
              status: data.status,
              theme_color: data.themeColor,
              tier: data.tier,
              coins: data.coins,
              custom_status: data.customStatus,
              // Premium Mappings
              avatar_decoration: data.avatarDecoration,
              profile_effect: data.profileEffect,
              banner_url: data.bannerUrl,
              badges: data.badges
            })
            .eq('id', currentUser.id);

          if (error) throw error;
        } catch (err) {
          console.error("Profile update failed:", err);
        }
      },

      setStatus: (status) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, status } });
          supabase.from('profiles').update({ status }).eq('id', currentUser.id);
        }
      }
    }),
    {
      name: 'rift-auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);