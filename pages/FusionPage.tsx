// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🔮 FUSION PAGE
// Cosmetic crafting and upgrade center
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, ArrowLeft, Zap, Gem } from 'lucide-react';
import { FusionPanel, CoinBalance } from '../components/cosmetics';
import { useCosmeticsStore } from '../stores/useCosmeticsStore';
import { UPGRADE_MATERIALS, MATERIALS_BY_ID } from '../data/cosmetics/upgrades';

interface FusionPageProps {
    onBack?: () => void;
}

type TabType = 'fusion' | 'upgrade' | 'materials';

const FusionPage: React.FC<FusionPageProps> = ({ onBack }) => {
    const { coins, inventory } = useCosmeticsStore();
    const [activeTab, setActiveTab] = useState<TabType>('fusion');

    const handleFusionComplete = (success: boolean, resultId?: string) => {
        console.log('Fusion result:', success, resultId);
    };

    return (
        <div className="flex-1 flex flex-col bg-background overflow-hidden">
            {/* Header */}
            <div className="shrink-0 p-6 border-b border-border bg-surface/50">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="p-2 hover:bg-white/5 rounded-xl transition-colors"
                            >
                                <ArrowLeft size={20} className="text-muted-foreground" />
                            </button>
                        )}
                        <div className="p-3 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl">
                            <Sparkles className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Kozmetik Atölyesi</h1>
                            <p className="text-muted-foreground text-sm">Birleştir, yükselt, güçlendir!</p>
                        </div>
                    </div>

                    <CoinBalance showAdd />
                </div>
            </div>

            {/* Tabs */}
            <div className="shrink-0 px-6 pt-4">
                <div className="max-w-6xl mx-auto flex gap-2">
                    <TabButton
                        active={activeTab === 'fusion'}
                        onClick={() => setActiveTab('fusion')}
                        icon={<Sparkles size={18} />}
                        label="Birleştirme"
                    />
                    <TabButton
                        active={activeTab === 'upgrade'}
                        onClick={() => setActiveTab('upgrade')}
                        icon={<TrendingUp size={18} />}
                        label="Yükseltme"
                    />
                    <TabButton
                        active={activeTab === 'materials'}
                        onClick={() => setActiveTab('materials')}
                        icon={<Gem size={18} />}
                        label="Malzemeler"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatePresence mode="wait">
                        {activeTab === 'fusion' && (
                            <motion.div
                                key="fusion"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <FusionPanel onFusionComplete={handleFusionComplete} />
                            </motion.div>
                        )}

                        {activeTab === 'upgrade' && (
                            <motion.div
                                key="upgrade"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <div className="bg-surface/50 rounded-2xl p-6">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-green-500/10 rounded-xl">
                                            <TrendingUp className="text-green-400" size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">Kozmetik Yükseltme</h2>
                                            <p className="text-sm text-muted-foreground">Kozmetiklerini güçlendirerek özel efektler aç</p>
                                        </div>
                                    </div>

                                    {/* Upgrade Level Preview */}
                                    <div className="grid grid-cols-5 gap-4 mb-8">
                                        {['base', 'enhanced', 'superior', 'legendary', 'mythic'].map((level, i) => (
                                            <div
                                                key={level}
                                                className="text-center p-4 rounded-xl bg-muted/30 border border-border"
                                            >
                                                <div className="text-3xl mb-2">
                                                    {['⭐', '✨', '💎', '👑', '🔥'][i]}
                                                </div>
                                                <p className="font-bold text-foreground text-sm capitalize">{level}</p>
                                                <p className="text-xs text-muted-foreground">Seviye {i + 1}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Select Cosmetic to Upgrade */}
                                    <div className="text-center py-12 text-muted-foreground">
                                        <Zap size={48} className="mx-auto mb-4 opacity-30" />
                                        <p className="text-lg font-medium">Yükseltme Sistemi</p>
                                        <p className="text-sm">Envanterinden bir kozmetik seç ve yükselt</p>
                                        <p className="text-xs mt-2 text-primary">Yakında aktif olacak...</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'materials' && (
                            <motion.div
                                key="materials"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <div className="bg-surface/50 rounded-2xl p-6">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-amber-500/10 rounded-xl">
                                            <Gem className="text-amber-400" size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">Malzemelerim</h2>
                                            <p className="text-sm text-muted-foreground">Birleştirme ve yükseltme için kullanılan malzemeler</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                        {UPGRADE_MATERIALS.map(material => (
                                            <div
                                                key={material.id}
                                                className="p-4 rounded-xl bg-muted/30 border border-border hover:border-primary/50 transition-colors"
                                            >
                                                <div className="text-4xl text-center mb-3">{material.icon}</div>
                                                <h4 className="font-bold text-foreground text-sm text-center">{material.name}</h4>
                                                <p className="text-xs text-muted-foreground text-center mt-1 line-clamp-2">
                                                    {material.description}
                                                </p>
                                                <div className="mt-3 text-center">
                                                    <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-lg">
                                                        x0
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* How to get materials */}
                                    <div className="mt-8 p-4 bg-muted/20 rounded-xl border border-border">
                                        <h4 className="font-bold text-foreground mb-3">Malzeme Kazanma Yolları</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <span>📅</span> Günlük ödüller
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <span>🏆</span> Başarımlar
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <span>🎁</span> Mystery Box
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <span>🎖️</span> Battle Pass
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

// ─── TAB BUTTON ───
interface TabButtonProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label }) => (
    <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={`
      px-5 py-3 rounded-xl font-medium flex items-center gap-2 transition-colors
      ${active
                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                : 'bg-surface hover:bg-muted text-foreground'}
    `}
    >
        {icon}
        {label}
    </motion.button>
);

export default FusionPage;
