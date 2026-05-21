// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 👑 MEMBERSHIP PAGE
// Premium tier comparison and upgrade UI
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Check, Star, Sparkles, Zap, Gift, Shield, Clock } from 'lucide-react';
import { useCosmeticsStore } from '../stores/useCosmeticsStore';
import { TierBadge, CoinBalance } from '../components/cosmetics';
import { MEMBERSHIP_TIERS, type MembershipTier, type TierConfig } from '../types/cosmetics';

const MembershipPage: React.FC = () => {
    const { userTier, setUserTier } = useCosmeticsStore();
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [selectedTier, setSelectedTier] = useState<TierConfig | null>(null);

    const currentTierIndex = MEMBERSHIP_TIERS.findIndex(t => t.id === userTier);

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-purple-500/5 to-transparent">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

                <div className="relative max-w-6xl mx-auto px-4 py-12 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Crown className="w-16 h-16 mx-auto text-primary mb-4" />
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                            Rift Premium Üyelikleri
                        </h1>
                        <p className="text-muted-foreground max-w-xl mx-auto mb-6">
                            Profilini öne çıkar, özel kozmetiklerin kilidini aç ve daha fazla Rift Coin kazan
                        </p>

                        {/* Current Tier */}
                        <div className="inline-flex items-center gap-3 bg-surface/50 border border-border rounded-2xl px-6 py-3">
                            <span className="text-muted-foreground text-sm">Mevcut üyeliğin:</span>
                            <TierBadge tier={userTier} size="lg" />
                        </div>
                    </motion.div>

                    {/* Billing Toggle */}
                    <div className="flex justify-center mt-8">
                        <div className="bg-surface border border-border rounded-xl p-1 inline-flex">
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${billingCycle === 'monthly'
                                        ? 'bg-primary text-white shadow-lg'
                                        : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Aylık
                            </button>
                            <button
                                onClick={() => setBillingCycle('yearly')}
                                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${billingCycle === 'yearly'
                                        ? 'bg-primary text-white shadow-lg'
                                        : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Yıllık
                                <span className="bg-success/20 text-success text-xs px-2 py-0.5 rounded-full">
                                    2 ay ücretsiz
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tier Cards */}
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {MEMBERSHIP_TIERS.map((tier, index) => (
                        <TierCard
                            key={tier.id}
                            tier={tier}
                            index={index}
                            isCurrentTier={tier.id === userTier}
                            isUpgrade={index > currentTierIndex}
                            billingCycle={billingCycle}
                            onSelect={() => setSelectedTier(tier)}
                        />
                    ))}
                </div>
            </div>

            {/* Benefits Comparison */}
            <div className="max-w-6xl mx-auto px-4 pb-12">
                <h2 className="text-2xl font-bold text-foreground text-center mb-8">
                    Tüm Özellikler Karşılaştırması
                </h2>
                <BenefitsTable tiers={MEMBERSHIP_TIERS} currentTier={userTier} />
            </div>

            {/* Upgrade Modal */}
            <AnimatePresence>
                {selectedTier && selectedTier.id !== 'free' && (
                    <UpgradeModal
                        tier={selectedTier}
                        billingCycle={billingCycle}
                        onConfirm={() => {
                            setUserTier(selectedTier.id);
                            setSelectedTier(null);
                        }}
                        onClose={() => setSelectedTier(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// ─── TIER CARD ───
interface TierCardProps {
    tier: TierConfig;
    index: number;
    isCurrentTier: boolean;
    isUpgrade: boolean;
    billingCycle: 'monthly' | 'yearly';
    onSelect: () => void;
}

const TierCard: React.FC<TierCardProps> = ({
    tier,
    index,
    isCurrentTier,
    isUpgrade,
    billingCycle,
    onSelect
}) => {
    const price = billingCycle === 'monthly' ? tier.price.monthly : tier.price.yearly;
    const monthlyPrice = billingCycle === 'yearly' ? Math.floor(tier.price.yearly / 12) : tier.price.monthly;

    const isPopular = tier.id === 'rift_pro';
    const isFree = tier.id === 'free';

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
        relative rounded-2xl border-2 overflow-hidden transition-all
        ${isCurrentTier ? 'border-primary shadow-lg shadow-primary/20' : 'border-border hover:border-primary/50'}
        ${isPopular ? 'md:-mt-4 md:mb-4' : ''}
      `}
        >
            {/* Popular Badge */}
            {isPopular && (
                <div className="bg-primary text-white text-xs font-semibold py-1.5 text-center">
                    En Popüler
                </div>
            )}

            {/* Current Tier Badge */}
            {isCurrentTier && (
                <div className="absolute top-3 right-3">
                    <span className="bg-success/20 text-success text-xs font-semibold px-2 py-1 rounded-full">
                        Mevcut
                    </span>
                </div>
            )}

            <div className="p-6">
                {/* Tier Icon & Name */}
                <div className="text-center mb-6">
                    <div
                        className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-3"
                        style={{ background: tier.color.gradient }}
                    >
                        {tier.icon}
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{tier.name}</h3>
                    <p className="text-muted-foreground text-sm mt-1">{tier.tagline}</p>
                </div>

                {/* Price */}
                <div className="text-center mb-6">
                    {isFree ? (
                        <div className="text-3xl font-bold text-foreground">Ücretsiz</div>
                    ) : (
                        <>
                            <div className="flex items-baseline justify-center gap-1">
                                <span className="text-3xl font-bold text-foreground">₺{monthlyPrice}</span>
                                <span className="text-muted-foreground">/ay</span>
                            </div>
                            {billingCycle === 'yearly' && (
                                <p className="text-sm text-muted-foreground mt-1">
                                    ₺{price} yıllık faturalandırılır
                                </p>
                            )}
                        </>
                    )}
                </div>

                {/* Benefits */}
                <ul className="space-y-3 mb-6">
                    {tier.benefits.slice(0, 5).map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                            <Check size={16} className="text-success mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{benefit.description}</span>
                        </li>
                    ))}
                </ul>

                {/* Action Button */}
                <button
                    onClick={onSelect}
                    disabled={isCurrentTier}
                    className={`
            w-full py-3 rounded-xl font-semibold transition-all
            ${isCurrentTier
                            ? 'bg-muted text-muted-foreground cursor-not-allowed'
                            : isUpgrade
                                ? 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25'
                                : 'bg-surface border border-border text-foreground hover:bg-muted'}
          `}
                >
                    {isCurrentTier ? 'Mevcut Plan' : isUpgrade ? 'Yükselt' : 'Seç'}
                </button>
            </div>
        </motion.div>
    );
};

// ─── BENEFITS TABLE ───
interface BenefitsTableProps {
    tiers: TierConfig[];
    currentTier: MembershipTier;
}

const BenefitsTable: React.FC<BenefitsTableProps> = ({ tiers, currentTier }) => {
    const benefits = [
        { key: 'daily_coins', label: 'Günlük Coin' },
        { key: 'cosmetic_slots', label: 'Kozmetik Slotları' },
        { key: 'inventory_size', label: 'Envanter Boyutu' },
        { key: 'badge_slots', label: 'Rozet Gösterimi' },
        { key: 'store_discount', label: 'Mağaza İndirimi' },
        { key: 'custom_status', label: 'Özel Durum' },
        { key: 'animated_avatar', label: 'Animasyonlu Avatar' },
        { key: 'exclusive_cosmetics', label: 'Özel Kozmetikler' },
        { key: 'priority_support', label: 'Öncelikli Destek' },
        { key: 'rainbow_name', label: 'Gökkuşağı İsim' },
        { key: 'monthly_gift', label: 'Aylık Hediye' }
    ];

    const getBenefitValue = (tier: TierConfig, key: string) => {
        const benefit = tier.benefits.find(b => b.type === key);
        if (!benefit) return null;

        if (typeof benefit.value === 'boolean') {
            return benefit.value ? <Check size={18} className="text-success" /> : <span className="text-muted-foreground">—</span>;
        }
        if (benefit.value === Infinity) return '∞';
        if (key === 'store_discount') return `%${benefit.value}`;
        return benefit.value;
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-border">
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground">Özellik</th>
                        {tiers.map(tier => (
                            <th
                                key={tier.id}
                                className={`text-center py-4 px-4 font-medium ${tier.id === currentTier ? 'text-primary' : 'text-foreground'}`}
                            >
                                <div className="flex flex-col items-center gap-1">
                                    <span className="text-xl">{tier.icon}</span>
                                    <span className="text-sm">{tier.name}</span>
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {benefits.map(benefit => (
                        <tr key={benefit.key} className="border-b border-border/50">
                            <td className="py-4 px-4 text-sm text-foreground">{benefit.label}</td>
                            {tiers.map(tier => (
                                <td
                                    key={tier.id}
                                    className={`text-center py-4 px-4 ${tier.id === currentTier ? 'bg-primary/5' : ''}`}
                                >
                                    <span className="text-sm font-medium">
                                        {getBenefitValue(tier, benefit.key) || <span className="text-muted-foreground">—</span>}
                                    </span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// ─── UPGRADE MODAL ───
interface UpgradeModalProps {
    tier: TierConfig;
    billingCycle: 'monthly' | 'yearly';
    onConfirm: () => void;
    onClose: () => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ tier, billingCycle, onConfirm, onClose }) => {
    const price = billingCycle === 'monthly' ? tier.price.monthly : tier.price.yearly;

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
                <div
                    className="p-8 text-center"
                    style={{ background: `linear-gradient(180deg, ${tier.color.primary}20 0%, transparent 100%)` }}
                >
                    <div
                        className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-4xl mb-4"
                        style={{ background: tier.color.gradient }}
                    >
                        {tier.icon}
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">{tier.name}'a Yükselt</h2>
                    <p className="text-muted-foreground mt-2">{tier.tagline}</p>
                </div>

                <div className="p-6">
                    <div className="bg-background rounded-xl p-4 mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-muted-foreground">{billingCycle === 'monthly' ? 'Aylık' : 'Yıllık'} Ödeme</span>
                            <span className="text-xl font-bold text-foreground">₺{price}</span>
                        </div>
                        {billingCycle === 'yearly' && (
                            <p className="text-sm text-success">2 ay ücretsiz tasarruf!</p>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-border text-foreground font-medium
                       hover:bg-muted transition-colors"
                        >
                            İptal
                        </button>
                        <button
                            onClick={onConfirm}
                            className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold
                       hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
                        >
                            Yükselt
                        </button>
                    </div>

                    <p className="text-xs text-muted-foreground text-center mt-4">
                        İstediğiniz zaman iptal edebilirsiniz
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default MembershipPage;
