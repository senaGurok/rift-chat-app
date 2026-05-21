// RISK: 🟡 MEDIUM
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Hash, Volume2, Lock, Save, Plus, Shield, User as UserIcon, Check, Ban, Minus, MessageSquare, Clock, Tag } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { Permission, PermissionOverwrite, ForumTag } from '../../types';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const PERMISSIONS_LIST: { id: Permission; label: string }[] = [
  { id: 'VIEW_CHANNEL', label: 'Kanalı Görüntüle' },
  { id: 'SEND_MESSAGES', label: 'Mesaj Gönder' },
  { id: 'CONNECT', label: 'Bağlan' },
  { id: 'MANAGE_CHANNELS', label: 'Kanalı Yönet' }
];

const SLOWMODE_OPTIONS = [
  { label: 'Kapalı', value: 0 },
  { label: '5s', value: 5 },
  { label: '10s', value: 10 },
  { label: '15s', value: 15 },
  { label: '30s', value: 30 },
  { label: '1dk', value: 60 },
  { label: '2dk', value: 120 },
  { label: '5dk', value: 300 },
  { label: '10dk', value: 600 },
  { label: '15dk', value: 900 },
  { label: '30dk', value: 1800 },
  { label: '1s', value: 3600 },
  { label: '2s', value: 7200 },
  { label: '6s', value: 21600 },
];

const TAG_COLORS = ['#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#5865F2', '#A8A29E'];

