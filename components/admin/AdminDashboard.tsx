// RISK: 🟡 MEDIUM
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Shield, User, Database, Crown, Wallet, Gift, ShoppingBag, Trophy, Plus, Save, Zap, AlertTriangle, Check, Mic, Radio, Settings2 } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useInventoryStore, InventoryItem, ItemType } from '../../stores/useInventoryStore';
import { useAchievementStore } from '../../stores/useAchievementStore';
import { supabase } from '../../lib/supabase';
import { User as UserType, RiftTier, BadgeType } from '../../types';
import Badge from '../ui/Badge';
import Avatar from '../ui/Avatar';

const AdminDashboard: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { addToast } = useNotificationStore();
  const { createItem, items, fetchShopItems } = useInventoryStore();
  const { createAchievement, achievements, fetchAchievements } = useAchievementStore();

  const [activeTab, setActiveTab] = useState<'users' | 'shop_creator' | 'achievements' | 'system' | 'voice'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserType[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserType & { inventory?: string[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Edit User States
  const [editTier, setEditTier] = useState<RiftTier>(RiftTier.STANDARD);
  const [editCoins, setEditCoins] = useState(0);
  const [editBadges, setEditBadges] = useState<BadgeType[]>([]);
  const [userInventory, setUserInventory] = useState<string[]>([]);

  // Item Creator States
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemType, setNewItemType] = useState<ItemType>('avatar_decoration');
  const [newItemPrice, setNewItemPrice] = useState(1000);
  const [newItemUrl, setNewItemUrl] = useState('');
  const [newItemRarity, setNewItemRarity] = useState<any>('common');

  // Achievement Creator States
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchDesc, setNewAchDesc] = useState('');
  const [newAchXp, setNewAchXp] = useState(100);
  const [newAchThreshold, setNewAchThreshold] = useState(10);

  // System States
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [announcementMsg, setAnnouncementMsg] = useState('');

  // Voice Settings States
  const [voiceDefaultMode, setVoiceDefaultMode] = useState<'p2p' | 'livekit' | 'auto'>('livekit');
  const [p2pMaxParticipants, setP2pMaxParticipants] = useState(4);
  const [autoSwitchThreshold, setAutoSwitchThreshold] = useState(3);
  const [forceMode, setForceMode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      fetchShopItems();
      fetchAchievements();
      fetchSystemConfig();
      fetchVoiceSettings();
    }
  }, [isOpen, searchQuery]);

  const fetchUsers = async () => {
    setIsLoading(true);
    let query = supabase.from('profiles').select('*').limit(50);

    if (searchQuery) {
      query = query.ilike('username', `%${searchQuery}%`);
    }

    const { data } = await query;
    if (data) {
      setUsers(data.map((p: any) => ({
        id: p.id,
        username: p.username,
        discriminator: p.discriminator,
        displayName: p.display_name,
        avatarUrl: p.avatar_url,
        status: p.status,
        tier: p.tier,
        coins: p.coins,
        email: 'hidden',
        createdAt: p.created_at,
        badges: p.badges || [],
        inventory: p.inventory || [],
        avatarDecoration: p.avatar_decoration,
        bannerUrl: p.banner_url
      })));
    }
    setIsLoading(false);
  };

  const fetchSystemConfig = async () => {
    const { data } = await supabase.from('system_config').select('*');
    if (data) {
      const maint = data.find(c => c.key === 'maintenance_mode');
      if (maint) setMaintenanceMode(maint.value.enabled);

      const announce = data.find(c => c.key === 'global_announcement');
      if (announce) setAnnouncementMsg(announce.value.message);
    }
  };

  const fetchVoiceSettings = async () => {
    const { data } = await supabase.from('system_config').select('*').eq('key', 'voice_settings').single();
    if (data?.value) {
      setVoiceDefaultMode(data.value.defaultMode || 'livekit');
      setP2pMaxParticipants(data.value.p2pMaxParticipants || 4);
      setAutoSwitchThreshold(data.value.autoSwitchThreshold || 3);
      setForceMode(data.value.forceMode || false);
    }
  };

  const saveVoiceSettings = async () => {
    const settings = {
      defaultMode: voiceDefaultMode,
      p2pMaxParticipants,
      autoSwitchThreshold,
      forceMode
    };

    const { error } = await supabase.from('system_config').upsert({
      key: 'voice_settings',
      value: settings,
      updated_at: new Date().toISOString()
    }, { onConflict: 'key' });

    if (error) {
      addToast({ type: 'error', title: 'Hata', message: 'Ses ayarları kaydedilemedi.' });
    } else {
      addToast({ type: 'success', title: 'Başarılı', message: 'Ses ayarları güncellendi.' });
    }
  };

  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setEditTier(user.tier);
    setEditCoins(user.coins);
    setEditBadges(user.badges || []);
    setUserInventory(user.inventory || []);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;
    const { error } = await supabase.from('profiles').update({
      tier: editTier,
      coins: editCoins,
      badges: editBadges,
      inventory: userInventory
    }).eq('id', selectedUser.id);

    if (error) {
      addToast({ type: 'error', title: 'Hata', message: 'Kullanıcı güncellenemedi.' });
    } else {
      addToast({ type: 'success', title: 'Başarılı', message: 'Kullanıcı verileri güncellendi.' });
      fetchUsers();
    }
  };

  const toggleBadge = (badge: BadgeType) => {
    if (editBadges.includes(badge)) {
      setEditBadges(editBadges.filter(b => b !== badge));
    } else {
      setEditBadges([...editBadges, badge]);
    }
  };

  const toggleInventoryItem = (itemId: string) => {
    if (userInventory.includes(itemId)) {
      setUserInventory(userInventory.filter(id => id !== itemId));
    } else {
      setUserInventory([...userInventory, itemId]);
    }
  };

  const handleCreateItem = async () => {
    await createItem({
      name: newItemName,
      description: newItemDesc,
      type: newItemType,
      price: newItemPrice,
      rarity: newItemRarity,
      assetUrl: newItemUrl || 'https://via.placeholder.com/150'
    });

    addToast({ type: 'success', title: 'Eşya Oluşturuldu', message: `${newItemName} mağazaya eklendi.` });
    setNewItemName('');
    setNewItemDesc('');
    setNewItemUrl('');
  };

  const handleCreateAchievement = async () => {
    await createAchievement({
      title: newAchTitle,
      description: newAchDesc,
      criteria: 'message_count',
      threshold: newAchThreshold,
      xpReward: newAchXp,
      rarity: 'rare'
    });

    addToast({ type: 'success', title: 'Başarım Eklendi', message: `${newAchTitle} sisteme dahil edildi.` });
    setNewAchTitle('');
    setNewAchDesc('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-xl p-8 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full h-full max-w-7xl bg-[#0a0a0c] rounded-2xl border border-red-900/50 shadow-2xl flex flex-col overflow-hidden relative"
        >
          {/* God Mode Background */}
          <div className="absolute inset-0 pointer-events-none opacity-5 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-0" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />

          {/* Header */}
          <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-gradient-to-r from-red-900/20 to-transparent relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-red-600 rounded-xl shadow-lg shadow-red-600/20 animate-pulse">
                <Shield size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  GOD MODE
                  <span className="px-2 py-0.5 bg-red-600/20 text-danger text-[10px] rounded border border-danger/30">MASTER CONTROL</span>
                </h1>
                <p className="text-xs text-foreground-muted font-mono">SUPABASE CONNECTED</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex bg-black/40 rounded-xl p-1 border border-white/5">
                <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<User size={16} />} label="Kullanıcılar" />
                <TabButton active={activeTab === 'shop_creator'} onClick={() => setActiveTab('shop_creator')} icon={<ShoppingBag size={16} />} label="Mağaza" />
                <TabButton active={activeTab === 'achievements'} onClick={() => setActiveTab('achievements')} icon={<Trophy size={16} />} label="Başarımlar" />
                <TabButton active={activeTab === 'voice'} onClick={() => setActiveTab('voice')} icon={<Mic size={16} />} label="Ses" />
                <TabButton active={activeTab === 'system'} onClick={() => setActiveTab('system')} icon={<Database size={16} />} label="Sistem" />
              </div>
              <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full text-foreground-muted hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden relative z-10">
            {/* USERS TAB */}
            {activeTab === 'users' && (
              <>
                <div className="w-80 border-r border-white/5 flex flex-col bg-[#0f0f13]">
                  <div className="p-4 border-b border-white/5">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-faint" size={16} />
                      <input
                        type="text"
                        placeholder="Kullanıcı ara..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 text-sm text-white focus:border-red-500 outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                    {users.map(u => (
                      <div
                        key={u.id}
                        onClick={() => handleSelectUser(u)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${selectedUser?.id === u.id ? 'bg-danger/10 border border-danger/30' : 'hover:bg-white/5 border border-transparent'}`}
                      >
                        <Avatar src={u.avatarUrl} username={u.username} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white truncate">{u.username}</span>
                            {u.tier !== RiftTier.STANDARD && <Badge type={u.tier} size="sm" />}
                          </div>
                          <span className="text-[10px] text-foreground-faint font-mono truncate">{u.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 bg-[#0a0a0c] p-8 overflow-y-auto custom-scrollbar">
                  {selectedUser ? (
                    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className="relative">
                            <Avatar
                              src={selectedUser.avatarUrl}
                              username={selectedUser.username}
                              size="3xl"
                              decoration={selectedUser.avatarDecoration}
                              tier={selectedUser.tier}
                            />
                          </div>
                          <div>
                            <h2 className="text-4xl font-black text-white">{selectedUser.displayName || selectedUser.username}</h2>
                            <div className="flex items-center gap-3 mt-2 text-foreground-muted">
                              <span>@{selectedUser.username}</span>
                              <span className="font-mono text-xs bg-black/40 px-2 py-0.5 rounded text-foreground-faint select-all">{selectedUser.id}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="danger" size="lg" onClick={handleSaveUser} leftIcon={<Save size={20} />}>Değişiklikleri Kaydet</Button>
                      </div>

                      <div className="grid grid-cols-2 gap-8">
                        <GlassPane className="p-6 space-y-6" intensity="low">
                          <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-4 flex items-center gap-2"><Crown size={14} /> Üyelik & Ekonomi</h3>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-xs font-bold text-foreground-faint mb-1">Tier (Seviye)</label>
                              <select
                                value={editTier}
                                onChange={(e) => setEditTier(e.target.value as RiftTier)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-red-500 transition-colors"
                              >
                                {Object.values(RiftTier).map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-foreground-faint mb-1">Rift Coins</label>
                              <div className="relative">
                                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 text-yellow-500" size={16} />
                                <input
                                  type="number"
                                  value={editCoins}
                                  onChange={(e) => setEditCoins(parseInt(e.target.value))}
                                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 pl-10 text-white outline-none focus:border-yellow-500 transition-colors font-mono text-lg"
                                />
                              </div>
                            </div>
                          </div>
                        </GlassPane>

                        <GlassPane className="p-6" intensity="low">
                          <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-4 flex items-center gap-2"><Shield size={14} /> Rozet Yönetimi</h3>
                          <div className="flex flex-wrap gap-2">
                            {['staff', 'developer', 'active_developer', 'premium_early', 'rift_og', 'partner', 'bug_hunter', 'hypesquad'].map((badge) => (
                              <button
                                key={badge}
                                onClick={() => toggleBadge(badge as BadgeType)}
                                className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${editBadges.includes(badge as BadgeType) ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/5 border-white/5 text-foreground-muted hover:border-white/20'}`}
                              >
                                {badge}
                              </button>
                            ))}
                          </div>
                        </GlassPane>
                      </div>

                      {/* Inventory */}
                      <GlassPane className="p-6" intensity="low">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider flex items-center gap-2"><Gift size={14} /> Envanter Yönetimi</h3>
                          <span className="text-xs text-foreground-faint">{userInventory.length} Eşya</span>
                        </div>

                        <div className="grid grid-cols-4 gap-4 max-h-80 overflow-y-auto custom-scrollbar p-1">
                          {items.map(item => {
                            const hasItem = userInventory.includes(item.id);
                            return (
                              <div
                                key={item.id}
                                onClick={() => toggleInventoryItem(item.id)}
                                className={`
                                        p-3 rounded-xl border cursor-pointer transition-all flex flex-col items-center gap-2 relative overflow-hidden group
                                        ${hasItem ? 'bg-green-500/10 border-green-500/30' : 'bg-black/20 border-white/5 opacity-60 hover:opacity-100 hover:border-white/10'}
                                      `}
                              >
                                {hasItem && <div className="absolute top-2 right-2 text-green-500"><Check size={14} /></div>}
                                <div className="w-12 h-12 bg-black/40 rounded-lg flex items-center justify-center overflow-hidden">
                                  {item.type === 'avatar_decoration' ? (
                                    <div className="scale-150"><Avatar src={selectedUser.avatarUrl} username={selectedUser.username} size="md" decoration={item.assetUrl} /></div>
                                  ) : (
                                    <img src={item.assetUrl} className="w-full h-full object-cover" alt="" />
                                  )}
                                </div>
                                <div className="text-center w-full">
                                  <div className="text-xs font-bold text-white truncate w-full">{item.name}</div>
                                  <div className="text-[9px] text-foreground-faint">{item.price} Coin</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </GlassPane>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-foreground-faint">
                      <User size={64} className="mb-4 opacity-20" />
                      <p className="text-lg font-medium">Düzenlemek için soldan bir kullanıcı seçin.</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* SHOP CREATOR TAB */}
            {activeTab === 'shop_creator' && (
              <div className="flex-1 p-12 overflow-y-auto custom-scrollbar flex gap-8">
                <div className="w-1/2 space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Yeni Eşya Oluştur</h2>
                  <GlassPane className="p-6 space-y-4" intensity="low">
                    <div>
                      <label className="block text-xs font-bold text-foreground-faint mb-1">Eşya Adı</label>
                      <input type="text" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-foreground-faint mb-1">Açıklama</label>
                      <textarea value={newItemDesc} onChange={(e) => setNewItemDesc(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white h-20 resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-foreground-faint mb-1">Tip</label>
                        <select value={newItemType} onChange={(e) => setNewItemType(e.target.value as ItemType)} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white">
                          <option value="avatar_decoration">Çerçeve</option>
                          <option value="profile_effect">Efekt</option>
                          <option value="profile_banner">Banner</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-foreground-faint mb-1">Fiyat</label>
                        <input type="number" value={newItemPrice} onChange={(e) => setNewItemPrice(parseInt(e.target.value))} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-foreground-faint mb-1">Görsel URL / FX Kodu</label>
                      <input type="text" value={newItemUrl} onChange={(e) => setNewItemUrl(e.target.value)} placeholder="https://... veya fx:..." className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white" />
                    </div>
                    <Button className="w-full mt-4 bg-green-600 hover:bg-green-500 border-none" onClick={handleCreateItem} disabled={!newItemName}>
                      Mağazaya Ekle
                    </Button>
                  </GlassPane>
                </div>

                <div className="w-1/2">
                  <h2 className="text-xl font-bold text-white mb-4">Mevcut Envanter</h2>
                  <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto custom-scrollbar">
                    {items.map(item => (
                      <div key={item.id} className="bg-surface p-2 rounded-lg border border-white/5 flex gap-2 items-center">
                        <div className="w-10 h-10 bg-black/40 rounded flex items-center justify-center text-xs text-foreground-faint overflow-hidden">
                          {item.type === 'avatar_decoration' ? (
                            <Avatar size="sm" decoration={item.assetUrl} />
                          ) : (
                            <div className="text-[9px]">{item.type.slice(0, 3)}</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-white text-xs truncate">{item.name}</div>
                          <div className="text-[9px] text-foreground-faint">{item.price} Coin</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VOICE SETTINGS TAB */}
            {activeTab === 'voice' && (
              <div className="flex-1 p-12 overflow-y-auto custom-scrollbar">
                <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-primary/20 rounded-lg">
                          <Mic size={24} className="text-primary" />
                        </div>
                        Ses Teknolojisi Ayarları
                      </h2>
                      <p className="text-foreground-muted mt-2">Sesli görüşme altyapısını kontrol edin.</p>
                    </div>
                    <Button variant="primary" size="lg" onClick={saveVoiceSettings} leftIcon={<Save size={18} />}>
                      Kaydet
                    </Button>
                  </div>

                  {/* Mode Selection */}
                  <GlassPane className="p-6 space-y-6" intensity="low">
                    <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider flex items-center gap-2">
                      <Radio size={14} /> Varsayılan Mod
                    </h3>

                    <div className="grid grid-cols-3 gap-4">
                      {/* P2P Mode */}
                      <button
                        onClick={() => setVoiceDefaultMode('p2p')}
                        className={`p-4 rounded-xl border-2 transition-all ${voiceDefaultMode === 'p2p'
                            ? 'border-success bg-success/10'
                            : 'border-white/10 hover:border-white/20 bg-black/20'
                          }`}
                      >
                        <div className="text-2xl mb-2">🔗</div>
                        <div className="font-bold text-white">P2P</div>
                        <div className="text-xs text-foreground-muted mt-1">Peer-to-Peer bağlantı</div>
                        <div className="text-[10px] text-foreground-faint mt-2">Düşük gecikme, 2-4 kişi için ideal</div>
                      </button>

                      {/* LiveKit Mode */}
                      <button
                        onClick={() => setVoiceDefaultMode('livekit')}
                        className={`p-4 rounded-xl border-2 transition-all ${voiceDefaultMode === 'livekit'
                            ? 'border-primary bg-primary/10'
                            : 'border-white/10 hover:border-white/20 bg-black/20'
                          }`}
                      >
                        <div className="text-2xl mb-2">☁️</div>
                        <div className="font-bold text-white">LiveKit</div>
                        <div className="text-xs text-foreground-muted mt-1">Sunucu tabanlı (SFU)</div>
                        <div className="text-[10px] text-foreground-faint mt-2">Stabil, 50+ kişi destekler</div>
                      </button>

                      {/* Auto Mode */}
                      <button
                        onClick={() => setVoiceDefaultMode('auto')}
                        className={`p-4 rounded-xl border-2 transition-all ${voiceDefaultMode === 'auto'
                            ? 'border-yellow-500 bg-yellow-500/10'
                            : 'border-white/10 hover:border-white/20 bg-black/20'
                          }`}
                      >
                        <div className="text-2xl mb-2">🔄</div>
                        <div className="font-bold text-white">Otomatik</div>
                        <div className="text-xs text-foreground-muted mt-1">Akıllı geçiş</div>
                        <div className="text-[10px] text-foreground-faint mt-2">Kişi sayısına göre ayarlanır</div>
                      </button>
                    </div>
                  </GlassPane>

                  {/* Advanced Settings */}
                  <GlassPane className="p-6 space-y-6" intensity="low">
                    <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider flex items-center gap-2">
                      <Settings2 size={14} /> Gelişmiş Ayarlar
                    </h3>

                    <div className="grid grid-cols-2 gap-6">
                      {/* P2P Max Participants */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-foreground-faint">P2P Maksimum Katılımcı</label>
                        <input
                          type="number"
                          min={2}
                          max={8}
                          value={p2pMaxParticipants}
                          onChange={(e) => setP2pMaxParticipants(parseInt(e.target.value))}
                          className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-primary"
                        />
                        <p className="text-[10px] text-foreground-faint">P2P modunda maksimum kişi sayısı (2-8)</p>
                      </div>

                      {/* Auto Switch Threshold */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-foreground-faint">Otomatik Geçiş Eşiği</label>
                        <input
                          type="number"
                          min={2}
                          max={10}
                          value={autoSwitchThreshold}
                          onChange={(e) => setAutoSwitchThreshold(parseInt(e.target.value))}
                          className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-primary"
                        />
                        <p className="text-[10px] text-foreground-faint">Bu sayıyı aşınca LiveKit'e geç (auto mod için)</p>
                      </div>
                    </div>

                    {/* Force Mode Toggle */}
                    <div className="flex items-center justify-between py-4 border-t border-white/5">
                      <div>
                        <div className="font-bold text-white">Mod Değiştirmeyi Engelle</div>
                        <p className="text-xs text-foreground-muted mt-1">Kullanıcıların sesli kanallarda mod değiştirmesini engeller.</p>
                      </div>
                      <button
                        onClick={() => setForceMode(!forceMode)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${forceMode ? 'bg-danger' : 'bg-foreground-faint'}`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${forceMode ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                  </GlassPane>

                  {/* Current Status */}
                  <GlassPane className="p-6" intensity="low">
                    <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-4">Mevcut Durum</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-black/20 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-primary">{voiceDefaultMode.toUpperCase()}</div>
                        <div className="text-xs text-foreground-muted">Aktif Mod</div>
                      </div>
                      <div className="bg-black/20 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-success">{p2pMaxParticipants}</div>
                        <div className="text-xs text-foreground-muted">P2P Limiti</div>
                      </div>
                      <div className="bg-black/20 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-yellow-500">{autoSwitchThreshold}</div>
                        <div className="text-xs text-foreground-muted">Geçiş Eşiği</div>
                      </div>
                    </div>
                  </GlassPane>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all
      ${active ? 'bg-white/10 text-white shadow-lg' : 'text-foreground-muted hover:text-white hover:bg-white/5'}
    `}
  >
    {icon}
    {label}
  </button>
);

export default AdminDashboard;