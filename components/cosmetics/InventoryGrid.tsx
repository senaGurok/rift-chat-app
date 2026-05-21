// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 📦 INVENTORY GRID
// Grid display for user's cosmetic inventory
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Grid3X3, List, Filter, Package } from 'lucide-react';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';
import { FramePreviewCard } from './FramePreview';
import type { CosmeticType, RarityLevel, ProfileFrame, Banner, CardEffect, NameEffect } from '../../types/cosmetics';
import { RARITY_COLORS } from '../../types/cosmetics';

interface InventoryGridProps {
    onItemClick?: (cosmetic: ProfileFrame | Banner | CardEffect | NameEffect) => void;
    className?: string;
}

const TABS = [
    { id: 'all', label: 'Tümü', icon: Package },
    { id: 'profile_frame', label: 'Çerçeveler', icon: null },
    { id: 'banner', label: 'Bannerlar', icon: null },
    { id: 'card_effect', label: 'Kart Efektleri', icon: null },
    { id: 'name_effect', label: 'İsim Efektleri', icon: null },
] as const;

const InventoryGrid: React.FC<InventoryGridProps> = ({ onItemClick, className = '' }) => {
    const { inventory, equipped, frames, banners, cardEffects, nameEffects, equipCosmetic, getFrameById, getBannerById, getCardEffectById, getNameEffectById } = useCosmeticsStore();

    const [activeTab, setActiveTab] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [rarityFilter, setRarityFilter] = useState<RarityLevel | 'all'>('all');

    // Get owned cosmetics with details
    const ownedCosmetics = useMemo(() => {
        return inventory.map(item => {
            const cosmetic = getFrameById(item.cosmeticId) ||
                getBannerById(item.cosmeticId) ||
                getCardEffectById(item.cosmeticId) ||
                getNameEffectById(item.cosmeticId);
            return { ...item, cosmetic };
        }).filter(item => item.cosmetic);
    }, [inventory, getFrameById, getBannerById, getCardEffectById, getNameEffectById]);

    // Filter cosmetics
    const filteredCosmetics = useMemo(() => {
        let items = ownedCosmetics;

        // Tab filter
        if (activeTab !== 'all') {
            items = items.filter(item => item.cosmetic?.type === activeTab);
        }

        // Rarity filter
        if (rarityFilter !== 'all') {
            items = items.filter(item => item.cosmetic?.rarity === rarityFilter);
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            items = items.filter(item =>
                item.cosmetic?.name.toLowerCase().includes(query) ||
                item.cosmetic?.description?.toLowerCase().includes(query)
            );
        }

        return items;
    }, [ownedCosmetics, activeTab, rarityFilter, searchQuery]);

    const isEquipped = (type: CosmeticType, id: string): boolean => {
        switch (type) {
            case 'profile_frame': return equipped?.profileFrameId === id;
            case 'banner': return equipped?.bannerId === id;
            case 'card_effect': return equipped?.cardEffectId === id;
            case 'name_effect': return equipped?.nameEffectId === id;
            default: return false;
        }
    };

    const handleEquip = (cosmetic: ProfileFrame | Banner | CardEffect | NameEffect) => {
        equipCosmetic(cosmetic.type, cosmetic.id);
    };

    if (inventory.length === 0) {
        return (
            <div className={`flex flex-col items-center justify-center py-16 ${className}`}>
                <Package size={48} className="text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Envanterin Boş</h3>
                <p className="text-muted-foreground text-sm text-center max-w-xs">
                    Henüz hiç kozmetiğin yok. Mağazadan yeni kozmetikler satın alabilirsin!
                </p>
            </div>
        );
    }

    return (
        <div className={className}>
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                {/* Search */}
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Kozmetik ara..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-lg text-sm
                       focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                    {/* Rarity Filter */}
                    <select
                        value={rarityFilter}
                        onChange={(e) => setRarityFilter(e.target.value as RarityLevel | 'all')}
                        className="px-3 py-2 bg-surface border border-border rounded-lg text-sm
                       focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    >
                        <option value="all">Tüm Nadirlikler</option>
                        {Object.entries(RARITY_COLORS).map(([rarity, colors]) => (
                            <option key={rarity} value={rarity} style={{ color: colors.text }}>
                                {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                            </option>
                        ))}
                    </select>

                    {/* View Toggle */}
                    <div className="flex items-center bg-surface border border-border rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                        >
                            <Grid3X3 size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                        >
                            <List size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                       ${activeTab === tab.id
                                ? 'bg-primary text-white'
                                : 'bg-surface/50 text-muted-foreground hover:bg-surface'}`}
                    >
                        {tab.label}
                        {tab.id !== 'all' && (
                            <span className="ml-2 text-xs opacity-75">
                                ({ownedCosmetics.filter(i => i.cosmetic?.type === tab.id).length})
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className={`grid gap-4 ${viewMode === 'grid'
                ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                : 'grid-cols-1'}`}
            >
                <AnimatePresence mode="popLayout">
                    {filteredCosmetics.map((item, index) => {
                        const cosmetic = item.cosmetic!;
                        const equipped = isEquipped(cosmetic.type, cosmetic.id);

                        if (cosmetic.type === 'profile_frame') {
                            return (
                                <FramePreviewCard
                                    key={cosmetic.id}
                                    frame={cosmetic as ProfileFrame}
                                    isOwned={true}
                                    isEquipped={equipped}
                                    onClick={() => handleEquip(cosmetic)}
                                    onPreview={() => onItemClick?.(cosmetic)}
                                />
                            );
                        }

                        // Generic cosmetic card for other types
                        return (
                            <motion.div
                                key={cosmetic.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.02 }}
                                onClick={() => handleEquip(cosmetic)}
                                className={`inventory-item p-4 bg-surface/50 border-2 cursor-pointer
                           ${equipped ? 'equipped' : ''}`}
                                style={{
                                    borderColor: RARITY_COLORS[cosmetic.rarity].border,
                                    boxShadow: `0 0 10px ${RARITY_COLORS[cosmetic.rarity].glow}`
                                }}
                            >
                                <div className="text-center">
                                    <h4 className="font-semibold text-sm text-foreground truncate">
                                        {cosmetic.name}
                                    </h4>
                                    <p
                                        className="text-xs capitalize mt-1"
                                        style={{ color: RARITY_COLORS[cosmetic.rarity].text }}
                                    >
                                        {cosmetic.rarity}
                                    </p>
                                    {equipped && (
                                        <span className="text-xs text-success font-medium mt-2 block">
                                            ✓ Kullanılıyor
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* Empty state for filters */}
            {filteredCosmetics.length === 0 && inventory.length > 0 && (
                <div className="text-center py-12">
                    <Filter size={32} className="mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">Bu filtrelere uygun kozmetik bulunamadı</p>
                </div>
            )}
        </div>
    );
};

export default InventoryGrid;
