// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🛒 STORE PAGE
// Premium cosmetic store with categories, filters, and purchase
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles, Zap, Circle, Image, Wand2, Package, Timer, Coins,
    Search, Filter, ChevronRight, Crown, Star, ShoppingCart, X, Check
} from 'lucide-react';
import { useCosmeticsStore } from '../stores/useCosmeticsStore';
import { TierBadge, CoinBalance, CoinPrice, FramePreview } from '../components/cosmetics';
import type { Cosmetic, ProfileFrame, CosmeticType, RarityLevel } from '../types/cosmetics';
import { RARITY_COLORS, STORE_CATEGORIES } from '../types/cosmetics';

// ─── CATEGORY ICONS ───
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
    featured: <Sparkles size={18} />,
    new: <Zap size={18} />,
    frames: <Circle size={18} />,
    banners: <Image size={18} />,
    effects: <Wand2 size={18} />,
    bundles: <Package size={18} />,
    limited: <Timer size={18} />,
    coins: <Coins size={18} />
};

const StorePage: React.FC = () => {
    const {
        frames, banners, cardEffects, nameEffects,
        userTier, coins, isOwned, canPurchase, getDiscountedPrice,
        addToInventory, spendCoins
    } = useCosmeticsStore();

    const [activeCategory, setActiveCategory] = useState('featured');
    const [searchQuery, setSearchQuery] = useState('');
    const [rarityFilter, setRarityFilter] = useState<RarityLevel | 'all'>('all');
    const [selectedItem, setSelectedItem] = useState<Cosmetic | null>(null);
    const [purchaseSuccess, setPurchaseSuccess] = useState(false);

    // Get all cosmetics
    const allCosmetics = useMemo(() => {
        return [...frames, ...banners, ...cardEffects, ...nameEffects];
    }, [frames, banners, cardEffects, nameEffects]);

    // Filter cosmetics by category
    const filteredCosmetics = useMemo(() => {
        let items = allCosmetics;

        // Category filter
        switch (activeCategory) {
            case 'featured':
                items = items.filter(c => c.rarity === 'legendary' || c.rarity === 'mythic' || c.rarity === 'exclusive');
                break;
            case 'new':
                items = items.slice(0, 12);
                break;
            case 'frames':
                items = items.filter(c => c.type === 'profile_frame');
                break;
            case 'banners':
                items = items.filter(c => c.type === 'banner');
                break;
            case 'effects':
                items = items.filter(c => c.type === 'card_effect' || c.type === 'name_effect');
                break;
            case 'limited':
                items = items.filter(c => c.isLimited);
                break;
        }

        // Rarity filter
        if (rarityFilter !== 'all') {
            items = items.filter(c => c.rarity === rarityFilter);
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            items = items.filter(c =>
                c.name.toLowerCase().includes(query) ||
                c.description?.toLowerCase().includes(query)
            );
        }

        // Don't show owned items in store
        items = items.filter(c => !isOwned(c.id));

        return items;
    }, [allCosmetics, activeCategory, rarityFilter, searchQuery, isOwned]);

    // Handle purchase
    const handlePurchase = (cosmetic: Cosmetic) => {
        const price = getDiscountedPrice(cosmetic.coinPrice);

        if (spendCoins(price)) {
            addToInventory({
                id: crypto.randomUUID(),
                userId: 'current-user',
                cosmeticId: cosmetic.id,
                acquiredAt: new Date(),
                acquiredVia: 'purchase',
                isEquipped: false,
                isTradeable: true
            });

            setPurchaseSuccess(true);
            setTimeout(() => {
                setPurchaseSuccess(false);
                setSelectedItem(null);
            }, 2000);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <ShoppingCart className="text-primary" />
                                Rift Mağazası
                            </h1>
                            <p className="text-muted-foreground text-sm">
                                Premium kozmetiklerle profilini özelleştir
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <TierBadge tier={userTier} size="md" />
                            <CoinBalance size="lg" showAddButton onAddClick={() => { }} />
                        </div>
                    </div>

                    {/* Category Tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {STORE_CATEGORIES.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                  whitespace-nowrap transition-all
                  ${activeCategory === category.id
                                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                        : 'bg-surface/50 text-muted-foreground hover:bg-surface hover:text-foreground'}
                `}
                            >
                                {CATEGORY_ICONS[category.id]}
                                {category.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1 max-w-md">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Kozmetik ara..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-surface border border-border rounded-xl text-sm
                         focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                    </div>

                    {/* Rarity Filter */}
                    <select
                        value={rarityFilter}
                        onChange={(e) => setRarityFilter(e.target.value as RarityLevel | 'all')}
                        className="px-4 py-2.5 bg-surface border border-border rounded-xl text-sm
                       focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    >
                        <option value="all">Tüm Nadirlikler</option>
                        <option value="common">Common</option>
                        <option value="uncommon">Uncommon</option>
                        <option value="rare">Rare</option>
                        <option value="epic">Epic</option>
                        <option value="legendary">Legendary</option>
                        <option value="mythic">Mythic</option>
                        <option value="exclusive">Exclusive</option>
                    </select>
                </div>
            </div>

            {/* Store Grid */}
            <div className="max-w-7xl mx-auto px-4 pb-8">
                {filteredCosmetics.length === 0 ? (
                    <div className="text-center py-16">
                        <ShoppingCart size={48} className="mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                            {searchQuery ? 'Sonuç bulunamadı' : 'Tüm kozmetikler satın alındı!'}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                            {searchQuery ? 'Farklı bir arama deneyin' : 'Yeni kozmetikler için takipte kalın'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        <AnimatePresence mode="popLayout">
                            {filteredCosmetics.map((cosmetic, index) => (
                                <StoreItemCard
                                    key={cosmetic.id}
                                    cosmetic={cosmetic}
                                    index={index}
                                    userTier={userTier}
                                    discountedPrice={getDiscountedPrice(cosmetic.coinPrice)}
                                    canPurchase={canPurchase(cosmetic)}
                                    onClick={() => setSelectedItem(cosmetic)}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* Purchase Modal */}
            <AnimatePresence>
                {selectedItem && (
                    <PurchaseModal
                        cosmetic={selectedItem}
                        discountedPrice={getDiscountedPrice(selectedItem.coinPrice)}
                        userCoins={coins}
                        canPurchase={canPurchase(selectedItem)}
                        purchaseSuccess={purchaseSuccess}
                        onPurchase={() => handlePurchase(selectedItem)}
                        onClose={() => setSelectedItem(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// ─── STORE ITEM CARD ───
interface StoreItemCardProps {
    cosmetic: Cosmetic;
    index: number;
    userTier: string;
    discountedPrice: number;
    canPurchase: boolean;
    onClick: () => void;
}

const StoreItemCard: React.FC<StoreItemCardProps> = ({
    cosmetic,
    index,
    userTier,
    discountedPrice,
    canPurchase,
    onClick
}) => {
    const rarityColor = RARITY_COLORS[cosmetic.rarity];
    const hasDiscount = discountedPrice < cosmetic.coinPrice;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.03 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            onClick={onClick}
            className={`
        relative p-4 rounded-2xl cursor-pointer transition-all
        bg-surface/50 border-2 hover:border-primary/50
        ${cosmetic.rarity === 'exclusive' ? 'rarity-exclusive' : ''}
        ${cosmetic.rarity === 'mythic' ? 'rarity-mythic' : ''}
      `}
            style={{
                borderColor: cosmetic.rarity !== 'exclusive' && cosmetic.rarity !== 'mythic'
                    ? rarityColor.border
                    : undefined,
                boxShadow: `0 4px 20px ${rarityColor.glow}`
            }}
        >
            {/* Limited Badge */}
            {cosmetic.isLimited && (
                <div className="absolute -top-2 -right-2 bg-error text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                    Sınırlı
                </div>
            )}

            {/* Discount Badge */}
            {hasDiscount && (
                <div className="absolute -top-2 -left-2 bg-success text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                    -{Math.round((1 - discountedPrice / cosmetic.coinPrice) * 100)}%
                </div>
            )}

            {/* Preview */}
            <div className="flex justify-center mb-3 h-16">
                {cosmetic.type === 'profile_frame' ? (
                    <FramePreview frame={cosmetic as ProfileFrame} size={56} />
                ) : (
                    <div
                        className="w-14 h-14 rounded-lg flex items-center justify-center text-2xl"
                        style={{ background: `linear-gradient(135deg, ${rarityColor.border}40, transparent)` }}
                    >
                        {cosmetic.type === 'banner' ? '🖼' : cosmetic.type === 'card_effect' ? '✨' : '📛'}
                    </div>
                )}
            </div>

            {/* Name */}
            <h4 className="font-semibold text-sm text-foreground text-center truncate">
                {cosmetic.name}
            </h4>

            {/* Rarity */}
            <p
                className="text-xs text-center capitalize mt-1"
                style={{ color: rarityColor.text }}
            >
                {cosmetic.rarity}
            </p>

            {/* Price */}
            <div className="mt-3 flex justify-center">
                <CoinPrice
                    amount={discountedPrice}
                    originalAmount={hasDiscount ? cosmetic.coinPrice : undefined}
                    size="sm"
                />
            </div>

            {/* Tier Lock */}
            {cosmetic.requiredTier && (
                <div className="mt-2 flex justify-center">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Crown size={10} />
                        {cosmetic.requiredTier.replace('_', ' ')}
                    </span>
                </div>
            )}
        </motion.div>
    );
};

// ─── PURCHASE MODAL ───
interface PurchaseModalProps {
    cosmetic: Cosmetic;
    discountedPrice: number;
    userCoins: number;
    canPurchase: boolean;
    purchaseSuccess: boolean;
    onPurchase: () => void;
    onClose: () => void;
}

const PurchaseModal: React.FC<PurchaseModalProps> = ({
    cosmetic,
    discountedPrice,
    userCoins,
    canPurchase,
    purchaseSuccess,
    onPurchase,
    onClose
}) => {
    const rarityColor = RARITY_COLORS[cosmetic.rarity];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-surface rounded-2xl border border-border shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div
                    className="p-6 text-center relative"
                    style={{
                        background: `linear-gradient(180deg, ${rarityColor.border}20 0%, transparent 100%)`
                    }}
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <X size={20} />
                    </button>

                    {/* Preview */}
                    <div className="flex justify-center mb-4">
                        {cosmetic.type === 'profile_frame' ? (
                            <FramePreview frame={cosmetic as ProfileFrame} size={96} showRarityGlow />
                        ) : (
                            <div
                                className="w-24 h-24 rounded-xl flex items-center justify-center text-4xl"
                                style={{
                                    background: `linear-gradient(135deg, ${rarityColor.border}40, transparent)`,
                                    boxShadow: `0 0 30px ${rarityColor.glow}`
                                }}
                            >
                                {cosmetic.type === 'banner' ? '🖼' : cosmetic.type === 'card_effect' ? '✨' : '📛'}
                            </div>
                        )}
                    </div>

                    <h2 className="text-xl font-bold text-foreground">{cosmetic.name}</h2>
                    <p className="text-sm capitalize mt-1" style={{ color: rarityColor.text }}>
                        {cosmetic.rarity} {cosmetic.type.replace('_', ' ')}
                    </p>

                    {cosmetic.description && (
                        <p className="text-muted-foreground text-sm mt-3">
                            {cosmetic.description}
                        </p>
                    )}
                </div>

                {/* Purchase Section */}
                <div className="p-6 border-t border-border">
                    {purchaseSuccess ? (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-center py-4"
                        >
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/20 flex items-center justify-center">
                                <Check size={32} className="text-success" />
                            </div>
                            <h3 className="text-lg font-semibold text-success">Satın Alındı!</h3>
                            <p className="text-muted-foreground text-sm mt-1">
                                Kozmetik envanterine eklendi
                            </p>
                        </motion.div>
                    ) : (
                        <>
                            {/* Balance Info */}
                            <div className="flex items-center justify-between mb-4 p-3 bg-background rounded-xl">
                                <span className="text-muted-foreground text-sm">Bakiyen</span>
                                <CoinBalance size="md" />
                            </div>

                            {/* Price Breakdown */}
                            <div className="space-y-2 mb-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Fiyat</span>
                                    <CoinPrice amount={discountedPrice} originalAmount={cosmetic.coinPrice} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Yeni bakiye</span>
                                    <span className={`font-semibold ${userCoins >= discountedPrice ? 'text-foreground' : 'text-error'}`}>
                                        🪙 {userCoins - discountedPrice}
                                    </span>
                                </div>
                            </div>

                            {/* Purchase Button */}
                            <button
                                onClick={onPurchase}
                                disabled={!canPurchase}
                                className={`
                  w-full py-3 rounded-xl font-semibold text-white transition-all
                  flex items-center justify-center gap-2
                  ${canPurchase
                                        ? 'bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25'
                                        : 'bg-muted-foreground/50 cursor-not-allowed'}
                `}
                            >
                                <ShoppingCart size={18} />
                                {canPurchase ? 'Satın Al' : userCoins < discountedPrice ? 'Yetersiz Bakiye' : 'Satın Alınamaz'}
                            </button>

                            {!canPurchase && cosmetic.requiredTier && (
                                <p className="text-center text-xs text-muted-foreground mt-3">
                                    Bu kozmetik için {cosmetic.requiredTier.replace('_', ' ')} üyeliği gerekli
                                </p>
                            )}
                        </>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default StorePage;
