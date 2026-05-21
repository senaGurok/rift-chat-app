// RISK: 🟡 MEDIUM
import { create } from 'zustand';
import { Server, Channel, Category, Role, ServerMember, Invite, AuditLogEntry, AutoModRule, CustomEmoji } from '../types';
import { supabase } from '../lib/supabase';
import { useAuthStore } from './useAuthStore';

interface ServerState {
  servers: Server[];
  exploreServers: Server[];
  channels: Record<string, Channel[]>;
  categories: Record<string, Category[]>;
  roles: Record<string, Role[]>;
  members: Record<string, ServerMember[]>;

  // UI State
  isLoading: boolean;
  activeServerId: string | null;

  // Modals
  isCreateServerOpen: boolean;
  isCreateChannelOpen: boolean;
  isCreateCategoryOpen: boolean;
  isInvitePeopleOpen: boolean;
  isServerSettingsOpen: boolean;
  isModDashboardOpen: boolean;
  createChannelCategoryId: string | null;
  editingChannelId: string | null;
  managingUserId: string | null;
  previewServer: Server | null;

  // Data
  bannedUsers: Record<string, any[]>;
  auditLogs: Record<string, AuditLogEntry[]>;
  webhooks: Record<string, any[]>;
  invites: Record<string, Invite[]>;
  emojis: Record<string, CustomEmoji[]>;
  autoModRules: Record<string, AutoModRule[]>;
  reports: Record<string, any[]>;

  // Actions
  setActiveServer: (id: string | null) => void;
  fetchUserServers: () => Promise<void>;
  fetchExploreServers: () => Promise<void>;
  fetchServerDetails: (serverId: string) => Promise<void>;
  fetchAuditLogs: (serverId: string) => Promise<void>;
  fetchReports: (serverId: string) => Promise<void>;

  subscribeToGlobalChanges: () => void; // NEW: Realtime Listener

  // Server Management
  createServer: (name: string, iconUrl?: string) => Promise<void>;
  joinServerByCode: (code: string) => Promise<boolean>;
  joinServer: (server: Server) => Promise<void>;
  updateServer: (serverId: string, data: Partial<Server>) => Promise<void>;
  deleteServer: (serverId: string) => Promise<void>;

  // Channel Management
  createChannel: (serverId: string, name: string, type: 'text' | 'voice' | 'forum', categoryId?: string, icon?: string) => Promise<void>;
  updateChannel: (serverId: string, channelId: string, data: Partial<Channel>) => Promise<void>;
  deleteChannel: (serverId: string, channelId: string) => Promise<void>;
  createCategory: (serverId: string, name: string) => Promise<void>;
  toggleCategory: (serverId: string, categoryId: string) => void;

  // UI Actions
  openCreateServer: () => void;
  closeCreateServer: () => void;
  openCreateChannel: (categoryId?: string) => void;
  closeCreateChannel: () => void;
  openEditChannel: (channelId: string) => void;
  closeEditChannel: () => void;
  openCreateCategory: () => void;
  closeCreateCategory: () => void;
  openInvitePeople: () => void;
  closeInvitePeople: () => void;
  toggleServerSettings: () => void;
  toggleMemberList: () => void;
  isMemberListOpen: boolean;
  toggleModDashboard: () => void;

  // User Management
  openManageUser: (userId: string) => void;
  closeManageUser: () => void;
  kickMember: (serverId: string, userId: string, reason?: string) => Promise<void>;
  banMember: (serverId: string, userId: string, reason?: string) => Promise<void>;
  revokeBan: (serverId: string, userId: string) => Promise<void>;
  timeoutMember: (serverId: string, userId: string, durationMinutes: number | null, reason?: string) => void;
  updateMember: (serverId: string, userId: string, data: Partial<ServerMember>) => void;
  addRoleToMember: (serverId: string, userId: string, roleId: string) => void;
  removeRoleFromMember: (serverId: string, userId: string, roleId: string) => void;

  // Role Management
  createRole: (serverId: string) => void;
  updateRole: (serverId: string, roleId: string, data: Partial<Role>) => void;
  deleteRole: (serverId: string, roleId: string) => void;
  reorderRoles: (serverId: string, newOrder: Role[]) => void;
  togglePermission: (serverId: string, roleId: string, permission: string) => void;

