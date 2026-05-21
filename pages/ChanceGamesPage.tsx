// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🎰 CHANCE GAMES PAGE
// Mystery Box and Wheel of Fortune combined page
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, RotateCcw, Gift, Sparkles, Crown, ArrowLeft } from 'lucide-react';
import { MysteryBoxGrid, WheelOfFortune, CoinBalance } from '../components/cosmetics';
import { useCosmeticsStore } from '../stores/useCosmeticsStore';

interface ChanceGamesPageProps {
    onBack?: () => void;
}

type TabType = 'mystery_box' | 'wheel';

const ChanceGamesPage: React.FC<ChanceGamesPageProps> = ({ onBack }) => {
    const { coins } = useCosmeticsStore();
    const [activeTab, setActiveTab] = useState<TabType>('mystery_box');
    const [recentWins, setRecentWins] = useState<string[]>([]);

    const handleMysteryBoxOpen = (boxId: string, resultId: string) => {
        setRecentWins(prev => [`🎁 ${boxId} → ${resultId}`, ...prev.slice(0, 4)]);
    };

    const handleWheelSpin = (result: any) => {
        setRecentWins(prev => [`🎡 ${result.name}`, ...prev.slice(0, 4)]);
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
                        <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl">
                            <Gift className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Şans Oyunları</h1>
                            <p className="text-muted-foreground text-sm">Kutu aç, çark çevir, ödüller kazan!</p>
                        </div>
                    </div>

                    <CoinBalance showAdd />
                </div>
            </div>

            {/* Tabs */}
            <div className="shrink-0 px-6 pt-4">
                <div className="max-w-6xl mx-auto flex gap-2">
                    <TabButton
                        active={activeTab === 'mystery_box'}
                        onClick={() => setActiveTab('mystery_box')}
                        icon={<Package size={18} />}
                        label="Gizemli Kutular"
                    />
                    <TabButton
                        active={activeTab === 'wheel'}
                        onClick={() => setActiveTab('wheel')}
                        icon={<RotateCcw size={18} />}
                        label="Şans Çarkı"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatePresence mode="wait">
                        {activeTab === 'mystery_box' && (
                            <motion.div
                                key="mystery_box"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <div className="mb-8">
                                    <h2 className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
                                        <Package className="text-purple-400" size={24} />
                                        Gizemli Kutular
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Her kutuda farklı nadir kozmetikler! Şansını dene ve eşsiz ödüller kazan.
                                    </p>
                                </div>

                                <MysteryBoxGrid onOpen={handleMysteryBoxOpen} />

                                {/* Info Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                                    <InfoCard
                                        icon="🎁"
                                        title="Garantili Ödüller"
                                        description="Her kutu en az bir kozmetik içerir"
                                    />
                                    <InfoCard
                                        icon="✨"
                                        title="Nadir Şans"
                                        description="Yüksek tier kutuların nadir ödül şansı yüksek"
                                    />
                                    <InfoCard
                                        icon="👑"
                                        title="Özel Kozmetikler"
                                        description="Sadece kutudan çıkan özel itemler"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'wheel' && (
                            <motion.div
                                key="wheel"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="flex flex-col items-center"
                            >
                                <div className="text-center mb-8">
                                    <h2 className="text-xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                                        <RotateCcw className="text-amber-400" size={24} />
                                        Şans Çarkı
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Günlük ücretsiz çevirme hakkınla ödüller kazan!
                                    </p>
                                </div>

                                <WheelOfFortune
                                    freeSpinsRemaining={1}
                                    onSpin={handleWheelSpin}
                                />

                                {/* Wheel Info */}
                                <div className="grid grid-cols-2 gap-4 mt-8 max-w-xl">
                                    <InfoCard
                                        icon="🎰"
                                        title="Jackpot"
                                        description="1000 Coin büyük ödül!"
                                    />
                                    <InfoCard
                                        icon="🔄"
                                        title="Tekrar Çevir"
                                        description="Ekstra çevirme hakkı kazanabilirsin"
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Recent Wins (if any) */}
            {recentWins.length > 0 && (
                <div className="shrink-0 p-4 border-t border-border bg-surface/30">
                    <div className="max-w-6xl mx-auto">
                        <p className="text-xs text-muted-foreground mb-2 font-medium">Son Kazanımlar</p>
                        <div className="flex gap-2 overflow-x-auto">
                            {recentWins.map((win, i) => (
                                <span
                                    key={i}
                                    className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-lg whitespace-nowrap"
                                >
                                    {win}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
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

// ─── INFO CARD ───
interface InfoCardProps {
    icon: string;
    title: string;
    description: string;
}

const InfoCard: React.FC<InfoCardProps> = ({ icon, title, description }) => (
    <div className="p-4 bg-surface/50 rounded-xl border border-border">
        <span className="text-2xl">{icon}</span>
        <h4 className="font-bold text-foreground mt-2">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
    </div>
);

export default ChanceGamesPage;
