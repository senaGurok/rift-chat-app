// RISK: 🟡 MEDIUM
// ═══════════════════════════════════════════════════════════════
// 🔧 ADMIN COSMETICS PANEL
// Admin interface for managing cosmetics, users, and store
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Package, Coins, Gift, ShoppingBag, Crown,
    Search, Filter, Plus, Edit, Trash2, Eye,
    ChevronRight, AlertTriangle, Check, X
} from 'lucide-react';
import { useCosmeticsStore } from '../../stores/useCosmeticsStore';
import type { MembershipTier } from '../../types/cosmetics';

interface AdminCosmeticsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

type AdminTab = 'users' | 'cosmetics' | 'store' | 'inventory' | 'coins' | 'rewards';

const AdminCosmeticsPanel: React.FC<AdminCosmeticsPanelProps> = ({
    isOpen,
    onClose
}) => {
    const [activeTab, setActiveTab] = useState<AdminTab>('users');
    const [searchQuery, setSearchQuery] = useState('');

    const tabs = [
        { id: 'users' as AdminTab, label: 'Kullanıcılar', icon: Users },
        { id: 'cosmetics' as AdminTab, label: 'Kozmetikler', icon: Package },
        { id: 'store' as AdminTab, label: 'Mağaza', icon: ShoppingBag },
        { id: 'inventory' as AdminTab, label: 'Envanter', icon: Gift },
        { id: 'coins' as AdminTab, label: 'Coinler', icon: Coins },
        { id: 'rewards' as AdminTab, label: 'Ödüller', icon: Crown }
    ];

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center"
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="w-[95vw] max-w-6xl h-[90vh] bg-background rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border bg-surface/50">
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <Package className="text-primary" />
                            Kozmetik Yönetim Paneli
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex flex-1 overflow-hidden">
                        {/* Sidebar */}
                        <div className="w-56 border-r border-border bg-surface/30 p-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1
                    transition-all text-left
                    ${activeTab === tab.id
                                            ? 'bg-primary text-white'
                                            : 'hover:bg-muted text-foreground'}
                  `}
                                >
                                    <tab.icon size={18} />
                                    <span className="font-medium">{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            {/* Toolbar */}
                            <div className="p-4 border-b border-border flex items-center gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Ara..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg focus:ring-2 ring-primary/50 outline-none"
                                    />
                                </div>
                                <button className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg hover:bg-muted transition-colors">
                                    <Filter size={16} />
                                    Filtre
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                                    <Plus size={16} />
                                    Yeni Ekle
                                </button>
                            </div>

                            {/* Content Area */}
                            <div className="flex-1 overflow-auto p-4">
                                {activeTab === 'users' && <AdminUsersTab searchQuery={searchQuery} />}
                                {activeTab === 'cosmetics' && <AdminCosmeticsTab searchQuery={searchQuery} />}
                                {activeTab === 'store' && <AdminStoreTab />}
                                {activeTab === 'inventory' && <AdminInventoryTab searchQuery={searchQuery} />}
                                {activeTab === 'coins' && <AdminCoinsTab searchQuery={searchQuery} />}
                                {activeTab === 'rewards' && <AdminRewardsTab />}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// ─── ADMIN USERS TAB ───
const AdminUsersTab: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
    // Mock data
    const users = [
        { id: '1', username: 'Admin', email: 'admin@rift.app', tier: 'rift_ultimate' as MembershipTier, coins: 5000 },
        { id: '2', username: 'Test User', email: 'test@rift.app', tier: 'rift_pro' as MembershipTier, coins: 1500 },
        { id: '3', username: 'Free User', email: 'free@rift.app', tier: 'free' as MembershipTier, coins: 100 }
    ];

    return (
        <div className="space-y-4">
            <div className="bg-surface/50 rounded-xl border border-border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-muted/30">
                        <tr className="text-left text-sm text-muted-foreground">
                            <th className="px-4 py-3">Kullanıcı</th>
                            <th className="px-4 py-3">Tier</th>
                            <th className="px-4 py-3">Coin</th>
                            <th className="px-4 py-3">Kozmetik</th>
                            <th className="px-4 py-3 text-right">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                    <div>
                                        <p className="font-medium text-foreground">{user.username}</p>
                                        <p className="text-xs text-muted-foreground">{user.email}</p>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <TierBadge tier={user.tier} />
                                </td>
                                <td className="px-4 py-3 text-foreground">
                                    🪙 {user.coins.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    12 öğe
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button className="p-1.5 hover:bg-muted rounded-lg" title="Görüntüle">
                                            <Eye size={16} />
                                        </button>
                                        <button className="p-1.5 hover:bg-muted rounded-lg" title="Düzenle">
                                            <Edit size={16} />
                                        </button>
                                        <button className="p-1.5 hover:bg-muted rounded-lg text-amber-500" title="Coin Ekle">
                                            <Coins size={16} />
                                        </button>
                                        <button className="p-1.5 hover:bg-muted rounded-lg text-purple-500" title="Kozmetik Ver">
                                            <Gift size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Simple tier badge for table
const TierBadge: React.FC<{ tier: MembershipTier }> = ({ tier }) => {
    const config: Record<MembershipTier, { label: string; color: string }> = {
        free: { label: 'Free', color: '#6b7280' },
        rift_plus: { label: 'Rift+', color: '#3b82f6' },
        rift_pro: { label: 'Rift Pro', color: '#8b5cf6' },
        rift_ultimate: { label: 'Ultimate', color: '#f59e0b' }
    };
    const { label, color } = config[tier];

    return (
        <span
            className="px-2 py-0.5 rounded-full text-xs font-medium"
            style={{ background: `${color}20`, color }}
        >
            {label}
        </span>
    );
};

// ─── ADMIN COSMETICS TAB ───
const AdminCosmeticsTab: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
    const { frames, banners, cardEffects, nameEffects } = useCosmeticsStore();
    const allCosmetics = [
        ...frames,
        ...banners,
        ...cardEffects,
        ...nameEffects
    ];

    const filtered = allCosmetics.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.slice(0, 20).map((cosmetic) => (
                <div key={cosmetic.id} className="bg-surface/50 rounded-xl border border-border p-3 hover:border-primary/50 transition-colors">
                    <div className="w-full h-20 bg-muted/30 rounded-lg mb-2 flex items-center justify-center text-2xl">
                        ✨
                    </div>
                    <h4 className="font-medium text-sm text-foreground truncate">{cosmetic.name}</h4>
                    <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-muted-foreground capitalize">{cosmetic.type.replace('_', ' ')}</span>
                        <span className="text-xs text-amber-400">🪙 {cosmetic.coinPrice}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <button className="flex-1 px-2 py-1 text-xs bg-muted rounded-lg hover:bg-muted/80">
                            <Edit size={12} className="inline mr-1" />
                            Düzenle
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

// ─── PLACEHOLDER TABS ───
const AdminStoreTab: React.FC = () => (
    <div className="text-center py-12">
        <ShoppingBag size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Mağaza Yönetimi</h3>
        <p className="text-muted-foreground">Öne çıkan ürünler, indirimler ve kampanyaları buradan yönetebilirsiniz.</p>
    </div>
);

const AdminInventoryTab: React.FC<{ searchQuery: string }> = ({ searchQuery }) => (
    <div className="text-center py-12">
        <Gift size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Envanter Yönetimi</h3>
        <p className="text-muted-foreground">Kullanıcılara toplu kozmetik dağıtımı yapabilirsiniz.</p>
    </div>
);

const AdminCoinsTab: React.FC<{ searchQuery: string }> = ({ searchQuery }) => (
    <div className="text-center py-12">
        <Coins size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Coin Yönetimi</h3>
        <p className="text-muted-foreground">Coin işlemlerini görüntüleyebilir ve toplu coin dağıtımı yapabilirsiniz.</p>
    </div>
);

const AdminRewardsTab: React.FC = () => (
    <div className="text-center py-12">
        <Crown size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Ödül Yönetimi</h3>
        <p className="text-muted-foreground">Günlük ödülleri ve başarım ödüllerini düzenleyebilirsiniz.</p>
    </div>
);

export default AdminCosmeticsPanel;