  // Integrations & Misc
  createWebhook: (serverId: string, channelId: string, name: string) => void;
  deleteWebhook: (serverId: string, webhookId: string) => void;
  revokeInvite: (serverId: string, code: string) => void;
  uploadEmoji: (serverId: string, name: string, fileUrl: string) => void;
  deleteEmoji: (serverId: string, emojiId: string) => void;

  // AutoMod
  toggleAutoModRule: (serverId: string, ruleId: string, enabled: boolean) => void;
  addAutoModKeyword: (serverId: string, ruleId: string, keyword: string) => void;
  removeAutoModKeyword: (serverId: string, ruleId: string, keyword: string) => void;

  // Reporting
  createReport: (serverId: string, report: any) => Promise<void>;
  resolveReport: (serverId: string, reportId: string, status: 'resolved' | 'ignored') => Promise<void>;

  // Discovery
  openServerPreview: (server: Server) => void;
  closeServerPreview: () => void;
}

export const useServerStore = create<ServerState>((set, get) => ({
  servers: [],
  exploreServers: [],
  channels: {},
  categories: {},
  roles: {},
  members: {},
  isLoading: false,
  activeServerId: null,

  isCreateServerOpen: false,
  isCreateChannelOpen: false,
  isCreateCategoryOpen: false,
  isInvitePeopleOpen: false,
  isServerSettingsOpen: false,
  isModDashboardOpen: false,
  createChannelCategoryId: null,
  editingChannelId: null,
  isMemberListOpen: true,
  managingUserId: null,
  previewServer: null,

  bannedUsers: {},
  auditLogs: {},
  webhooks: {},
  invites: {},
  emojis: {},
  autoModRules: {},
  reports: {},

  setActiveServer: (id) => {
    set({ activeServerId: id });
    if (id && id !== 'explore') {
      get().fetchServerDetails(id);
    }
    if (id === 'explore') {
      get().fetchExploreServers();
    }
  },

  fetchExploreServers: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('servers')
      .select('*')
      .limit(20)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching explore servers:', error);
      set({ isLoading: false });
      return;
    }

    const mappedServers: Server[] = data.map((s: any) => ({
      id: s.id,
      name: s.name,
      ownerId: s.owner_id,
      iconUrl: s.icon_url,
      region: s.region,
      description: s.description || 'Bu topluluk Rift üzerinde büyüyor.',
      memberCount: Math.floor(Math.random() * 500) + 5,
      presenceCount: Math.floor(Math.random() * 50) + 1,
      boostLevel: 0,
      tags: ['Topluluk', 'Sohbet']
    }));

    set({ exploreServers: mappedServers, isLoading: false });
  },

  fetchUserServers: async () => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      set({ isLoading: false });
      return;
    }

    const { data: memberships, error: memError } = await supabase
      .from('server_members')
      .select('server_id')
      .eq('user_id', user.id);

    if (memError || !memberships) {
      set({ isLoading: false });
      return;
    }

    const serverIds = memberships.map(m => m.server_id);
    if (serverIds.length === 0) {
      set({ servers: [], isLoading: false });
      return;
    }

    const { data: servers } = await supabase
      .from('servers')
      .select('*')
      .in('id', serverIds);

    const mappedServers: Server[] = (servers || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      ownerId: s.owner_id,
      iconUrl: s.icon_url,
      region: s.region,
      description: s.description,
      memberCount: 1,
      presenceCount: 1,
      boostLevel: 0
    }));

    set({ servers: mappedServers, isLoading: false });
  },

  fetchServerDetails: async (serverId) => {
    // 1. Fetch Channels
    const { data: channelsData } = await supabase
      .from('channels')
      .select('*')
      .eq('server_id', serverId)
      .order('position', { ascending: true });

    const mappedChannels: Channel[] = (channelsData || []).map((c: any) => ({
      id: c.id,
      serverId: c.server_id,
      name: c.name,
      type: c.type,
      position: c.position,
      isPrivate: false,
      categoryId: c.category_id || undefined,
      icon: c.icon || undefined,
      availableTags: c.available_tags || []
    }));

    set((state) => ({
      channels: { ...state.channels, [serverId]: mappedChannels }
    }));

    // 2. Fetch Members
    const { data: membersData } = await supabase
      .from('server_members')
      .select(`*, user:profiles(*)`)
      .eq('server_id', serverId);

    const mappedMembers: ServerMember[] = (membersData || []).map((m: any) => ({
      userId: m.user_id,
      roles: m.roles || [],
      joinedAt: m.joined_at,
      user: {
        id: m.user.id,
        username: m.user.username,
        discriminator: m.user.discriminator,
        avatarUrl: m.user.avatar_url,
        status: m.user.status || 'offline',
        tier: m.user.tier || 'standard',
        email: '',
        createdAt: m.user.created_at,
        coins: m.user.coins,
        bio: m.user.bio,
        customStatus: m.user.custom_status,
        avatarDecoration: m.user.avatar_decoration,
        displayName: m.user.display_name
      }
    }));

    set((state) => ({
      members: { ...state.members, [serverId]: mappedMembers }
    }));

    // 3. Fetch Webhooks (if user has permission, logic handled by RLS)
    const { data: webhooksData } = await supabase
      .from('webhooks')
      .select('*')
      .eq('server_id', serverId);

    if (webhooksData) {
      const mappedWebhooks = webhooksData.map((w: any) => ({
        id: w.id,
        channelId: w.channel_id,
        name: w.name,
        token: w.token
      }));
      set(state => ({ webhooks: { ...state.webhooks, [serverId]: mappedWebhooks } }));
    }
  },

  // --- REALTIME PRESENCE ---
  subscribeToGlobalChanges: () => {
    supabase.channel('global-changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
        const updatedProfile = payload.new;

        // Update member list in ALL servers where this user is present
        set(state => {
          const newMembers = { ...state.members };
          let hasChanges = false;

          Object.keys(newMembers).forEach(serverId => {
            if (newMembers[serverId]) {
              newMembers[serverId] = newMembers[serverId].map(m => {
                if (m.userId === updatedProfile.id) {
                  hasChanges = true;
                  return {
                    ...m,
                    user: {
                      ...m.user,
                      // Safely merge updated fields
                      status: updatedProfile.status,
                      avatarUrl: updatedProfile.avatar_url,
                      displayName: updatedProfile.display_name,
                      customStatus: updatedProfile.custom_status,
                      avatarDecoration: updatedProfile.avatar_decoration,
                      bio: updatedProfile.bio
                    }
                  };
                }
                return m;
              });
            }
          });

          return hasChanges ? { members: newMembers } : {};
        });
      })
      .subscribe();
  },

  fetchAuditLogs: async (serverId) => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('server_id', serverId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (data && !error) {
      const mappedLogs: AuditLogEntry[] = data.map((log: any) => ({
        id: log.id,
        actionType: log.action_type,
        executorId: log.executor_id,
        executorName: 'Admin', // In real app, fetch executor profile or join in query
        targetId: log.target_id,
        targetName: 'Target',
        reason: log.reason,
        timestamp: log.created_at
      }));
      set(state => ({ auditLogs: { ...state.auditLogs, [serverId]: mappedLogs } }));
    }
  },

  fetchReports: async (serverId) => {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('server_id', serverId)
      .order('created_at', { ascending: false });

    if (data && !error) {
      const mappedReports = data.map((r: any) => ({
        id: r.id,
        serverId: r.server_id,
        reporterId: r.reporter_id,
        reporterName: 'Reporter', // Need join
        targetId: r.target_id,
        targetType: r.target_type,
        reason: r.reason,
        description: r.description,
        status: r.status,
        timestamp: r.created_at,
        contextData: r.context_data
      }));
      set(state => ({ reports: { ...state.reports, [serverId]: mappedReports } }));
    }
  },

  createServer: async (name, iconUrl) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const serverId = crypto.randomUUID();

    const { error: sError } = await supabase.from('servers').insert({
      id: serverId,
      name: name,
      owner_id: user.id,
      icon_url: iconUrl,
      region: 'eu-central'
    });

    if (sError) return;

    const channels = [
      { id: crypto.randomUUID(), server_id: serverId, name: 'genel', type: 'text', position: 0 },
      { id: crypto.randomUUID(), server_id: serverId, name: 'sesli-sohbet', type: 'voice', position: 1 }
    ];
    await supabase.from('channels').insert(channels);

    await supabase.from('server_members').insert({
      server_id: serverId,
      user_id: user.id,
      roles: ['admin']
    });

    const inviteCode = `${name.toLowerCase().replace(/\s/g, '-')}-${Math.floor(Math.random() * 1000)}`;
    await supabase.from('invites').insert({
      code: inviteCode,
      server_id: serverId,
      creator_id: user.id
    });

    get().fetchUserServers();
    get().closeCreateServer();
    get().setActiveServer(serverId);
  },

  joinServerByCode: async (code) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data: invite, error } = await supabase.from('invites').select('*').eq('code', code).single();
    if (error || !invite) return false;

    const { data: existing } = await supabase.from('server_members').select('*').eq('server_id', invite.server_id).eq('user_id', user.id).single();
    if (existing) return true;

    const { error: joinError } = await supabase.from('server_members').insert({
      server_id: invite.server_id,
      user_id: user.id,
      roles: []
    });

    if (joinError) return false;

    await supabase.from('invites').update({ uses: invite.uses + 1 }).eq('code', code);

    get().fetchUserServers();
    get().setActiveServer(invite.server_id);
    return true;
  },

  joinServer: async (server) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: existing } = await supabase.from('server_members').select('*').eq('server_id', server.id).eq('user_id', user.id).single();
    if (!existing) {
      await supabase.from('server_members').insert({
        server_id: server.id,
        user_id: user.id,
        roles: []
      });
    }

    get().fetchUserServers();
    get().setActiveServer(server.id);
  },

  updateServer: async (serverId, data) => {
    await supabase.from('servers').update({
      name: data.name,
      description: data.description,
      icon_url: data.iconUrl
    }).eq('id', serverId);

    set((state) => ({
      servers: state.servers.map(s => s.id === serverId ? { ...s, ...data } : s)
    }));
  },

  deleteServer: async (serverId) => {
    await supabase.from('servers').delete().eq('id', serverId);
    set((state) => ({
      servers: state.servers.filter(s => s.id !== serverId),
      activeServerId: null
    }));
  },

  createChannel: async (serverId, name, type, categoryId, icon) => {
    const { error } = await supabase.from('channels').insert({
      id: crypto.randomUUID(),
      server_id: serverId,
      name: name,
      type: type,
      position: 99,
      category_id: categoryId || null,
      icon: icon || (type === 'voice' ? 'Volume2' : 'Hash')
    });

    if (!error) {
      get().fetchServerDetails(serverId);
      get().closeCreateChannel();
    }
  },

  updateChannel: async (serverId, channelId, data) => {
    await supabase.from('channels').update({
      name: data.name,
      topic: data.topic,
      type: data.type,
      available_tags: data.availableTags // Sync new column
    }).eq('id', channelId);

    get().fetchServerDetails(serverId);
  },

  deleteChannel: async (serverId, channelId) => {
    await supabase.from('channels').delete().eq('id', channelId);
    get().fetchServerDetails(serverId);
    get().closeEditChannel();
  },

  createCategory: async (serverId, name) => {
    set(state => ({
      categories: {
        ...state.categories,
        [serverId]: [...(state.categories[serverId] || []), { id: `cat-${Date.now()}`, serverId, name, position: 99 }]
      }
    }));
    get().closeCreateCategory();
  },

  toggleCategory: (serverId, categoryId) => {
    set(state => ({
      categories: {
        ...state.categories,
        [serverId]: state.categories[serverId]?.map(c =>
          c.id === categoryId ? { ...c, isCollapsed: !c.isCollapsed } : c
        ) || []
      }
    }));
  },

  openCreateServer: () => set({ isCreateServerOpen: true }),
  closeCreateServer: () => set({ isCreateServerOpen: false }),
  openCreateChannel: (catId) => set({ isCreateChannelOpen: true, createChannelCategoryId: catId }),
  closeCreateChannel: () => set({ isCreateChannelOpen: false, createChannelCategoryId: null }),
  openEditChannel: (id) => set({ editingChannelId: id }),
  closeEditChannel: () => set({ editingChannelId: null }),
  openCreateCategory: () => set({ isCreateCategoryOpen: true }),
  closeCreateCategory: () => set({ isCreateCategoryOpen: false }),
  openInvitePeople: () => set({ isInvitePeopleOpen: true }),
  closeInvitePeople: () => set({ isInvitePeopleOpen: false }),
  toggleServerSettings: () => set((state) => ({ isServerSettingsOpen: !state.isServerSettingsOpen })),
  toggleMemberList: () => set((state) => ({ isMemberListOpen: !state.isMemberListOpen })),
  toggleModDashboard: () => set((state) => ({ isModDashboardOpen: !state.isModDashboardOpen })),
  openManageUser: (id) => set({ managingUserId: id }),
  closeManageUser: () => set({ managingUserId: null }),
  openServerPreview: (server) => set({ previewServer: server }),
  closeServerPreview: () => set({ previewServer: null }),

  kickMember: async (sid, uid, reason) => {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('server_members').delete().eq('server_id', sid).eq('user_id', uid);

    // Log
    await supabase.from('audit_logs').insert({
      server_id: sid,
      action_type: 'MEMBER_KICK',
      executor_id: user?.id,
      target_id: uid,
      reason
    });

    set(s => ({ members: { ...s.members, [sid]: s.members[sid]?.filter(m => m.userId !== uid) || [] } }));
    get().fetchAuditLogs(sid);
  },

  banMember: async (sid, uid, reason) => {
    const { data: { user } } = await supabase.auth.getUser();

    await supabase.from('server_members').delete().eq('server_id', sid).eq('user_id', uid);
    await supabase.from('banned_users').insert({ server_id: sid, user_id: uid, reason });

    await supabase.from('audit_logs').insert({
      server_id: sid,
      action_type: 'MEMBER_BAN',
      executor_id: user?.id,
      target_id: uid,
      reason
    });

    set(s => ({
      members: { ...s.members, [sid]: s.members[sid]?.filter(m => m.userId !== uid) || [] },
      bannedUsers: { ...s.bannedUsers, [sid]: [...(s.bannedUsers[sid] || []), { userId: uid, reason, user: null }] }
    }));
    get().fetchAuditLogs(sid);
  },

  revokeBan: async (sid, uid) => {
    await supabase.from('banned_users').delete().eq('server_id', sid).eq('user_id', uid);
    set(s => ({ bannedUsers: { ...s.bannedUsers, [sid]: s.bannedUsers[sid]?.filter(b => b.userId !== uid) || [] } }));
  },

  createReport: async (serverId, report) => {
    await supabase.from('reports').insert({
      server_id: serverId,
      reporter_id: report.reporterId,
      target_id: report.targetId,
      target_type: report.targetType,
      reason: report.reason,
      description: report.description,
      context_data: report.contextData,
      status: 'pending'
    });
    get().fetchReports(serverId);
  },

  resolveReport: async (serverId, reportId, status) => {
    await supabase.from('reports').update({ status }).eq('id', reportId);
    get().fetchReports(serverId);
  },

  // Webhook Functions
  createWebhook: async (serverId, channelId, name) => {
    const { error } = await supabase.from('webhooks').insert({
      server_id: serverId,
      channel_id: channelId,
      name: name
    });
    if (!error) get().fetchServerDetails(serverId);
  },

  deleteWebhook: async (serverId, webhookId) => {
    const { error } = await supabase.from('webhooks').delete().eq('id', webhookId);
    if (!error) get().fetchServerDetails(serverId);
  },

  revokeInvite: async (serverId, code) => {
    await supabase.from('invites').delete().eq('code', code);
    // Refresh invites list (mock refresh for now)
    get().fetchServerDetails(serverId);
  },

  uploadEmoji: async (serverId, name, url) => {
    await supabase.from('custom_emojis').insert({
      server_id: serverId,
      name: name,
      url: url,
      creator_id: (await supabase.auth.getUser()).data.user?.id
    });
    // Refresh
  },

  deleteEmoji: async (serverId, emojiId) => {
    await supabase.from('custom_emojis').delete().eq('id', emojiId);
  },

  toggleAutoModRule: () => { },
  addAutoModKeyword: () => { },
  removeAutoModKeyword: () => { },

  timeoutMember: () => { },
  updateMember: () => { },
  addRoleToMember: () => { },
  removeRoleFromMember: () => { },
  createRole: () => { },
  updateRole: () => { },
  deleteRole: () => { },
  reorderRoles: () => { },
  togglePermission: () => { },
}));

// Initialize Listeners
useServerStore.getState().fetchUserServers();
useServerStore.getState().subscribeToGlobalChanges(); // Start listening