const EditChannelModal: React.FC = () => {
  const { 
    editingChannelId, 
    closeEditChannel, 
    updateChannel, 
    deleteChannel, 
    channels, 
    activeServerId,
    roles 
  } = useServerStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'tags'>('overview');
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [rateLimit, setRateLimit] = useState(0);
  const [overwrites, setOverwrites] = useState<PermissionOverwrite[]>([]);
  const [selectedOverwriteId, setSelectedOverwriteId] = useState<string | null>(null);
  
  // Forum Tags State
  const [tags, setTags] = useState<ForumTag[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  
  // Find current channel
  const serverChannels = activeServerId ? channels[activeServerId] || [] : [];
  const channel = serverChannels.find(c => c.id === editingChannelId);
  const serverRoles = activeServerId ? roles[activeServerId] || [] : [];

  useEffect(() => {
    if (channel) {
      setName(channel.name);
      setTopic(channel.topic || '');
      setIsPrivate(channel.isPrivate);
      setRateLimit(channel.rateLimitPerUser || 0);
      setOverwrites(channel.permissionOverwrites || []);
      setTags(channel.availableTags || []);
      
      if (channel.permissionOverwrites && channel.permissionOverwrites.length > 0) {
        setSelectedOverwriteId(channel.permissionOverwrites[0].id);
      }
    }
  }, [channel]);

  if (!editingChannelId || !channel || !activeServerId) return null;

  const handleSave = () => {
    updateChannel(activeServerId, channel.id, { 
      name, 
      topic,
      isPrivate,
      rateLimitPerUser: rateLimit,
      permissionOverwrites: overwrites,
      availableTags: tags
    });
    closeEditChannel();
  };

  const handleDelete = () => {
    if (window.confirm('Bu kanalı silmek istediğine emin misin? Bu işlem geri alınamaz.')) {
      deleteChannel(activeServerId, channel.id);
    }
  };

  // Permission Logic
  const handleAddOverwrite = (id: string, type: 'role' | 'member') => {
    if (overwrites.find(o => o.id === id)) return;
    const newOverwrite: PermissionOverwrite = { id, type, allow: [], deny: [] };
    setOverwrites([...overwrites, newOverwrite]);
    setSelectedOverwriteId(id);
  };

  const updatePermission = (perm: Permission, state: 'allow' | 'deny' | 'neutral') => {
    if (!selectedOverwriteId) return;
    setOverwrites(prev => prev.map(o => {
      if (o.id !== selectedOverwriteId) return o;
      let newAllow = o.allow.filter(p => p !== perm);
      let newDeny = o.deny.filter(p => p !== perm);
      if (state === 'allow') newAllow.push(perm);
      if (state === 'deny') newDeny.push(perm);
      return { ...o, allow: newAllow, deny: newDeny };
    }));
  };

  // Tag Logic
  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    const newTag: ForumTag = {
      id: `tag-${Date.now()}`,
      name: newTagInput.trim(),
      color: newTagColor
    };
    setTags([...tags, newTag]);
    setNewTagInput('');
  };

  const handleDeleteTag = (tagId: string) => {
    setTags(tags.filter(t => t.id !== tagId));
  };

  const selectedOverwrite = overwrites.find(o => o.id === selectedOverwriteId);

  return (
    <AnimatePresence>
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
              {channel.type === 'voice' ? <Volume2 size={12} className="inline mr-1" /> : 
               channel.type === 'forum' ? <MessageSquare size={12} className="inline mr-1" /> :
               <Hash size={12} className="inline mr-1" />}
              {channel.name}
            </h2>
            
            <TabBtn label="Genel Görünüm" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
            <TabBtn label="İzinler" active={activeTab === 'permissions'} onClick={() => setActiveTab('permissions')} />
            {channel.type === 'forum' && (
              <TabBtn label="Etiketler" active={activeTab === 'tags'} onClick={() => setActiveTab('tags')} />
            )}
            
            <div className="h-[1px] bg-white/5 my-2 mx-2" />
            
            <button 
              onClick={handleDelete}
              className="w-full flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 hover:text-danger-muted transition-colors duration-fast"
            >
              Kanalı Sil
              <Trash2 size={14} className="ml-auto" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-surface-elevated relative flex flex-col min-w-0">
          <div className="absolute top-0 right-0 p-8 z-50 flex flex-col items-center gap-1 group cursor-pointer" onClick={closeEditChannel}>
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
                  <h2 className="text-2xl font-bold text-foreground mb-6">Genel Görünüm</h2>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-foreground-secondary uppercase">Kanal Adı</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s/g, '-'))}
                        className="w-full px-4 py-2.5 rounded-lg bg-surface border border-black/20 text-foreground outline-none focus:border-primary transition-colors duration-fast"
                      />
                    </div>
                    
                    <div className="space-y-2">
                         <label className="text-xs font-bold text-foreground-secondary uppercase">Kanal Konusu</label>
                         <textarea 
                           value={topic}
                           onChange={(e) => setTopic(e.target.value)}
                           placeholder="Bu kanal ne hakkında?"
                           className="w-full px-4 py-2.5 rounded-lg bg-surface border border-black/20 text-foreground outline-none focus:border-primary transition-colors duration-fast h-24 resize-none"
                         />
                    </div>

                    {/* Slowmode Slider (Only for Text/Forum) */}
                    {(channel.type === 'text' || channel.type === 'forum') && (
                      <div className="space-y-2 pt-4 border-t border-white/5">
                         <div className="flex justify-between items-end">
                            <label className="text-xs font-bold text-foreground-secondary uppercase flex items-center gap-2">
                              <Clock size={14} /> Yavaş Mod
                            </label>
                            <span className="text-sm font-bold text-foreground">
                              {rateLimit === 0 ? 'Kapalı' : SLOWMODE_OPTIONS.find(o => o.value === rateLimit)?.label}
                            </span>
                         </div>
                         <p className="text-xs text-foreground-muted mb-3">Üyeler mesaj gönderdikten sonra tekrar göndermek için beklemelidir.</p>
                         
                         <div className="px-2">
                           <input 
                             type="range" 
                             min="0" 
                             max={SLOWMODE_OPTIONS.length - 1} 
                             step="1"
                             value={SLOWMODE_OPTIONS.findIndex(o => o.value === rateLimit)}
                             onChange={(e) => setRateLimit(SLOWMODE_OPTIONS[parseInt(e.target.value)].value)}
                             className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-primary"
                           />
                           <div className="flex justify-between mt-2 text-[10px] text-foreground-faint font-mono">
                              <span>Kapalı</span>
                              <span>5s</span>
                              <span>1dk</span>
                              <span>15dk</span>
                              <span>6s</span>
                           </div>
                         </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tags Tab */}
              {activeTab === 'tags' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                   <h2 className="text-2xl font-bold text-foreground mb-2">Etiketler</h2>
                   <p className="text-foreground-secondary text-sm mb-6">Kullanıcıların gönderilerini sınıflandırması için etiketler oluşturun.</p>

                   {/* Create Tag */}
                   <div className="bg-surface p-4 rounded-xl border border-white/5 space-y-4">
                      <div className="flex gap-4 items-end">
                         <div className="flex-1 space-y-1">
                            <label className="text-xs font-bold text-foreground-muted uppercase">Etiket Adı</label>
                            <div className="flex items-center gap-2 bg-black/20 rounded-lg px-3 py-2 border border-white/10">
                               <Tag size={16} style={{ color: newTagColor }} />
                               <input 
                                 type="text" 
                                 value={newTagInput} 
                                 onChange={(e) => setNewTagInput(e.target.value)}
                                 placeholder="Örn: Yardım, Öneri..."
                                 className="bg-transparent outline-none text-foreground text-sm w-full"
                               />
                            </div>
                         </div>
                         <div className="space-y-1">
                            <label className="text-xs font-bold text-foreground-muted uppercase">Renk</label>
                            <div className="flex gap-1 bg-black/20 p-1.5 rounded-lg border border-white/10">
                               {TAG_COLORS.slice(0, 5).map(color => (
                                 <button 
                                   key={color} 
                                   onClick={() => setNewTagColor(color)}
                                   className={`w-6 h-6 rounded-full border-2 transition-transform ${newTagColor === color ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
                                   style={{ backgroundColor: color }}
                                 />
                               ))}
                            </div>
                         </div>
                         <Button onClick={handleAddTag} disabled={!newTagInput.trim()}>Ekle</Button>
                      </div>
                   </div>

                   {/* Tag List */}
                   <div className="space-y-2">
                      {tags.length === 0 ? (
                        <div className="text-center py-8 text-foreground-faint">Henüz etiket yok.</div>
                      ) : (
                        tags.map(tag => (
                          <div key={tag.id} className="flex items-center justify-between p-3 bg-surface/50 rounded-lg border border-white/5">
                             <div className="flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.color }} />
                                <span className="font-bold text-foreground text-sm">{tag.name}</span>
                             </div>
                             <button onClick={() => handleDeleteTag(tag.id)} className="p-2 text-foreground-muted hover:text-danger hover:bg-white/5 rounded-lg transition-colors duration-fast">
                               <Trash2 size={16} />
                             </button>
                          </div>
                        ))
                      )}
                   </div>
                </div>
              )}

              {/* Permissions Tab */}
              {activeTab === 'permissions' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold text-foreground">İzinler</h2>
                    <div className="flex items-center gap-2 bg-surface px-3 py-1 rounded-lg border border-white/5">
                       <Lock size={16} className={isPrivate ? "text-foreground" : "text-foreground-faint"} />
                       <span className="text-sm font-bold text-foreground">Özel Kanal</span>
                       <Switch checked={isPrivate} onChange={setIsPrivate} />
                    </div>
                  </div>

                  <p className="text-sm text-foreground-secondary mb-6">
                    Kanal izinlerini özelleştirerek belirli rollerin veya üyelerin bu kanala erişimini yönetebilirsin.
                  </p>

                  <div className="flex gap-6 h-[500px]">
                    {/* Left: Role/Member List */}
                    <div className="w-64 flex flex-col gap-2 shrink-0">
                       <div className="flex items-center justify-between text-xs font-bold text-foreground-muted uppercase mb-1">
                          <span>Roller/Üyeler</span>
                          <button 
                            className="hover:text-foreground"
                            onClick={() => {
                               const availableRole = serverRoles.find(r => !overwrites.find(o => o.id === r.id));
                               if (availableRole) handleAddOverwrite(availableRole.id, 'role');
                            }}
                          >
                            <Plus size={14} />
                          </button>
                       </div>
                       
                       <div className="flex-1 bg-surface rounded-xl border border-white/5 overflow-y-auto custom-scrollbar p-2 space-y-1">
                          {overwrites.map(ow => {
                             const role = serverRoles.find(r => r.id === ow.id);
                             const label = role ? role.name : (ow.type === 'member' ? 'Üye' : 'Bilinmeyen');
                             const color = role?.color;
                             
                             return (
                               <div 
                                 key={ow.id}
                                 onClick={() => setSelectedOverwriteId(ow.id)}
                                 className={`
                                   flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors duration-fast
                                   ${selectedOverwriteId === ow.id ? 'bg-surface-elevated text-foreground' : 'hover:bg-white/5 text-foreground-secondary'}
                                 `}
                               >
                                  <div className="flex items-center gap-2 truncate">
                                     {ow.type === 'role' ? <Shield size={14} style={{ color }} /> : <UserIcon size={14} />}
                                     <span className="text-sm font-medium truncate">{label}</span>
                                  </div>
                               </div>
                             );
                          })}
                          {overwrites.length === 0 && (
                            <div className="text-center py-4 text-xs text-foreground-faint">
                               Özel izin yok.
                            </div>
                          )}
                       </div>
                    </div>

                    {/* Right: Permission Toggles */}
                    <div className="flex-1 bg-surface rounded-xl border border-white/5 p-4 overflow-y-auto custom-scrollbar">
                       {selectedOverwrite ? (
                         <>
                           <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                             {serverRoles.find(r => r.id === selectedOverwrite.id)?.name || 'Seçili İzinler'}
                             <span className="text-xs font-normal text-foreground-muted bg-black/20 px-2 py-0.5 rounded">
                               {selectedOverwrite.type === 'role' ? 'Rol' : 'Üye'}
                             </span>
                           </h3>
                           
                           <div className="space-y-4">
                             {PERMISSIONS_LIST.map(perm => {
                               const isAllowed = selectedOverwrite.allow.includes(perm.id);
                               const isDenied = selectedOverwrite.deny.includes(perm.id);
                               
                               return (
                                 <div key={perm.id} className="flex items-center justify-between py-2 border-b border-white/5">
                                    <span className="text-sm font-medium text-foreground-secondary">{perm.label}</span>
                                    <div className="flex items-center gap-1 bg-black/20 rounded-lg p-0.5">
                                       <PermissionBtn 
                                         state="deny" 
                                         active={isDenied} 
                                         onClick={() => updatePermission(perm.id, 'deny')} 
                                       />
                                       <PermissionBtn 
                                         state="neutral" 
                                         active={!isAllowed && !isDenied} 
                                         onClick={() => updatePermission(perm.id, 'neutral')} 
                                       />
                                       <PermissionBtn 
                                         state="allow" 
                                         active={isAllowed} 
                                         onClick={() => updatePermission(perm.id, 'allow')} 
                                       />
                                    </div>
                                 </div>
                               );
                             })}
                           </div>
                           
                           <div className="mt-8 pt-4 border-t border-white/10">
                              <Button 
                                variant="ghost" 
                                className="w-full text-danger hover:text-danger-muted hover:bg-danger/10"
                                onClick={() => {
                                  setOverwrites(prev => prev.filter(o => o.id !== selectedOverwriteId));
                                  setSelectedOverwriteId(null);
                                }}
                              >
                                Bu İzinleri Temizle
                              </Button>
                           </div>
                         </>
                       ) : (
                         <div className="flex flex-col items-center justify-center h-full text-foreground-faint">
                            <Shield size={48} className="mb-4 opacity-20" />
                            <p>Düzenlemek için soldan bir rol veya üye seçin.</p>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Save Bar */}
          <div className="bg-black/40 backdrop-blur-md p-4 border-t border-white/5 flex justify-end gap-4 animate-in slide-in-from-bottom-2">
             <Button variant="ghost" onClick={closeEditChannel}>İptal</Button>
             <Button onClick={handleSave} leftIcon={<Save size={16} />}>Değişiklikleri Kaydet</Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const Switch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button 
    onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full relative transition-colors duration-fast border border-transparent ${checked ? 'bg-success' : 'bg-foreground-faint'}`}
  >
    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all shadow-md ${checked ? 'left-[22px]' : 'left-0.5'}`} />
  </button>
);

const PermissionBtn = ({ state, active, onClick }: { state: 'allow'|'deny'|'neutral', active: boolean, onClick: () => void }) => {
  const config = {
    deny: { icon: Ban, color: 'text-danger', activeBg: 'bg-danger text-foreground', border: 'border-r border-white/5' },
    neutral: { icon: Minus, color: 'text-foreground-muted', activeBg: 'bg-foreground-faint text-foreground', border: 'border-r border-white/5' },
    allow: { icon: Check, color: 'text-green-500', activeBg: 'bg-success text-foreground', border: '' },
  }[state];
  
  const Icon = config.icon;

  return (
    <button
      onClick={onClick}
      className={`
        p-1.5 rounded transition-all
        ${active ? config.activeBg : 'hover:bg-white/10 ' + config.color}
      `}
    >
      <Icon size={16} />
    </button>
  );
};

const TabBtn = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`
      w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm font-medium transition-all
      ${active ? 'bg-surface-elevated text-foreground' : 'text-foreground-secondary hover:bg-white/5 hover:text-foreground-secondary'}
    `}
  >
    {label}
  </button>
);

export default EditChannelModal;