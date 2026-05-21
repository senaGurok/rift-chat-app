import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { User, RiftTier, BadgeType } from '../../types';
import GlassPane from '../ui/GlassPane';
import Badge from '../ui/Badge';
import Avatar from '../ui/Avatar';
import { MessageCircle, UserPlus, MoreVertical, X, Edit3, ShieldAlert, Sparkles, Shirt, Crown, Zap, Star } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useServerStore } from '../../stores/useServerStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useLevelStore, getLevelProgress } from '../../stores/useLevelStore';
import { usePermission } from '../../hooks/usePermission';
import { useAchievementStore } from '../../stores/useAchievementStore';
import AchievementsModal from '../modals/AchievementsModal';
import { CosmeticRenderer } from '../ui/CosmeticEffects';

const THEME_COLORS = ['#5865F2', '#F472B6', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#000000'];

const ProfileCard: React.FC = () => {
  const { activeProfileUser, closeProfile, toggleLeaderboard, toggleInventory, profilePosition } = useUIStore();
  const { openManageUser, activeServerId, members } = useServerStore();
  const { user: currentUser, updateProfile } = useAuthStore();
  const { getUserLevel } = useLevelStore();
  const { fetchStats } = useAchievementStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [showFullAchievements, setShowFullAchievements] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [origin, setOrigin] = useState<'left' | 'right' | 'center'>('center');

  const { hasPermission } = usePermission(currentUser!);
  
  // Edit States
  const [themeColor, setThemeColor] = useState(currentUser?.themeColor || '#5865F2');
  const [bioInput, setBioInput] = useState('');

  useEffect(() => {
    if (activeProfileUser) {
      fetchStats();
      setBioInput(activeProfileUser.bio || '');
      setThemeColor(activeProfileUser.themeColor || '#5865F2');
    }
  }, [activeProfileUser]);

  // Enhanced Positioning Logic
  useLayoutEffect(() => {
    if (activeProfileUser && profilePosition && cardRef.current) {
      const { x, y } = profilePosition;
      const { width, height } = cardRef.current.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      const gap = 16; 

      let newX = x + gap; // Default to right
      let newY = y;
      let newOrigin: 'left' | 'right' | 'center' = 'left';

      // Check right boundary
      if (newX + width > windowWidth - 10) {
         newX = x - width - gap; // Flip to left
         newOrigin = 'right';
      }

      // Vertical Containment
      if (newY + height > windowHeight - 20) {
        newY = windowHeight - height - 20;
      }
      if (newY < 20) newY = 20; // Prevent cutting off top

      // Mobile Override
      if (windowWidth < 768) {
         newX = (windowWidth - width) / 2;
         newY = (windowHeight - height) / 2;
         newOrigin = 'center';
      }

      setCoords({ x: newX, y: newY });
      setOrigin(newOrigin);
    }
  }, [activeProfileUser, profilePosition]);

  if (!activeProfileUser || !currentUser) return null;

  const userXP = activeServerId ? getUserLevel(activeServerId, activeProfileUser.id) : { xp: 0, level: 0 };
  const { progress, current, next, level } = getLevelProgress(userXP.xp);

  const isUltra = activeProfileUser.tier === RiftTier.ULTRA;
  const isMe = activeProfileUser.id === currentUser.id;
  
  const canManage = hasPermission('KICK_MEMBERS') || hasPermission('BAN_MEMBERS') || hasPermission('MANAGE_ROLES');
  const isMemberOfCurrentServer = activeServerId ? members[activeServerId]?.some(m => m.userId === activeProfileUser.id) : false;

  const handleSave = () => {
    if (isMe) {
        updateProfile({
            themeColor: themeColor,
            bio: bioInput
        });
    }
    setIsEditing(false);
  };

  const handleManageClick = () => {
    openManageUser(activeProfileUser.id);
    closeProfile();
  };

  const handleOpenInventory = () => {
    closeProfile();
    toggleInventory();
  };

  // Card Styles & Colors
  const popoverVariants: Variants = {
    hidden: { opacity: 0, scale: 0.9, x: origin === 'right' ? 20 : -20, filter: 'blur(10px)' },
    visible: { opacity: 1, scale: 1, x: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 350, damping: 25 } }
  };

  // Resolve Effects
  const profileEffectId = activeProfileUser.profileEffect?.startsWith('fx:') ? activeProfileUser.profileEffect : null;
  const legacyEffect = !profileEffectId && activeProfileUser.profileEffect ? `fx:card_${activeProfileUser.profileEffect}` : null;
  const activeEffect = profileEffectId || legacyEffect;
  const bannerId = (isEditing ? null : activeProfileUser.bannerUrl); 
  const isFxBanner = bannerId?.startsWith('fx:');

  // Fallback banner color logic
  const bannerColor = activeProfileUser.themeColor || '#5865F2';

  return (
    <>
      <AchievementsModal isOpen={showFullAchievements} onClose={() => setShowFullAchievements(false)} />
      
      <AnimatePresence>
        <div 
          className={`fixed inset-0 z-[100] ${!!profilePosition ? 'bg-transparent' : 'flex items-center justify-center bg-black/60 backdrop-blur-sm'}`} 
          onClick={closeProfile}
        >
          <motion.div 
            ref={cardRef}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={!!profilePosition ? popoverVariants : { hidden: { opacity: 0, scale: 0.9, y: 20 }, visible: { opacity: 1, scale: 1, y: 0 } }}
            style={!!profilePosition ? { position: 'absolute', left: coords.x, top: coords.y } : {}}
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* The Main Card Container */}
            <div 
              className="w-[340px] overflow-hidden rounded-[24px] relative shadow-2xl transition-colors duration-500 bg-[#0f0f13] border border-white/10"
            >
              {/* --- 1. Background Layers --- */}
              
              {/* Profile Effect (Underlay) */}
              {activeEffect && (
                <CosmeticRenderer id={activeEffect} type="profile_effect" className="z-0 opacity-80" />
              )}

              {/* Gradient Mesh for Depth */}
              <div 
                className="absolute inset-0 opacity-20 pointer-events-none z-0"
                style={{ background: `radial-gradient(circle at top right, ${bannerColor}, transparent 70%)` }}
              />

              {/* --- 2. Banner Area --- */}
              <div className="h-[140px] relative w-full overflow-hidden z-10 group">
                 {isFxBanner ? (
                   <CosmeticRenderer id={bannerId!} type="banner" />
                 ) : bannerId ? (
                   <img src={bannerId} className="w-full h-full object-cover" alt="Banner" />
                 ) : (
                   <div className="w-full h-full" style={{ background: bannerColor }} />
                 )}
                 
                 {/* Top Action Buttons */}
                 <div className="absolute top-3 right-3 flex gap-2 z-20">
                    {isMe && !isEditing && (
                      <button onClick={() => setIsEditing(true)} className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md transition-colors border border-white/10 hover:scale-105 active:scale-95">
                        <Edit3 size={14} />
                      </button>
                    )}
                    <button onClick={closeProfile} className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md transition-colors border border-white/10 hover:scale-105 active:scale-95">
                        <X size={14} />
                    </button>
                 </div>
              </div>

              {/* --- 3. Avatar & Identity --- */}
              <div className="px-5 relative z-20 -mt-[52px]">
                 <div className="flex justify-between items-end">
                    {/* Avatar with Ring */}
                    <div className="relative group/avatar cursor-pointer p-1.5 rounded-full bg-[#0f0f13]" onClick={() => isMe && handleOpenInventory()}>
                       <Avatar 
                         src={activeProfileUser.avatarUrl}
                         username={activeProfileUser.username}
                         status={activeProfileUser.status}
                         size="3xl"
                         tier={activeProfileUser.tier}
                         decoration={activeProfileUser.avatarDecoration}
                       />
                       {isMe && (
                         <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity z-30 m-1.5">
                           <Shirt size={24} className="text-white" />
                         </div>
                       )}
                    </div>

                    {/* Badges Container */}
                    {(activeProfileUser.badges && activeProfileUser.badges.length > 0) && (
                       <div className="flex gap-1 mb-4 bg-black/40 p-1.5 rounded-xl backdrop-blur-md border border-white/10 shadow-lg">
                          {activeProfileUser.badges.slice(0, 5).map(b => (
                            <Badge key={b} type={b} size="sm" />
                          ))}
                       </div>
                    )}
                 </div>

                 {/* Names & Status */}
                 <div className="mt-3 p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm relative overflow-hidden">
                    <div className="relative z-10">
                       <h2 className={`text-2xl font-black flex items-center gap-2 ${isUltra ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-white animate-text-glow' : 'text-white'}`}>
                         {activeProfileUser.displayName || activeProfileUser.username}
                       </h2>
                       <p className="text-foreground-muted font-mono text-xs font-medium">@{activeProfileUser.username}</p>
                       
                       {activeProfileUser.customStatus && (
                         <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-sm text-foreground-secondary">
                            <span className="text-lg">{activeProfileUser.customStatus.emoji}</span>
                            <span>{activeProfileUser.customStatus.text}</span>
                         </div>
                       )}
                    </div>
                 </div>
              </div>

              {/* --- 4. Content Area --- */}
              <div className="p-5 pt-3 relative z-10 space-y-4">
                 
                 {isEditing ? (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-4">
                       <div className="space-y-2">
                          <label className="text-xs font-bold text-foreground-muted uppercase tracking-wider">Hakkında</label>
                          <textarea 
                            value={bioInput}
                            onChange={(e) => setBioInput(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-primary resize-none h-24 shadow-inner"
                            placeholder="Kendinden bahset..."
                          />
                       </div>
                       
                       <div className="p-3 bg-black/20 rounded-xl border border-white/10">
                          <h4 className="text-xs font-bold text-foreground-muted uppercase mb-2 tracking-wider">Tema Rengi</h4>
                          <div className="flex gap-2 flex-wrap">
                             {THEME_COLORS.map(c => (
                               <button key={c} onClick={() => setThemeColor(c)} className={`w-6 h-6 rounded-full border-2 shadow-sm transition-transform ${themeColor === c ? 'border-white scale-110' : 'border-transparent opacity-60 hover:scale-105'}`} style={{ backgroundColor: c }} />
                             ))}
                          </div>
                       </div>
                       
                       <div className="flex gap-2 pt-2">
                          <button onClick={() => setIsEditing(false)} className="flex-1 py-2 rounded-xl text-sm font-bold text-foreground-muted hover:text-white hover:bg-white/5 transition-colors">İptal</button>
                          <button onClick={handleSave} className="flex-1 py-2 rounded-xl text-sm bg-green-600 text-white font-bold hover:bg-green-500 transition-colors shadow-lg shadow-green-900/20">Kaydet</button>
                       </div>
                    </motion.div>
                 ) : (
                    <>
                       {/* Bio */}
                       {activeProfileUser.bio && (
                         <div>
                            <h3 className="text-[10px] font-bold text-foreground-faint uppercase tracking-widest mb-1">Hakkında</h3>
                            <p className="text-sm text-foreground-secondary leading-relaxed font-medium">
                              {activeProfileUser.bio}
                            </p>
                         </div>
                       )}

                       <div className="h-[1px] bg-white/5 w-full" />

                       {/* Stats & Joined */}
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <h3 className="text-[10px] font-bold text-foreground-faint uppercase tracking-widest mb-1">Katılım</h3>
                             <p className="text-xs text-white font-medium">
                                {new Date(activeProfileUser.createdAt).toLocaleDateString()}
                             </p>
                          </div>
                          {activeServerId && activeServerId !== 'explore' && (
                             <div className="group cursor-pointer" onClick={toggleLeaderboard}>
                                <div className="flex justify-between items-center mb-1">
                                   <span className="text-[10px] font-bold text-foreground-faint uppercase tracking-widest">Seviye</span>
                                   <span className="text-[10px] font-bold text-primary">LVL {level}</span>
                                </div>
                                <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                                   <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${progress}%` }} />
                                </div>
                             </div>
                          )}
                       </div>

                       {/* Action Buttons */}
                       <div className="grid grid-cols-4 gap-2 pt-2">
                          {isMe ? (
                            <button onClick={handleOpenInventory} className="col-span-4 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all flex items-center justify-center gap-2 border border-white/5">
                               <Shirt size={18} /> Profili Özelleştir
                            </button>
                          ) : (
                            <>
                              <button className="col-span-3 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40">
                                <MessageCircle size={18} /> Mesaj Gönder
                              </button>
                              <button className="col-span-1 bg-white/5 text-white rounded-xl hover:bg-white/10 flex items-center justify-center border border-white/5 transition-colors">
                                <MoreVertical size={18} />
                              </button>
                            </>
                          )}
                          
                          {canManage && isMemberOfCurrentServer && !isMe && (
                             <button onClick={handleManageClick} className="col-span-4 mt-1 py-2 bg-danger/10 text-danger font-bold rounded-xl hover:bg-danger/20 border border-danger/20 flex items-center justify-center gap-2 text-sm transition-colors">
                               <ShieldAlert size={14} /> Yönetici İşlemleri
                             </button>
                          )}
                       </div>
                    </>
                 )}
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </>
  );
};

export default ProfileCard;