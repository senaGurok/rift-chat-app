// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 📦 INVENTORY PAGE
// User's cosmetic inventory with equip functionality
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Settings, Palette, ShoppingCart } from 'lucide-react';
import { useCosmeticsStore } from '../stores/useCosmeticsStore';
import { TierBadge, CoinBalance, InventoryGrid, FramePreview } from '../components/cosmetics';
import type { ProfileFrame } from '../types/cosmetics';

const InventoryPage: React.FC = () => {
    const {
        userTier, inventory, equipped,
        getEquippedFrame, getEquippedBanner, getEquippedCardEffect, getEquippedNameEffect
    } = useCosmeticsStore();

    const [activeTab, setActiveTab] = useState<'inventory' | 'equipped'>('inventory');

    const equippedFrame = getEquippedFrame();
    const equippedBanner = getEquippedBanner();
    const equippedCardEffect = getEquippedCardEffect();
    const equippedNameEffect = getEquippedNameEffect();

    const equippedCount = [equippedFrame, equippedBanner, equippedCardEffect, equippedNameEffect]
        .filter(Boolean).length;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-surface/50 border-b border-border">
                <div className="max-w-6xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <Package className="text-primary" />
                                Envanter
                            </h1>
                            <p className="text-muted-foreground text-sm mt-1">
                                {inventory.length} kozmetik • {equippedCount} aktif
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <TierBadge tier={userTier} size="md" />
                            <CoinBalance size="md" />
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('inventory')}
                            className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all
                ${activeTab === 'inventory'
                                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                    : 'bg-background text-muted-foreground hover:text-foreground'}
              `}
                        >
                            <Package size={18} />
                            Tüm Kozmetikler
                            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                                {inventory.length}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab('equipped')}
                            className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all
                ${activeTab === 'equipped'
                                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                    : 'bg-background text-muted-foreground hover:text-foreground'}
              `}
                        >
                            <Palette size={18} />
                            Aktif Kozmetikler
                            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                                {equippedCount}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-4 py-6">
                {activeTab === 'inventory' ? (
                    <InventoryGrid />
                ) : (
                    <EquippedSection
                        frame={equippedFrame}
                        banner={equippedBanner}
                        cardEffect={equippedCardEffect}
                        nameEffect={equippedNameEffect}
                    />
                )}
            </div>

            {/* Empty State - Shop Link */}
            {inventory.length === 0 && (
                <div className="max-w-6xl mx-auto px-4 pb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-2xl p-6 border border-primary/20"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-1">
                                    Kozmetik koleksiyonunu başlat!
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Mağazadan premium kozmetikler satın alarak profilini özelleştir
                                </p>
                            </div>
                            <a
                                href="/store"
                                className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold
                         hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
                            >
                                <ShoppingCart size={18} />
                                Mağazaya Git
                            </a>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

// ─── EQUIPPED SECTION ───
interface EquippedSectionProps {
    frame?: ProfileFrame;
    banner?: any;
    cardEffect?: any;
    nameEffect?: any;
}

const EquippedSection: React.FC<EquippedSectionProps> = ({
    frame, banner, cardEffect, nameEffect
}) => {
    const slots = [
        {
            label: 'Profil Çerçevesi',
            icon: '🖼',
            equipped: frame,
            preview: frame ? <FramePreview frame={frame} size={64} /> : null
        },
        {
            label: 'Banner',
            icon: '🎨',
            equipped: banner,
            preview: null
        },
        {
            label: 'Kart Efekti',
            icon: '✨',
            equipped: cardEffect,
            preview: null
        },
        {
            label: 'İsim Efekti',
            icon: '📛',
            equipped: nameEffect,
            preview: null
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {slots.map((slot, index) => (
                <motion.div
                    key={slot.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-surface/50 border border-border rounded-2xl p-6"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <span className="text-xl">{slot.icon}</span>
                            {slot.label}
                        </h3>
                        {slot.equipped && (
                            <span className="text-xs text-success font-medium bg-success/10 px-2 py-1 rounded-full">
                                Aktif
                            </span>
                        )}
                    </div>

                    {slot.equipped ? (
                        <div className="flex items-center gap-4">
                            {slot.preview && (
                                <div className="flex-shrink-0">
                                    {slot.preview}
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-foreground truncate">
                                    {slot.equipped.name}
                                </p>
                                <p className="text-sm text-muted-foreground capitalize">
                                    {slot.equipped.rarity}
                                </p>
                            </div>
                            <button className="p-2 rounded-lg hover:bg-background transition-colors">
                                <Settings size={18} className="text-muted-foreground" />
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-muted-foreground text-sm">
                                Henüz seçilmedi
                            </p>
                            <button className="mt-2 text-primary text-sm font-medium hover:underline">
                                Seç →
                            </button>
                        </div>
                    )}
                </motion.div>
            ))}
        </div>
    );
};

export default InventoryPage;
