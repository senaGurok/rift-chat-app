import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { X, Trash2, Plus, MoreVertical, Search, ShieldAlert, Gavel, UserX, Ban, FileClock, Check, Lock, Unlock, ChevronDown, ChevronUp, Bot, AlertTriangle, Settings2, Globe, Copy, Webhook as WebhookIcon, Shield, Ticket, Smile, GripVertical, Upload } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { Permission, AutoModRule, Channel, Role } from '../../types';
import Button from '../ui/Button';

const ROLE_COLORS = ['#99aab5', '#1abc9c', '#2ecc71', '#3498db', '#9b59b6', '#e91e63', '#f1c40f', '#e67e22', '#e74c3c', '#95a5a6', '#607d8b', '#11806a', '#1f8b4c', '#206694', '#71368a', '#ad1457', '#c27c0e', '#a84300', '#992d22', '#979c9f', '#546e7a'];

const ServerSettingsModal: React.FC = () => {
  // 1. Hooks (Her zaman en üstte olmalı)
  const { 
    isServerSettingsOpen, 
    toggleServerSettings, 
    activeServerId, 
    servers, 
    roles,
    members,
    bannedUsers,
    auditLogs,
    channels,
    webhooks,
    invites,
    emojis,
    autoModRules,
    updateServer,
    createRole,
    updateRole,
    reorderRoles,
    deleteRole,
    togglePermission,
    kickMember,
    banMember,
    revokeBan,
    addRoleToMember,
    removeRoleFromMember,
    createWebhook,
    deleteWebhook,
    revokeInvite,
    uploadEmoji,
    deleteEmoji,
    addAutoModKeyword,
    removeAutoModKeyword,
    toggleAutoModRule
  } = useServerStore();

  const { addToast } = useNotificationStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState('ALL');
  
  // Role DnD State
  const [localRoles, setLocalRoles] = useState<Role[]>([]);
  
  // Webhook State
  const [newWebhookName, setNewWebhookName] = useState('');
  const [newWebhookChannel, setNewWebhookChannel] = useState('');

  // Emoji State
  const [newEmojiName, setNewEmojiName] = useState('');

  // AutoMod State
  const [keywordInput, setKeywordInput] = useState('');

  // 2. Derived Data (Güvenli Erişim)
  const server = activeServerId ? servers.find(s => s.id === activeServerId) : null;
  const serverRoles = activeServerId ? (roles[activeServerId] || []) : [];
  
  // 3. Effects
  // Sync local roles for DnD when store updates
  useEffect(() => {
    if (serverRoles.length > 0) {
      setLocalRoles([...serverRoles]);
    }
  }, [serverRoles]);

  // Ensure we have a selected role if viewing roles tab
  const selectedRole = serverRoles.find(r => r.id === selectedRoleId) || serverRoles[0];
  
  const serverMembers = activeServerId ? (members[activeServerId] || []) : [];
  const serverBans = activeServerId ? (bannedUsers[activeServerId] || []) : [];
  const serverLogs = activeServerId ? (auditLogs[activeServerId] || []) : [];
  const serverChannels = activeServerId ? (channels[activeServerId] || []) : [];
  const serverWebhooks = activeServerId ? (webhooks[activeServerId] || []) : [];
  const serverInvites = activeServerId ? (invites[activeServerId] || []) : [];
  const serverEmojis = activeServerId ? (emojis[activeServerId] || []) : [];
  const serverRules = activeServerId ? (autoModRules[activeServerId] || []) : [];

  const tabs = [
    { id: 'overview', label: 'Genel Görünüm' },
    { id: 'roles', label: 'Roller & İzinler' },
    { id: 'emojis', label: 'Emojiler' },
    { id: 'members', label: 'Üyeler' },
    { id: 'invites', label: 'Davetler' },
    { id: 'integrations', label: 'Entegrasyonlar' },
    { id: 'automod', label: 'AutoMod' },
    { id: 'bans', label: 'Yasaklamalar' },
    { id: 'audit', label: 'Denetim Kaydı' },
  ];

  const filteredMembers = serverMembers.filter(m => 
    m.user.username.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.user.displayName?.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const filteredLogs = auditFilter === 'ALL' 
    ? serverLogs 
    : serverLogs.filter(l => l.actionType === auditFilter);

  const permissionList: { id: Permission; label: string; description: string }[] = [
    { id: 'ADMINISTRATOR', label: 'Yönetici', description: 'Bu role sahip üyeler tüm izinlere sahip olur ve tüm kanalları görebilir.' },
    { id: 'MANAGE_SERVER', label: 'Sunucuyu Yönet', description: 'Sunucu adını değiştirebilir ve bölgeyi güncelleyebilir.' },
    { id: 'MANAGE_ROLES', label: 'Rolleri Yönet', description: 'Kendinden düşük rolleri oluşturabilir, düzenleyebilir ve silebilir.' },
    { id: 'MANAGE_CHANNELS', label: 'Kanalları Yönet', description: 'Kanal oluşturabilir, düzenleyebilir ve silebilir.' },
    { id: 'KICK_MEMBERS', label: 'Üyeleri At', description: 'Üyeleri sunucudan atabilir.' },
    { id: 'BAN_MEMBERS', label: 'Üyeleri Yasakla', description: 'Üyeleri sunucudan kalıcı olarak yasaklayabilir.' },
    { id: 'SEND_MESSAGES', label: 'Mesaj Gönder', description: 'Metin kanallarına mesaj gönderebilir.' },
    { id: 'CONNECT', label: 'Bağlan', description: 'Ses kanallarına katılabilir.' },
  ];

  // Helper Functions (Only run if activeServerId exists)
  const handleCreateWebhook = () => {
    if (newWebhookName && newWebhookChannel && activeServerId) {
      createWebhook(activeServerId, newWebhookChannel, newWebhookName);
      setNewWebhookName('');
      setNewWebhookChannel('');
      addToast({ type: 'success', title: 'Webhook Oluşturuldu', message: 'Entegrasyon kullanıma hazır.' });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast({ type: 'info', title: 'Kopyalandı', message: 'URL panoya kopyalandı.' });
  };

  const handleRoleReorder = (newOrder: Role[]) => {
    setLocalRoles(newOrder);
    if (activeServerId) {
      reorderRoles(activeServerId, newOrder);
    }
  };

  const handleEmojiUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeServerId) {
      const url = URL.createObjectURL(file);
      const name = newEmojiName || file.name.split('.')[0];
      uploadEmoji(activeServerId, name, url);
      setNewEmojiName('');
      addToast({ type: 'success', title: 'Emoji Yüklendi', message: `:${name}: kullanıma hazır.` });
    }
  };

  const handleAddKeyword = (ruleId: string) => {
    if (keywordInput.trim() && activeServerId) {
      addAutoModKeyword(activeServerId, ruleId, keywordInput.trim());
      setKeywordInput('');
    }
  };

  return (
    <AnimatePresence>
      {isServerSettingsOpen && server && activeServerId && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-[200] flex bg-surface-elevated overflow-hidden"
        >
          {/* Sidebar */}
          <div className="w-1/4 min-w-[240px] bg-surface flex flex-col items-end py-12 px-4 border-r border-white/5">
            <div className="w-full max-w-[200px] space-y-1">
              <h2 className="px-3 pb-4 text-xs font-bold text-foreground-muted uppercase tracking-widest truncate">
                {server.name}
              </h2>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); if (tab.id === 'roles' && !selectedRoleId && serverRoles.length > 0) setSelectedRoleId(serverRoles[0].id); }}
                  className={`
                    w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                    ${activeTab === tab.id ? 'bg-surface-elevated text-foreground' : 'text-foreground-secondary hover:bg-white/5 hover:text-foreground-secondary'}
                  `}
                >
                  {tab.label}
                </button>
              ))}
              
              <div className="h-[1px] bg-white/5 my-2 mx-2" />
              
              <button className="w-full flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 hover:text-danger-muted transition-colors duration-fast">
                Sunucuyu Sil
                <Trash2 size={14} className="ml-auto" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 bg-surface-elevated relative flex flex-col min-w-0">
            {/* Close Button */}
            <div className="absolute top-0 right-0 p-8 z-50 flex flex-col items-center gap-1 group cursor-pointer" onClick={toggleServerSettings}>
              <div className="w-9 h-9 rounded-full border-2 border-foreground-muted flex items-center justify-center text-foreground-muted group-hover:border-white group-hover:text-foreground transition-colors duration-fast">
                <X size={20} />
              </div>
              <span className="text-[10px] font-bold text-foreground-muted group-hover:text-foreground uppercase tracking-wider">ESC</span>
            </div>

            <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
              <div className="max-w-3xl">
                
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                    <h2 className="text-2xl font-bold text-foreground mb-6">Sunucu Genel Görünümü</h2>
                    
                    <div className="flex gap-8">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-24 h-24 rounded-full bg-surface-hover relative group overflow-hidden border-2 border-dashed border-foreground-faint hover:border-white transition-colors duration-fast cursor-pointer">
                          {server.iconUrl ? (
                            <img src={server.iconUrl} className="w-full h-full object-cover" alt="Icon" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-foreground-muted">Yükle</div>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold text-foreground transition-opacity">
                            DEĞİŞTİR
                          </div>
                        </div>
                        <span className="text-xs text-foreground-muted">Min 512x512</span>
                      </div>
                      
                      <div className="flex-1 space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-foreground-secondary uppercase">Sunucu Adı</label>
                          <input 
                            type="text" 
                            value={server.name}
                            onChange={(e) => updateServer(server.id, { name: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-black/20 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                          />
                        </div>
                        
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-foreground-secondary uppercase">Bölge</label>
                           <div className="px-4 py-2.5 rounded-lg bg-surface border border-black/20 text-foreground-secondary cursor-not-allowed">
                             {server.region} (Değiştirilemez)
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Roles Tab (Reorder + Edit) */}
                {activeTab === 'roles' && (
                  <div className="flex h-[600px] gap-8 animate-in fade-in slide-in-from-bottom-4">
                    {/* Role List (Drag & Drop) */}
                    <div className="w-64 flex flex-col bg-surface rounded-lg border border-white/5 overflow-hidden shrink-0">
                      <div className="p-3 bg-surface border-b border-white/5 flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground-muted uppercase">Roller</span>
                        <button onClick={() => createRole(activeServerId)} className="text-foreground-secondary hover:text-foreground">
                          <Plus size={16} />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar relative">
                        <Reorder.Group 
                          axis="y" 
                          values={localRoles} 
                          onReorder={handleRoleReorder} 
                          className="space-y-1"
                        >
                          {localRoles.map((role) => (
                            <Reorder.Item key={role.id} value={role}>
                              <div 
                                onClick={() => setSelectedRoleId(role.id)}
                                className={`
                                  flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors duration-fast group select-none
                                  ${selectedRoleId === role.id ? 'bg-surface-elevated text-foreground' : 'hover:bg-white/5 text-foreground-secondary'}
                                `}
                              >
                                <div className="cursor-grab active:cursor-grabbing text-foreground-faint hover:text-foreground">
                                  <GripVertical size={12} />
                                </div>
                                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: role.color }} />
                                <span className="text-sm font-medium truncate flex-1">{role.name}</span>
                              </div>
                            </Reorder.Item>
                          ))}
                        </Reorder.Group>
                      </div>
                    </div>

                    {/* Role Editor */}
                    {selectedRole ? (
                      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
                        <div>
                          <h3 className="text-xs font-bold text-foreground-secondary uppercase mb-2">Rol Adı</h3>
                          <input 
                            type="text" 
                            value={selectedRole.name}
                            onChange={(e) => updateRole(activeServerId, selectedRole.id, { name: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-black/20 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                          />
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-foreground-secondary uppercase mb-2">Rol Rengi</h3>
                          <div className="flex flex-wrap gap-2">
                            <button 
                              onClick={() => updateRole(activeServerId, selectedRole.id, { color: '#99aab5' })}
                              className={`w-8 h-8 rounded-lg bg-[#99aab5] border-2 flex items-center justify-center ${selectedRole.color === '#99aab5' ? 'border-white' : 'border-transparent'}`}
                            >
                              <X size={14} className="text-black/50" />
                            </button>
                            {ROLE_COLORS.slice(1).map(color => (
                              <button
                                key={color}
                                onClick={() => updateRole(activeServerId, selectedRole.id, { color })}
                                className={`w-8 h-8 rounded-lg border-2 transition-transform ${selectedRole.color === color ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="h-[1px] bg-white/5 w-full" />

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-foreground font-medium">Üyeleri ayrı göster</h4>
                              <p className="text-xs text-foreground-muted">Çevrimiçi üyeler listesinde bu role sahip üyeleri gruplandır.</p>
                            </div>
                            <Switch 
                              checked={selectedRole.hoist} 
                              onChange={(v) => updateRole(activeServerId, selectedRole.id, { hoist: v })} 
                            />
                          </div>
                        </div>

                        <div className="h-[1px] bg-white/5 w-full" />

                        <div>
                          <h3 className="text-xs font-bold text-foreground-secondary uppercase mb-4">İzinler</h3>
                          <div className="space-y-6">
                            {permissionList.map(perm => (
                              <div key={perm.id} className="flex items-start justify-between">
                                <div className="pr-4">
                                  <h4 className="text-foreground font-medium">{perm.label}</h4>
                                  <p className="text-xs text-foreground-muted">{perm.description}</p>
                                </div>
                                <Switch 
                                  checked={selectedRole.permissions.includes(perm.id)}
                                  onChange={() => togglePermission(activeServerId, selectedRole.id, perm.id)}
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-6 border-t border-white/5">
                          <Button 
                            variant="danger" 
                            className="w-full" 
                            onClick={() => {
                              if (window.confirm('Bu rolü silmek istediğine emin misin?')) {
                                deleteRole(activeServerId, selectedRole.id);
                                setSelectedRoleId(null);
                              }
                            }}
                          >
                            Rolü Sil
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-foreground-faint">
                        <p>Düzenlemek için bir rol seçin.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Emojis Tab */}
                {activeTab === 'emojis' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold text-foreground mb-1">Sunucu Emojileri</h2>
                        <p className="text-foreground-muted text-sm">Sunucuna özel 50 adede kadar emoji yükle.</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-foreground">{serverEmojis.length} / 50</div>
                        <p className="text-xs text-foreground-faint">Slot Kullanıldı</p>
                      </div>
                    </div>

                    <div className="bg-surface/50 p-4 rounded-xl border border-white/5 flex gap-4 items-end">
                       <div className="flex-1">
                          <label className="text-xs font-bold text-foreground-secondary uppercase mb-1 block">Emoji Adı (Opsiyonel)</label>
                          <input 
                            type="text" 
                            placeholder="super_emoji" 
                            value={newEmojiName}
                            onChange={(e) => setNewEmojiName(e.target.value)}
                            className="w-full bg-surface-elevated border border-white/10 rounded-lg p-2 text-foreground outline-none focus:border-primary"
                          />
                       </div>
                       <div className="relative">
                          <input type="file" id="emoji-upload" className="hidden" accept="image/*" onChange={handleEmojiUpload} />
                          <label htmlFor="emoji-upload" className="inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-fast duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:pointer-events-none select-none bg-primary text-foreground shadow-[0_0_20px_-5px_hsla(235,86%,65%,0.4)] hover:bg-primary/90 hover:shadow-[0_0_25px_-5px_hsla(235,86%,65%,0.6)] border border-transparent h-11 px-5 text-sm rounded-xl cursor-pointer">
                             <Upload size={16} /> Emoji Yükle
                          </label>
                       </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                      {serverEmojis.map(emoji => (
                        <div key={emoji.id} className="bg-surface p-3 rounded-xl border border-white/5 relative group hover:border-white/20 transition-all">
                           <div className="aspect-square flex items-center justify-center bg-black/20 rounded-lg mb-2">
                              <img src={emoji.url} alt={emoji.name} className="w-12 h-12 object-contain" />
                           </div>
                           <div className="text-center">
                              <div className="text-xs font-bold text-foreground truncate">:{emoji.name}:</div>
                           </div>
                           <button 
                             onClick={() => deleteEmoji(activeServerId, emoji.id)}
                             className="absolute top-2 right-2 bg-danger text-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                           >
                             <Trash2 size={12} />
                           </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Members Tab */}
                {activeTab === 'members' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-2xl font-bold text-foreground">Üyeler ({serverMembers.length})</h2>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          placeholder="Ara..."
                          className="bg-surface border border-white/10 rounded px-3 py-1.5 pl-8 text-sm text-foreground focus:border-white/30 outline-none"
                        />
                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-foreground-muted" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {filteredMembers.map(member => (
                        <div key={member.userId} className="flex items-center justify-between p-3 bg-surface rounded-xl border border-white/5 hover:border-white/10 transition-colors duration-fast group">
                          <div className="flex items-center gap-3">
                            <img src={member.user.avatarUrl} className="w-10 h-10 rounded-full bg-surface-hover" alt="" />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-foreground text-sm">{member.user.displayName || member.user.username}</span>
                                {member.user.id === server.ownerId && <Shield size={14} className="text-yellow-500 fill-yellow-500" />}
                              </div>
                              <span className="text-xs text-foreground-muted">{member.user.username}#{member.user.discriminator}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             {/* Roles Badges */}
                             {member.roles.slice(0, 2).map(rId => {
                               const r = serverRoles.find(role => role.id === rId);
                               return r ? (
                                 <span key={r.id} className="text-[10px] px-2 py-0.5 rounded bg-black/20 text-foreground border border-white/10 flex items-center gap-1">
                                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                                   {r.name}
                                 </span>
                               ) : null;
                             })}
                             <button className="p-2 text-foreground-muted hover:text-foreground">
                               <MoreVertical size={16} />
                             </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Invites Tab */}
                {activeTab === 'invites' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    <h2 className="text-2xl font-bold text-foreground mb-4">Davetler</h2>
                    <div className="space-y-2">
                      {serverInvites.length === 0 ? (
                        <div className="text-center py-12 text-foreground-faint bg-surface/20 rounded-xl border border-dashed border-white/5">
                          <Ticket size={32} className="mx-auto mb-2 opacity-50" />
                          <p>Henüz aktif davet bağlantısı yok.</p>
                        </div>
                      ) : (
                        serverInvites.map((invite) => (
                          <div key={invite.code} className="flex items-center justify-between p-4 bg-surface rounded-xl border border-white/5">
                             <div className="flex flex-col">
                                <span className="font-bold text-foreground font-mono select-all">rift.gg/{invite.code}</span>
                                <span className="text-xs text-foreground-muted mt-1">Oluşturan: {invite.creatorName}</span>
                             </div>
                             <div className="flex items-center gap-6">
                                <div className="text-right">
                                   <div className="text-sm font-bold text-foreground">{invite.uses}</div>
                                   <div className="text-xs text-foreground-faint">Kullanım</div>
                                </div>
                                <div className="text-right">
                                   <div className="text-sm font-bold text-foreground">{invite.expiresAt ? new Date(invite.expiresAt).toLocaleDateString() : '∞'}</div>
                                   <div className="text-xs text-foreground-faint">Bitiş</div>
                                </div>
                                <button 
                                  onClick={() => revokeInvite(activeServerId, invite.code)}
                                  className="p-2 text-foreground-muted hover:text-danger hover:bg-white/5 rounded-lg transition-colors duration-fast"
                                  title="İptal Et"
                                >
                                  <X size={20} />
                                </button>
                             </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Integrations Tab */}
                {activeTab === 'integrations' && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground mb-2">Webhooks & Entegrasyonlar</h2>
                      <p className="text-foreground-muted">GitHub, Jira veya kendi botlarınızdan bu sunucuya mesaj gönderin.</p>
                    </div>

                    {/* Create New */}
                    <div className="bg-surface/50 p-4 rounded-xl border border-white/5 space-y-4">
                      <h3 className="text-sm font-bold text-foreground uppercase">Yeni Webhook Oluştur</h3>
                      <div className="flex gap-4">
                        <input 
                          type="text" 
                          placeholder="Örn: Github Botu" 
                          value={newWebhookName}
                          onChange={(e) => setNewWebhookName(e.target.value)}
                          className="flex-1 px-4 py-2 rounded-lg bg-surface-elevated border border-white/10 text-foreground outline-none focus:border-primary"
                        />
                        <select 
                          value={newWebhookChannel}
                          onChange={(e) => setNewWebhookChannel(e.target.value)}
                          className="flex-1 px-4 py-2 rounded-lg bg-surface-elevated border border-white/10 text-foreground outline-none focus:border-primary"
                        >
                          <option value="">Kanal Seç...</option>
                          {serverChannels.filter(c => c.type === 'text').map(c => (
                            <option key={c.id} value={c.id}>#{c.name}</option>
                          ))}
                        </select>
                        <Button onClick={handleCreateWebhook} disabled={!newWebhookName || !newWebhookChannel}>Oluştur</Button>
                      </div>
                    </div>

                    {/* List */}
                    <div className="space-y-2">
                      {serverWebhooks.length === 0 ? (
                        <div className="text-center py-12 text-foreground-faint bg-surface/20 rounded-xl border border-dashed border-white/5">
                          <WebhookIcon size={32} className="mx-auto mb-2 opacity-50" />
                          <p>Henüz hiç webhook yok.</p>
                        </div>
                      ) : (
                        serverWebhooks.map(hook => {
                          const channelName = serverChannels.find(c => c.id === hook.channelId)?.name || 'Bilinmeyen';
                          return (
                            <div key={hook.id} className="flex items-center justify-between p-4 bg-surface rounded-xl border border-white/5">
                               <div className="flex items-center gap-4">
                                  <div className="p-2 bg-surface-hover rounded-lg">
                                    <WebhookIcon size={20} className="text-primary" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-foreground">{hook.name}</h4>
                                    <div className="text-xs text-foreground-muted">#{channelName}</div>
                                  </div>
                               </div>
                               
                               <div className="flex gap-2">
                                  <button 
                                    onClick={() => copyToClipboard(hook.token)} 
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-xs font-bold text-foreground hover:bg-white/10 transition-colors duration-fast"
                                  >
                                    <Copy size={14} /> URL Kopyala
                                  </button>
                                  <button 
                                    onClick={() => deleteWebhook(activeServerId, hook.id)} 
                                    className="p-2 text-foreground-muted hover:text-danger hover:bg-white/5 rounded-lg"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                               </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* AutoMod Tab */}
                {activeTab === 'automod' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                          <Bot className="text-primary" /> AutoMod
                        </h2>
                        <p className="text-foreground-muted text-sm">Sunucunu güvende tutmak için otomatik kurallar oluştur.</p>
                      </div>
                    </div>
                    
                    <div className="grid gap-4">
                      {serverRules.map(rule => (
                        <div key={rule.id} className="bg-surface border border-white/5 p-4 rounded-xl">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h4 className="font-bold text-foreground text-sm">{rule.name}</h4>
                              <div className="flex gap-2 mt-1">
                                <span className="text-[10px] bg-surface-hover px-2 py-0.5 rounded text-foreground-secondary">{rule.triggerType}</span>
                                {rule.actions.map(action => (
                                  <span key={action} className="text-[10px] bg-danger/10 text-danger px-2 py-0.5 rounded border border-danger/20">{action}</span>
                                ))}
                              </div>
                            </div>
                            <Switch 
                              checked={rule.enabled} 
                              onChange={(v) => toggleAutoModRule(activeServerId, rule.id, v)} 
                            />
                          </div>

                          {rule.triggerType === 'KEYWORD' && (
                            <div className="mt-4 pt-4 border-t border-white/5">
                               <div className="text-xs font-bold text-foreground-muted uppercase mb-2">Yasaklı Kelimeler</div>
                               <div className="flex flex-wrap gap-2 mb-3">
                                 {(rule.keywords || []).map(kw => (
                                   <div key={kw} className="bg-black/20 text-foreground px-2 py-1 rounded text-sm flex items-center gap-2">
                                     {kw}
                                     <button 
                                       onClick={() => removeAutoModKeyword(activeServerId, rule.id, kw)}
                                       className="text-foreground-muted hover:text-danger"
                                     >
                                       <X size={12} />
                                     </button>
                                   </div>
                                 ))}
                               </div>
                               <div className="flex gap-2">
                                 <input 
                                   type="text" 
                                   value={keywordInput}
                                   onChange={(e) => setKeywordInput(e.target.value)}
                                   onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword(rule.id)}
                                   placeholder="Kelime ekle..."
                                   className="bg-black/20 border border-white/10 rounded px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary flex-1"
                                 />
                                 <Button size="sm" onClick={() => handleAddKeyword(rule.id)} disabled={!keywordInput.trim()}>Ekle</Button>
                               </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bans Tab */}
                {activeTab === 'bans' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                     <h2 className="text-2xl font-bold text-foreground mb-6">Yasaklamalar ({serverBans.length})</h2>
                     {serverBans.length === 0 ? (
                       <div className="text-center py-12 text-foreground-faint bg-surface/20 rounded-xl border border-dashed border-white/5">
                          <Shield size={32} className="mx-auto mb-2 opacity-50" />
                          <p>Kimse yasaklanmamış. Herkes mutlu!</p>
                       </div>
                     ) : (
                       <div className="space-y-2">
                         {serverBans.map(ban => (
                           <div key={ban.userId} className="flex items-center justify-between p-3 bg-surface rounded-xl border border-white/5">
                              <div className="flex items-center gap-3">
                                 <img src={ban.user.avatarUrl} className="w-10 h-10 rounded-full bg-surface-hover grayscale" alt="" />
                                 <div>
                                    <div className="font-bold text-foreground text-sm">{ban.user.username}</div>
                                    <div className="text-xs text-danger">Sebep: {ban.reason}</div>
                                 </div>
                              </div>
                              <Button 
                                size="sm" 
                                variant="secondary"
                                onClick={() => {
                                  revokeBan(activeServerId, ban.userId);
                                  addToast({ type: 'success', title: 'Yasak Kaldırıldı', message: `${ban.user.username} artık sunucuya katılabilir.` });
                                }}
                              >
                                Yasağı Kaldır
                              </Button>
                           </div>
                         ))}
                       </div>
                     )}
                  </div>
                )}

                {/* Audit Log Tab */}
                {activeTab === 'audit' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-bold text-foreground">Denetim Kaydı</h2>
                      <select 
                        value={auditFilter}
                        onChange={(e) => setAuditFilter(e.target.value)}
                        className="bg-surface border border-white/10 rounded px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary"
                      >
                        <option value="ALL">Tüm İşlemler</option>
                        <option value="MEMBER_BAN">Yasaklamalar</option>
                        <option value="MEMBER_KICK">Atılanlar</option>
                        <option value="CHANNEL_CREATE">Kanal Oluşturma</option>
                        <option value="CHANNEL_DELETE">Kanal Silme</option>
                        <option value="AUTOMOD_ACTION">AutoMod</option>
                      </select>
                    </div>

                    <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                      {filteredLogs.length === 0 ? (
                        <div className="text-center py-8 text-foreground-faint text-sm">Kayıt bulunamadı.</div>
                      ) : (
                        filteredLogs.map(log => (
                          <div key={log.id} className="flex gap-4 p-3 bg-surface/50 rounded-lg border border-white/5 text-sm">
                             <div className="mt-1">
                               {log.actionType.includes('BAN') ? <Gavel size={16} className="text-danger" /> : 
                                log.actionType.includes('CHANNEL') ? <Settings2 size={16} className="text-blue-400" /> :
                                log.actionType.includes('AUTOMOD') ? <Bot size={16} className="text-yellow-400" /> :
                                <FileClock size={16} className="text-foreground-muted" />}
                             </div>
                             <div className="flex-1">
                               <div className="text-foreground">
                                 <span className="font-bold text-foreground-secondary">{log.executorName}</span>
                                 <span className="mx-1 text-foreground-faint">➜</span>
                                 <span className="font-bold text-primary">{log.actionType.replace(/_/g, ' ')}</span>
                                 {log.targetName && <span className="ml-1 text-foreground opacity-80">: {log.targetName}</span>}
                               </div>
                               {log.reason && <div className="text-xs text-foreground-muted mt-0.5">Sebep: {log.reason}</div>}
                             </div>
                             <div className="text-xs text-foreground-faint whitespace-nowrap">
                               {new Date(log.timestamp).toLocaleDateString()}
                             </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Switch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button 
    onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full relative transition-colors duration-fast ${checked ? 'bg-success' : 'bg-foreground-faint'}`}
  >
    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${checked ? 'left-5' : 'left-1'}`} />
  </button>
);

export default ServerSettingsModal;