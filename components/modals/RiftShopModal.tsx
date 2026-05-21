// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Zap, Diamond, Star, Crown, Loader2, Wallet, ShoppingBag, Gift } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useInventoryStore } from '../../stores/useInventoryStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { RiftTier } from '../../types';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';

const RiftShopModal: React.FC = () => {
  const { isRiftShopOpen, toggleRiftShop } = useUIStore();
  const { user, updateProfile } = useAuthStore();
  const { purchaseItem, ownedItemIds, items } = useInventoryStore();
  const { addToast } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<'premium' | 'cosmetics'>('premium');
  const [processingId, setProcessingId] = useState<string | null>(null);

  if (!isRiftShopOpen || !user) return null;

  const handlePurchaseSubscription = (tier: RiftTier) => {
    setProcessingId(tier);
    setTimeout(() => {
      updateProfile({ tier: tier });
      setProcessingId(null);
      addToast({ type: 'success', title: 'Hoş Geldiniz!', message: `Rift ${tier.toUpperCase()} üyeliğiniz aktif.` });
    }, 2000);
  };

  const handlePurchaseCosmetic = (item: any) => {
    setProcessingId(item.id);
    setTimeout(() => {
      purchaseItem(item).then(result => {
        setProcessingId(null);
        if (result.success) {
          addToast({ type: 'success', title: 'Satın Alındı', message: `${item.name} envanterine eklendi.` });
        } else {
          addToast({ type: 'error', title: 'Hata', message: result.message });
        }
      });
    }, 1000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-lg"
          onClick={toggleRiftShop}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 50 }}
          className="relative w-full max-w-6xl h-[90vh] z-10 flex flex-col"
        >
          {/* Main Floating Container - Direct div for proper scroll behavior */}
          <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-primary/20 bg-[rgba(15,17,23,0.95)] backdrop-blur-xl shadow-[0_0_100px_rgba(124,58,237,0.2)]">

            {/* Header */}
            <div className="h-20 flex items-center justify-between px-8 border-b border-white/5 bg-black/20 shrink-0">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-gradient-to-br from-primary to-purple-600 rounded-xl shadow-lg">
                  <ShoppingBag className="text-foreground" size={24} />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-foreground tracking-tight uppercase italic">RIFT MAĞAZASI</h1>
                  <p className="text-xs text-foreground-muted font-bold tracking-widest">PREMIUM KOLEKSİYON</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex bg-black/40 rounded-xl p-1 border border-white/5">
                  <TabButton active={activeTab === 'premium'} onClick={() => setActiveTab('premium')} label="Premium" icon={<Crown size={16} />} />
                  <TabButton active={activeTab === 'cosmetics'} onClick={() => setActiveTab('cosmetics')} label="Kozmetikler" icon={<Gift size={16} />} />
                </div>

                <div className="h-8 w-[1px] bg-white/10" />

                <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <Wallet size={18} className="text-yellow-500" />
                  <span className="font-bold text-foreground">{user.coins.toLocaleString()}</span>
                  <span className="text-xs font-bold text-yellow-500">COINS</span>
                </div>

                <button onClick={toggleRiftShop} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-foreground transition-colors duration-fast">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-8 bg-gradient-to-b from-transparent to-black/40">
              {activeTab === 'premium' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto pt-8">
                  <PricingCard
                    tier={RiftTier.PLUS} label="PLUS" price="49.99 ₺" color="from-green-400 to-emerald-600"
                    icon={<Star size={40} className="text-foreground drop-shadow-md" />}
                    features={["HD Video (720p 60fps)", "Özel Emojiler", "100MB Yükleme"]}
                    currentTier={user.tier} isProcessing={processingId === RiftTier.PLUS}
                    onPurchase={() => handlePurchaseSubscription(RiftTier.PLUS)}
                  />
                  <PricingCard
                    tier={RiftTier.PRO} label="PRO" price="99.99 ₺" color="from-pink-500 to-rose-600" isPopular
                    icon={<Zap size={40} className="text-foreground drop-shadow-md" />}
                    features={["Full HD Video (1080p)", "500MB Yükleme", "Hareketli Profil", "2x Boost"]}
                    currentTier={user.tier} isProcessing={processingId === RiftTier.PRO}
                    onPurchase={() => handlePurchaseSubscription(RiftTier.PRO)}
                  />
                  <PricingCard
                    tier={RiftTier.ULTRA} label="ULTRA" price="199.99 ₺" color="from-violet-600 to-indigo-600"
                    icon={<Diamond size={40} className="text-foreground drop-shadow-md" />}
                    features={["4K Video", "4GB Yükleme", "Özel Efektler", "5x Boost", "Öncelikli Destek"]}
                    currentTier={user.tier} isProcessing={processingId === RiftTier.ULTRA}
                    onPurchase={() => handlePurchaseSubscription(RiftTier.ULTRA)}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {items.map(item => {
                    const isOwned = ownedItemIds.includes(item.id);
                    const canAfford = user.coins >= item.price;

                    return (
                      <div key={item.id} className="group relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-b from-white/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />
                        <GlassPane className="relative p-4 flex flex-col h-full hover:-translate-y-1 transition-transform duration-300" intensity="low">
                          {isOwned && (
                            <div className="absolute top-3 right-3 bg-success text-foreground p-1 rounded-full z-20 shadow-lg">
                              <Check size={12} />
                            </div>
                          )}

                          <div className="w-full aspect-square bg-black/40 rounded-xl flex items-center justify-center mb-4 overflow-hidden relative border border-white/5 group-hover:border-white/20 transition-colors duration-fast">
                            {/* Item Preview */}
                            {item.type === 'avatar_decoration' ? (
                              <div className="scale-150 transition-transform duration-500 group-hover:scale-[1.7]">
                                <Avatar src={user.avatarUrl} username={user.username} size="lg" decoration={item.assetUrl} />
                              </div>
                            ) : (
                              <img src={item.assetUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="" />
                            )}
                          </div>

                          <div className="mt-auto">
                            <h4 className="font-bold text-foreground text-base truncate">{item.name}</h4>
                            <p className="text-xs text-foreground-muted line-clamp-1 mb-3">{item.description}</p>

                            <Button
                              className={`w-full ${isOwned ? 'bg-white/10 text-foreground border-transparent' : canAfford ? 'bg-yellow-500 text-black hover:bg-yellow-400 border-none' : 'bg-surface text-foreground-faint cursor-not-allowed'}`}
                              disabled={isOwned || !canAfford || !!processingId}
                              onClick={() => handlePurchaseCosmetic(item)}
                              size="sm"
                            >
                              {processingId === item.id ? <Loader2 className="animate-spin" size={14} /> :
                                isOwned ? 'Satın Alındı' :
                                  canAfford ? `${item.price} Coin` : `${item.price} Coin`}
                            </Button>
                          </div>
                        </GlassPane>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const TabButton = ({ active, onClick, label, icon }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all
      ${active ? 'bg-white/10 text-foreground shadow-inner' : 'text-foreground-muted hover:text-foreground hover:bg-white/5'}
    `}
  >
    {icon}
    {label}
  </button>
);

const PricingCard = ({ tier, label, price, color, icon, features, isPopular, currentTier, isProcessing, onPurchase }: any) => {
  const isActive = currentTier === tier;

  return (
    <div className={`relative group ${isPopular ? 'scale-105 z-10' : 'scale-100'}`}>
      <div className={`absolute -inset-[1px] bg-gradient-to-b ${color} rounded-2xl opacity-50 blur-sm group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative h-full bg-[#0a0a0c] rounded-2xl p-1 overflow-hidden">
        <div className="h-full bg-surface-elevated/50 backdrop-blur-xl rounded-[20px] p-8 flex flex-col relative overflow-hidden">
          {/* Background Glow */}
          <div className={`absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br ${color} rounded-full blur-[80px] opacity-20`} />

          <div className="relative z-10 mb-6 flex justify-between items-start">
            <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} shadow-lg shadow-black/20`}>
              {icon}
            </div>
            {isPopular && (
              <span className="bg-white text-black text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider">
                Popüler
              </span>
            )}
          </div>

          <h3 className="text-3xl font-black text-foreground mb-1">{label}</h3>
          <div className="flex items-baseline gap-1 mb-8">
            <span className="text-2xl text-foreground-secondary">₺</span>
            <span className="text-4xl font-bold text-foreground">{price.split(' ')[0]}</span>
            <span className="text-sm text-foreground-faint">/ay</span>
          </div>

          <div className="space-y-4 flex-1">
            {features.map((f: string, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-r ${color}`}>
                  <Check size={12} className="text-foreground" />
                </div>
                <span className="text-sm text-foreground font-medium">{f}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <Button
              onClick={onPurchase}
              disabled={isActive || isProcessing}
              className={`w-full py-4 text-lg bg-gradient-to-r ${color} border-none shadow-xl hover:scale-[1.02] hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:scale-100 disabled:shadow-none`}
            >
              {isProcessing ? <Loader2 className="animate-spin" /> : isActive ? "Mevcut Plan" : "Hemen Başla"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiftShopModal;