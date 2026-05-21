// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { useFriendStore, Friend } from '../../stores/useFriendStore';
import { MessageSquare, MoreVertical, Search, Check, X, UserPlus, Users, Ban, XCircle, Gamepad2, Music, Crown, Sparkles } from 'lucide-react';
import { UserStatus, RiftTier } from '../../types';
import Button from '../ui/Button';
import { useUIStore } from '../../stores/useUIStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useContextMenuStore } from '../../stores/useContextMenuStore';
import GlassPane from '../ui/GlassPane';
import Avatar from '../ui/Avatar';
import { motion, AnimatePresence } from 'framer-motion';
import Input from '../ui/Input';

const FriendsList: React.FC = () => {
  const {
    friends,
    selectedFriendTab,
    setFriendTab,
    startDM,
    addFriend,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    unblockUser,
    removeFriend,
    blockUser,
    fetchFriends
  } = useFriendStore();

  const { openProfile } = useUIStore();
  const { addToast } = useNotificationStore();
  const { openContextMenu } = useContextMenuStore();
  const [addFriendInput, setAddFriendInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchFriends();
  }, []);

  const filteredFriends = friends.filter(friend => {
    const matchesSearch = friend.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      friend.displayName?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFriendTab === 'online') return friend.relation === 'friend' && friend.status !== UserStatus.OFFLINE;
    if (selectedFriendTab === 'all') return friend.relation === 'friend';
    if (selectedFriendTab === 'pending') return friend.relation.startsWith('pending');
    if (selectedFriendTab === 'blocked') return friend.relation === 'blocked';
    return false;
  });

  const handleAddFriend = async () => {
    if (!addFriendInput.trim()) return;
    try {
      await addFriend(addFriendInput);
      setAddFriendInput('');
      addToast({ type: 'success', title: 'İstek Gönderildi', message: `${addFriendInput} kullanıcısına istek gönderildi.` });
    } catch (e: any) {
      addToast({ type: 'error', title: 'Hata', message: e.message || 'İstek gönderilemedi.' });
    }
  };

  const handleContextMenu = (e: React.MouseEvent, friend: Friend) => {
    e.preventDefault();
    if (friend.relation !== 'friend') return;

    const items = [
      { label: 'Profil', icon: <Users size={16} />, action: () => openProfile(friend) },
      { label: 'Mesaj At', icon: <MessageSquare size={16} />, action: () => startDM(friend.id) },
      { label: 'Arkadaşı Sil', icon: <X size={16} />, action: () => friend.friendshipId && removeFriend(friend.friendshipId), danger: true },
      { label: 'Engelle', icon: <Ban size={16} />, action: () => blockUser(friend.id), danger: true }
    ];
    openContextMenu(e, items);
  };

  // Staggered Animation Variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden h-full bg-surface">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none animate-pulse-slow" />

      {/* Floating Header */}
      <div className="px-8 py-6 z-10 shrink-0 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-md shadow-lg">
              <Users size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">ARKADAŞLAR</h1>
              <p className="text-xs text-foreground-muted font-medium">Sosyal çevreni yönet.</p>
            </div>
          </div>

          <button
            onClick={() => setFriendTab('add')}
            className={`
               px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg border border-transparent flex items-center gap-2
               ${selectedFriendTab === 'add'
                ? 'bg-transparent text-green-400 border-green-500/50'
                : 'bg-green-600 text-white hover:bg-green-500 hover:scale-105 hover:shadow-green-500/20'}
             `}
          >
            <UserPlus size={18} />
            Arkadaş Ekle
          </button>
        </div>

        <div className="flex items-center justify-between">
          {/* Tab Bar */}
          <GlassPane className="flex p-1 rounded-xl gap-1" intensity="low">
            <TabButton active={selectedFriendTab === 'online'} onClick={() => setFriendTab('online')} label="Çevrimiçi" />
            <TabButton active={selectedFriendTab === 'all'} onClick={() => setFriendTab('all')} label="Tümü" />
            <TabButton active={selectedFriendTab === 'pending'} onClick={() => setFriendTab('pending')} label="Bekleyen" count={friends.filter(f => f.relation.startsWith('pending')).length} alert />
            <TabButton active={selectedFriendTab === 'blocked'} onClick={() => setFriendTab('blocked')} label="Engellenen" />
          </GlassPane>

          {/* Search */}
          {selectedFriendTab !== 'add' && (
            <div className="relative group">
              <input
                type="text"
                placeholder="Ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-black/20 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-white w-48 focus:w-64 focus:border-primary transition-all outline-none"
              />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted group-focus-within:text-primary transition-colors" />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden z-10">
        {/* Main List */}
        <div className="flex-1 px-8 pb-8 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            {selectedFriendTab === 'add' ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-2xl mx-auto mt-10"
              >
                <GlassPane className="p-8 text-center" intensity="strong">
                  <h2 className="text-2xl font-black text-white mb-2">ARKADAŞ EKLE</h2>
                  <p className="text-foreground-secondary mb-8">Rift kullanıcı adını kullanarak arkadaşlarını bul.</p>

                  <div className="relative group mb-8">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
                    <div className="relative bg-[#0a0a0c] rounded-2xl p-2 flex items-center">
                      <input
                        type="text"
                        value={addFriendInput}
                        onChange={(e) => setAddFriendInput(e.target.value)}
                        placeholder="KullanıcıAdı"
                        className="flex-1 bg-transparent border-none outline-none text-white px-4 py-3 placeholder-foreground-faint text-lg font-bold"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddFriend()}
                      />
                      <Button onClick={handleAddFriend} disabled={!addFriendInput} className="px-8 rounded-xl h-12">
                        İstek Gönder
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-12">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-left">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-3">
                        <Sparkles size={20} />
                      </div>
                      <h4 className="font-bold text-white">Toplulukları Keşfet</h4>
                      <p className="text-xs text-foreground-muted mt-1">İlgi alanına göre sunuculara katıl.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-left">
                      <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 mb-3">
                        <Gamepad2 size={20} />
                      </div>
                      <h4 className="font-bold text-white">Oyun Arkadaşı Bul</h4>
                      <p className="text-xs text-foreground-muted mt-1">Oynadığın oyunlara göre eşleş.</p>
                    </div>
                  </div>
                </GlassPane>
              </motion.div>
            ) : (
              <div className="max-w-7xl mx-auto">
                <h3 className="text-xs font-bold text-foreground-faint uppercase mb-4 tracking-widest pl-1">
                  {selectedFriendTab === 'online' ? `Çevrimiçi — ${filteredFriends.length}` :
                    selectedFriendTab === 'all' ? `Tüm Arkadaşlar — ${filteredFriends.length}` :
                      selectedFriendTab === 'pending' ? `Bekleyen İstekler — ${filteredFriends.length}` : 'Engellenenler'}
                </h3>

                {filteredFriends.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 opacity-50">
                    <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/5 shadow-inner">
                      <Users size={48} className="text-foreground-faint" />
                    </div>
                    <p className="text-foreground-muted font-medium text-lg">Burada kimse yok.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredFriends.map((friend) => (
                      <div key={friend.id}>
                        <FriendCard
                          friend={friend}
                          onMessage={() => startDM(friend.id)}
                          onProfile={() => openProfile(friend)}
                          onAccept={() => friend.friendshipId && acceptRequest(friend.friendshipId)}
                          onReject={() => friend.friendshipId && rejectRequest(friend.friendshipId)}
                          onCancel={() => friend.friendshipId && cancelRequest(friend.friendshipId)}
                          onUnblock={() => friend.friendshipId && unblockUser(friend.friendshipId)}
                          onContextMenu={(e) => handleContextMenu(e, friend)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, label, count, alert }: any) => (
  <button
    onClick={onClick}
    className={`
      px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2
      ${active ? 'bg-white/10 text-white shadow-sm' : 'text-foreground-muted hover:text-white hover:bg-white/5'}
    `}
  >
    {label}
    {count !== undefined && count > 0 && (
      <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${alert ? 'bg-red-500 text-white' : 'bg-black/40 text-foreground-secondary'}`}>
        {count}
      </span>
    )}
  </button>
);

const FriendCard: React.FC<any> = ({ friend, onMessage, onProfile, onAccept, onReject, onCancel, onUnblock, onContextMenu }) => {
  const isOnline = friend.status === 'online';
  const isPending = friend.relation.startsWith('pending');

  return (
    <div
      onClick={onProfile}
      onContextMenu={onContextMenu}
      className={`
        p-4 cursor-pointer group flex flex-col gap-3 
        bg-surface-elevated border border-white/10 rounded-xl
        hover:border-primary/50 hover:bg-surface-hover
        transition-all duration-200 ease-out
        ${isPending ? 'ring-1 ring-primary/20' : ''}
      `}
    >
      {/* User Info Row */}
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <Avatar
            src={friend.avatarUrl}
            username={friend.username}
            status={friend.relation === 'friend' ? friend.status : undefined}
            size="md"
            tier={friend.tier}
            decoration={friend.avatarDecoration}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-semibold text-sm truncate ${friend.tier === RiftTier.ULTRA ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400' : 'text-white'}`}>
              {friend.displayName || friend.username || 'Kullanıcı'}
            </span>
            {friend.tier === RiftTier.ULTRA && <Crown size={12} className="text-purple-400 fill-purple-400 shrink-0" />}
          </div>
          <p className="text-xs text-foreground-muted truncate">
            {friend.relation === 'pending_incoming' ? '🔔 Sana istek gönderdi' :
              friend.relation === 'pending_outgoing' ? '⏳ İsteğin bekleniyor' :
                friend.relation === 'blocked' ? '🚫 Engellendi' :
                  friend.customStatus?.text || (isOnline ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı')}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {friend.relation === 'friend' && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); onMessage(); }}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-medium transition-colors"
            >
              <MessageSquare size={14} />
              Mesaj
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onContextMenu(e); }}
              className="p-2 text-foreground-muted hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <MoreVertical size={16} />
            </button>
          </>
        )}

        {friend.relation === 'pending_incoming' && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); onAccept(); }}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-md"
            >
              <Check size={16} />
              Kabul Et
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onReject(); }}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-white/5 hover:bg-red-500 text-foreground-muted hover:text-white rounded-lg text-xs font-semibold transition-colors border border-white/10"
            >
              <X size={16} />
              Reddet
            </button>
          </>
        )}

        {friend.relation === 'pending_outgoing' && (
          <button
            onClick={(e) => { e.stopPropagation(); onCancel(); }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white/5 hover:bg-red-500/20 text-foreground-muted hover:text-red-400 rounded-lg text-xs font-semibold transition-colors border border-white/10 hover:border-red-500/30"
          >
            <X size={16} />
            İsteği İptal Et
          </button>
        )}

        {friend.relation === 'blocked' && (
          <button
            onClick={(e) => { e.stopPropagation(); onUnblock(); }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white/5 hover:bg-green-500/20 text-foreground-muted hover:text-green-400 rounded-lg text-xs font-semibold transition-colors border border-white/10"
          >
            <XCircle size={16} />
            Engeli Kaldır
          </button>
        )}
      </div>
    </div>
  );
};

const ActionBtn = ({ icon, onClick, text, danger, success, fullWidth }: any) => (
  <button
    onClick={(e) => { e.stopPropagation(); onClick(); }}
    className={`
      flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all
      ${fullWidth ? 'w-full' : 'flex-1'}
      ${danger ? 'bg-danger/10 text-danger hover:bg-red-500 hover:text-white' :
        success ? 'bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white' :
          'bg-white/5 text-foreground-secondary hover:bg-white/10 hover:text-white'}
    `}
  >
    {icon}
    {text}
  </button>
);

export default FriendsList;