// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Gavel, UserX, Clock, Save, User as UserIcon } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import { useNotificationStore } from '../../stores/useNotificationStore';

const ManageUserModal: React.FC = () => {
  const { 
    managingUserId, 
    closeManageUser, 
    activeServerId, 
    members, 
    roles,
    updateMember,
    timeoutMember,
    kickMember,
    banMember,
    addRoleToMember,
    removeRoleFromMember
  } = useServerStore();
  
  const { addToast } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<'general' | 'roles' | 'moderation'>('general');
  const [nickname, setNickname] = useState('');
  const [reason, setReason] = useState('');
  const [timeoutDuration, setTimeoutDuration] = useState('60'); // Minutes

  const member = activeServerId && managingUserId 
    ? members[activeServerId]?.find(m => m.userId === managingUserId) 
    : null;
    
  const serverRoles = activeServerId ? roles[activeServerId] || [] : [];

  useEffect(() => {
    if (member) {
      setNickname(member.nickname || '');
    }
  }, [member]);

  if (!managingUserId || !member || !activeServerId) return null;

  const handleSaveNickname = () => {
    updateMember(activeServerId, member.userId, { nickname });
    addToast({ type: 'success', title: 'Başarılı', message: 'Takma ad güncellendi.' });
  };

  const handleKick = () => {
    if (window.confirm('Bu kullanıcıyı atmak istediğine emin misin?')) {
      kickMember(activeServerId, member.userId, reason || 'Yönetici tarafından atıldı');
      closeManageUser();
      addToast({ type: 'info', title: 'İşlem Tamamlandı', message: `${member.user.username} sunucudan atıldı.` });
    }
  };

  const handleBan = () => {
    if (window.confirm('Bu kullanıcıyı yasaklamak istediğine emin misin?')) {
      banMember(activeServerId, member.userId, reason || 'Yönetici tarafından yasaklandı');
      closeManageUser();
      addToast({ type: 'error', title: 'Yasaklandı', message: `${member.user.username} sunucudan yasaklandı.` });
    }
  };

  const handleTimeout = () => {
    const mins = parseInt(timeoutDuration);
    timeoutMember(activeServerId, member.userId, mins, reason);
    addToast({ type: 'warning', title: 'Susturuldu', message: `${mins} dakika boyunca zaman aşımı uygulandı.` });
  };

  const handleRemoveTimeout = () => {
    timeoutMember(activeServerId, member.userId, null);
    addToast({ type: 'success', title: 'Kaldırıldı', message: 'Zaman aşımı kaldırıldı.' });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={closeManageUser}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-surface-elevated rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex"
        >
          {/* Sidebar */}
          <div className="w-48 bg-surface p-4 border-r border-white/5 flex flex-col gap-1">
             <div className="flex flex-col items-center mb-6">
                <img src={member.user.avatarUrl} className="w-16 h-16 rounded-full mb-2 bg-surface-hover" alt="" />
                <div className="text-center">
                   <div className="font-bold text-foreground text-sm">{member.user.username}</div>
                   <div className="text-xs text-foreground-muted">#{member.user.discriminator}</div>
                </div>
             </div>
             
             <TabButton icon={<UserIcon size={16} />} label="Genel" active={activeTab === 'general'} onClick={() => setActiveTab('general')} />
             <TabButton icon={<Shield size={16} />} label="Roller" active={activeTab === 'roles'} onClick={() => setActiveTab('roles')} />
             <TabButton icon={<Gavel size={16} />} label="Moderasyon" active={activeTab === 'moderation'} onClick={() => setActiveTab('moderation')} danger />
          </div>

          {/* Content */}
          <div className="flex-1 p-6 relative">
             <button onClick={closeManageUser} className="absolute top-4 right-4 text-foreground-muted hover:text-foreground">
               <X size={20} />
             </button>

             {activeTab === 'general' && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                 <h2 className="text-xl font-bold text-foreground">Kullanıcı Bilgileri</h2>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-foreground-secondary uppercase">Sunucu Takma Adı</label>
                   <div className="flex gap-2">
                     <input 
                       type="text" 
                       value={nickname}
                       onChange={(e) => setNickname(e.target.value)}
                       placeholder={member.user.displayName || member.user.username}
                       className="flex-1 px-4 py-2 rounded-lg bg-black/20 border border-white/10 text-foreground outline-none focus:border-primary"
                     />
                     <Button size="sm" onClick={handleSaveNickname} leftIcon={<Save size={16} />}>Kaydet</Button>
                   </div>
                 </div>
                 
                 <div className="bg-surface/50 p-4 rounded-xl border border-white/5 text-sm text-foreground-secondary space-y-2">
                    <div className="flex justify-between">
                      <span>Üyelik Tarihi:</span>
                      <span className="text-foreground">{new Date(member.joinedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kullanıcı ID:</span>
                      <span className="font-mono text-xs">{member.userId}</span>
                    </div>
                 </div>
               </div>
             )}

             {activeTab === 'roles' && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                 <h2 className="text-xl font-bold text-foreground">Roller</h2>
                 <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                   {serverRoles.map(role => {
                     const hasRole = member.roles.includes(role.id);
                     return (
                       <div key={role.id} className="flex items-center justify-between p-3 rounded-lg bg-surface/30 border border-white/5 hover:border-white/10 transition-colors duration-fast">
                          <div className="flex items-center gap-2">
                             <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                             <span className="text-sm font-medium text-foreground">{role.name}</span>
                          </div>
                          <input 
                            type="checkbox" 
                            checked={hasRole}
                            onChange={() => hasRole ? removeRoleFromMember(activeServerId, member.userId, role.id) : addRoleToMember(activeServerId, member.userId, role.id)}
                            className="w-5 h-5 rounded border-foreground-faint bg-surface-elevated text-primary focus:ring-primary"
                          />
                       </div>
                     );
                   })}
                 </div>
               </div>
             )}

             {activeTab === 'moderation' && (
               <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                 <h2 className="text-xl font-bold text-danger">Moderasyon İşlemleri</h2>
                 
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-foreground-secondary uppercase">Sebep (Opsiyonel)</label>
                   <textarea 
                     value={reason}
                     onChange={(e) => setReason(e.target.value)}
                     className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 text-foreground outline-none focus:border-red-500 h-20 resize-none"
                     placeholder="Neden bu işlemi yapıyorsunuz?"
                   />
                 </div>

                 <div className="h-[1px] bg-white/5 w-full" />

                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <div>
                         <h4 className="text-foreground font-bold flex items-center gap-2"><Clock size={16} /> Zaman Aşımı (Timeout)</h4>
                         <p className="text-xs text-foreground-muted">Kullanıcı geçici olarak mesaj gönderemez.</p>
                       </div>
                       <div className="flex items-center gap-2">
                         <select 
                           value={timeoutDuration} 
                           onChange={(e) => setTimeoutDuration(e.target.value)}
                           className="bg-surface border border-white/10 rounded px-2 py-1 text-sm text-foreground outline-none"
                         >
                           <option value="1">1 Dakika</option>
                           <option value="60">1 Saat</option>
                           <option value="1440">24 Saat</option>
                         </select>
                         <Button size="sm" variant="secondary" onClick={handleTimeout}>Uygula</Button>
                       </div>
                    </div>
                    {member.timeoutUntil && new Date(member.timeoutUntil) > new Date() && (
                       <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex justify-between items-center text-xs text-yellow-200">
                          <span>Susturulma bitişi: {new Date(member.timeoutUntil).toLocaleTimeString()}</span>
                          <button onClick={handleRemoveTimeout} className="hover:underline text-foreground">Kaldır</button>
                       </div>
                    )}

                    <div className="flex gap-4 pt-4">
                       <Button className="flex-1" variant="danger" onClick={handleKick} leftIcon={<UserX size={16} />}>Sunucudan At</Button>
                       <Button className="flex-1" variant="danger" onClick={handleBan} leftIcon={<Gavel size={16} />}>Yasakla</Button>
                    </div>
                 </div>
               </div>
             )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const TabButton = ({ icon, label, active, onClick, danger }: any) => (
  <button 
    onClick={onClick}
    className={`
      flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-fast w-full text-left
      ${active 
        ? (danger ? 'bg-danger/10 text-danger' : 'bg-white/10 text-foreground') 
        : (danger ? 'text-danger hover:bg-danger/10' : 'text-foreground-muted hover:text-foreground hover:bg-white/5')}
    `}
  >
    {icon}
    {label}
  </button>
);

export default ManageUserModal;