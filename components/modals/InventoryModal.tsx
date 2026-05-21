// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Image as ImageIcon, Sparkles, User as UserIcon } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useInventoryStore, ItemType } from '../../stores/useInventoryStore';
import { useAuthStore } from '../../stores/useAuthStore';
import GlassPane from '../ui/GlassPane';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { CosmeticRenderer } from '../ui/CosmeticEffects';

const InventoryModal: React.FC = () => {
  const { isInventoryOpen, toggleInventory } = useUIStore();
  const { items, ownedItemIds, equipItem, unequipItem, fetchInventory } = useInventoryStore();
  const { user } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState<ItemType>('avatar_decoration');
  const [previewItem, setPreviewItem] = useState<string | null>(null);

  useEffect(() => {
    if (isInventoryOpen) {
      fetchInventory();
    }
  }, [isInventoryOpen]);

  if (!isInventoryOpen || !user) return null;

  const filteredItems = items.filter(item => item.type === activeTab);
  
  // Logic: Preview takes precedence, otherwise show currently equipped
  const displayDecoration = activeTab === 'avatar_decoration' && previewItem 
    ? (items.find(i => i.id === previewItem)?.assetUrl || previewItem)
    : user.avatarDecoration;

  // Resolve ID/URL for renderer
  const displayBanner = activeTab === 'profile_banner' && previewItem 
    ? items.find(i => i.id === previewItem)?.assetUrl 
    : user.bannerUrl;

  const displayEffect = activeTab === 'profile_effect' && previewItem
    ? items.find(i => i.id === previewItem)?.assetUrl
    : user.profileEffect;

  const isEquipped = (itemId: string, assetUrl: string) => {
    if (activeTab === 'avatar_decoration') return user.avatarDecoration === assetUrl;
    if (activeTab === 'profile_banner') return user.bannerUrl === assetUrl;
    if (activeTab === 'profile_effect') return user.profileEffect === assetUrl;
    return false;
  };

  const handleEquip = () => {
    if (previewItem) {
      equipItem(previewItem);
      setPreviewItem(null); // Clear preview after equip
    }
  };

  // Determine current equipped state for the active tab to enable "Unequip" button
  const currentEquippedAsset = 
    activeTab === 'avatar_decoration' ? user.avatarDecoration :
    activeTab === 'profile_banner' ? user.bannerUrl :
    user.profileEffect;

  // Handle Banner Rendering (CSS vs Image)
  const isFxBanner = displayBanner?.startsWith('fx:');
  const isFxProfile = displayEffect?.startsWith('fx:');

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={toggleInventory}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl h-[600px] flex bg-surface-elevated rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        >
          {/* Left: Preview Area */}
          <div className="w-1/3 bg-surface p-6 flex flex-col items-center border-r border-white/5 relative overflow-hidden transition-all duration-500">
             
             {/* Background Effect Preview (Legacy or New) */}
             {displayEffect === 'cosmic' && (
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-blue-900/40 animate-pulse-slow pointer-events-none z-0" />
             )}
             {displayEffect === 'glitch' && (
                <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXNtaW1zZ3c2YnF6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6Z3F6/3o7TKSjRrfIPjeiVyM/giphy.gif')] opacity-10 bg-cover mix-blend-overlay pointer-events-none z-0" />
             )}
             
             <h2 className="text-xl font-bold text-foreground mb-8 z-10 relative">Önizleme</h2>

             {/* Profile Card Mock */}
             <div className={`
               w-full bg-surface-elevated rounded-2xl overflow-hidden border border-white/10 shadow-xl z-10 relative transition-all duration-300
               ${displayEffect === 'cosmic' ? 'shadow-[0_0_30px_rgba(127,90,240,0.3)] border-purple-500/30' : ''}
             `}>
                
                {/* FX Overlay for Card */}
                {isFxProfile && <CosmeticRenderer id={displayEffect!} type="profile_effect" />}

                <div className="h-24 bg-surface-hover relative overflow-hidden group z-10">
                   {isFxBanner ? (
                     <CosmeticRenderer id={displayBanner!} type="banner" />
                   ) : displayBanner ? (
                     <img src={displayBanner} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Banner" />
                   ) : (
                     <div className="w-full h-full" style={{ background: user.themeColor || '#5865F2' }} />
                   )}
                </div>
                <div className="px-4 pb-4 relative z-20">
                   <div className="-mt-10 mb-2 relative inline-block">
                      <div className="p-1.5 bg-surface-elevated rounded-full relative">
                        <Avatar 
                          src={user.avatarUrl} 
                          size="xl" 
                          decoration={displayDecoration} // This will handle fx: internally via Avatar component
                          tier={user.tier}
                        />
                      </div>
                   </div>
                   <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                     {user.displayName || user.username}
                     {user.tier === 'ultra' && <span className="text-[10px] bg-purple-500 text-foreground px-1.5 rounded">ULTRA</span>}
                   </h3>
                   <p className="text-xs text-foreground-muted">Rift Member</p>
                </div>
             </div>

             <div className="mt-auto z-10 w-full space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="secondary" 
                    className="w-full text-xs" 
                    onClick={() => unequipItem(activeTab)}
                    disabled={!currentEquippedAsset}
                  >
                    Kaldır
                  </Button>
                  <Button 
                    className="w-full text-xs"
                    onClick={handleEquip}
                    disabled={!previewItem}
                  >
                    Kuşan
                  </Button>
                </div>
                <p className="text-[10px] text-center text-foreground-faint">
                   {previewItem ? 'Önizleniyor...' : 'Mevcut Görünüm'}
                </p>
             </div>
          </div>

          {/* Right: Items Grid */}
          <div className="flex-1 flex flex-col bg-surface-elevated">
             {/* Header */}
             <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Envanter</h2>
                  <p className="text-sm text-foreground-muted">Kozmetik koleksiyonunu yönet.</p>
                </div>
                <button onClick={toggleInventory} className="text-foreground-muted hover:text-foreground transition-colors duration-fast">
                  <X size={24} />
                </button>
             </div>

             {/* Tabs */}
             <div className="flex px-6 border-b border-white/5 bg-black/20">
                <TabButton 
                  label="Çerçeveler" 
                  active={activeTab === 'avatar_decoration'} 
                  onClick={() => { setActiveTab('avatar_decoration'); setPreviewItem(null); }} 
                  icon={<UserIcon size={16} />}
                />
                <TabButton 
                  label="Bannerlar" 
                  active={activeTab === 'profile_banner'} 
                  onClick={() => { setActiveTab('profile_banner'); setPreviewItem(null); }} 
                  icon={<ImageIcon size={16} />}
                />
                <TabButton 
                  label="Efektler" 
                  active={activeTab === 'profile_effect'} 
                  onClick={() => { setActiveTab('profile_effect'); setPreviewItem(null); }} 
                  icon={<Sparkles size={16} />}
                />
             </div>

             {/* Grid */}
             <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                   {filteredItems.map(item => {
                     const isOwned = ownedItemIds.includes(item.id);
                     const equipped = isEquipped(item.id, item.assetUrl);
                     const isPreviewing = previewItem === item.id;

                     return (
                       <div 
                         key={item.id}
                         onClick={() => isOwned && setPreviewItem(item.id)} // Click sets preview instead of immediate equip
                         className={`
                           relative rounded-xl border-2 p-3 flex flex-col items-center gap-3 transition-all cursor-pointer group overflow-hidden
                           ${equipped ? 'border-green-500 bg-success/10' : (isPreviewing ? 'border-primary bg-primary/10' : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20')}
                           ${!isOwned ? 'opacity-50 grayscale cursor-not-allowed' : ''}
                         `}
                       >
                          {!isOwned && (
                            <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-foreground z-20">
                              Kilitli
                            </div>
                          )}
                          
                          {equipped && (
                            <div className="absolute top-2 right-2 bg-success text-foreground rounded-full p-0.5 z-20 shadow-lg">
                              <Check size={12} />
                            </div>
                          )}

                          {/* Visual Preview in Grid */}
                          <div className="w-full aspect-square bg-black/20 rounded-lg flex items-center justify-center relative overflow-hidden">
                             {item.type === 'avatar_decoration' ? (
                               <div className="relative scale-150 pointer-events-none">
                                 <Avatar 
                                   src={user.avatarUrl} 
                                   size="lg" 
                                   decoration={item.assetUrl} 
                                 />
                               </div>
                             ) : item.type === 'profile_effect' ? (
                               <div className="text-center w-full h-full relative overflow-hidden rounded-lg">
                                  {item.assetUrl.startsWith('fx:') ? (
                                    <CosmeticRenderer id={item.assetUrl} type="profile_effect" className="opacity-50" />
                                  ) : null}
                                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                                    <Sparkles className="mb-2 text-purple-400" size={24} />
                                    <span className="text-xs text-foreground-secondary">Efekt</span>
                                  </div>
                               </div>
                             ) : (
                               item.assetUrl.startsWith('fx:') ? (
                                 <div className="w-full h-full bg-surface relative overflow-hidden rounded-lg">
                                    <CosmeticRenderer id={item.assetUrl} type="banner" />
                                 </div>
                               ) : (
                                 <img src={item.assetUrl} className="w-full h-full object-cover rounded-lg" alt={item.name} />
                               )
                             )}
                          </div>

                          <div className="text-center w-full">
                             <h4 className="font-bold text-foreground text-sm truncate">{item.name}</h4>
                             <p className="text-[10px] text-foreground-muted truncate">{item.description}</p>
                          </div>
                          
                          {isOwned && !equipped && !isPreviewing && (
                            <div className="absolute inset-0 bg-primary/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                               <span className="font-bold text-foreground uppercase text-sm">ÖNİZLE</span>
                            </div>
                          )}
                       </div>
                     );
                   })}
                </div>
                
                {filteredItems.length === 0 && (
                  <div className="text-center py-12 text-foreground-faint">
                    <p>Bu kategoride ürün bulunamadı.</p>
                  </div>
                )}
             </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const TabButton = ({ label, active, onClick, icon }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-fast
      ${active ? 'border-primary text-foreground' : 'border-transparent text-foreground-muted hover:text-foreground-secondary'}
    `}
  >
    {icon}
    {label}
  </button>
);

export default InventoryModal;
