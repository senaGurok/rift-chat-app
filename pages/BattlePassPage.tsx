// RISK: 🟢 LOW
// ═══════════════════════════════════════════════════════════════
// 🎖️ BATTLE PASS PAGE
// Season battle pass display with missions and rewards
// ═══════════════════════════════════════════════════════════════

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Target, Gift, Calendar, Zap, Clock } from 'lucide-react';
import { BattlePassTrack } from '../components/cosmetics';
import { SEASON_1, getSeasonDaysRemaining, type SeasonMission } from '../data/seasons/season1';

interface BattlePassPageProps {
    onBack?: () => void;
}

const BattlePassPage: React.FC<BattlePassPageProps> = ({ onBack }) => {
    const [currentLevel] = useState(12);
    const [currentExp] = useState(450);
    const [hasPremium] = useState(false);
    const [claimedFree] = useState([1, 5, 10]);
    const [claimedPremium] = useState([1, 3]);

    const daysRemaining = getSeasonDaysRemaining(SEASON_1);

    // Group missions by reset type
    const missionsByType = useMemo(() => {
        return {
            daily: SEASON_1.missions.filter(m => m.resetType === 'daily'),
            weekly: SEASON_1.missions.filter(m => m.resetType === 'weekly'),
            once: SEASON_1.missions.filter(m => m.resetType === 'once')
        };
    }, []);

    const handleClaimReward = (level: number, track: 'free' | 'premium') => {
        console.log(`Claiming ${track} reward at level ${level}`);
        // TODO: Implement claim logic
    };

    const handleBuyPremium = () => {
        console.log('Buying premium pass');
        // TODO: Implement purchase logic
    };

    return (
        <div className="min-h-screen bg-background p-6">
            {/* Header */}
            <div className="max-w-6xl mx-auto mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                            <Crown className="text-amber-400" />
                            {SEASON_1.name}
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Sezon {SEASON_1.theme === 'winter' ? 'Kışı' : ''} hediyeleri seni bekliyor
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Days Remaining */}
                        <div className="flex items-center gap-2 px-4 py-2 bg-surface rounded-xl border border-border">
                            <Clock className="text-muted-foreground" size={18} />
                            <span className="text-muted-foreground">Kalan:</span>
                            <span className="font-bold text-foreground">{daysRemaining} gün</span>
                        </div>

                        {/* Premium Badge */}
                        {hasPremium ? (
                            <div className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold flex items-center gap-2">
                                <Crown size={18} />
                                Premium Aktif
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            {/* Battle Pass Track */}
            <div className="max-w-6xl mx-auto mb-8">
                <BattlePassTrack
                    season={SEASON_1}
                    currentLevel={currentLevel}
                    currentExp={currentExp}
                    hasPremium={hasPremium}
                    claimedFree={claimedFree}
                    claimedPremium={claimedPremium}
                    onClaimReward={handleClaimReward}
                    onBuyPremium={handleBuyPremium}
                />
            </div>

            {/* Missions */}
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Daily Missions */}
                    <MissionSection
                        title="Günlük Görevler"
                        icon={<Zap className="text-amber-400\" size={20} />}
                        missions={missionsByType.daily}
                        accentColor="#f59e0b"
                    />

                    {/* Weekly Missions */}
                    <MissionSection
                        title="Haftalık Görevler"
                        icon={<Calendar className="text-purple-400" size={20} />}
                        missions={missionsByType.weekly}
                        accentColor="#a855f7"
                    />

                    {/* Season Missions */}
                    <MissionSection
                        title="Sezon Görevleri"
                        icon={<Target className="text-blue-400" size={20} />}
                        missions={missionsByType.once}
                        accentColor="#3b82f6"
                    />
                </div>
            </div>
        </div>
    );
};

// ─── MISSION SECTION ───
interface MissionSectionProps {
    title: string;
    icon: React.ReactNode;
    missions: SeasonMission[];
    accentColor: string;
}

const MissionSection: React.FC<MissionSectionProps> = ({
    title,
    icon,
    missions,
    accentColor
}) => {
    return (
        <div className="bg-surface/50 rounded-2xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-4">
                {icon}
                <h3 className="font-bold text-foreground">{title}</h3>
            </div>

            <div className="space-y-3">
                {missions.map(mission => (
                    <MissionCard key={mission.id} mission={mission} accentColor={accentColor} />
                ))}
            </div>
        </div>
    );
};

// ─── MISSION CARD ───
interface MissionCardProps {
    mission: SeasonMission;
    accentColor: string;
    progress?: number;
    completed?: boolean;
}

const MissionCard: React.FC<MissionCardProps> = ({
    mission,
    accentColor,
    progress = 0,
    completed = false
}) => {
    const progressPercent = Math.min(100, (progress / mission.requirementValue) * 100);

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className={`
        p-3 rounded-xl border transition-colors
        ${completed
                    ? 'bg-success/10 border-success/30'
                    : 'bg-muted/30 border-border hover:border-primary/30'}
      `}
        >
            <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">{mission.name}</p>
                    <p className="text-xs text-muted-foreground">{mission.description}</p>
                </div>
                {completed && (
                    <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                        <Gift size={14} className="text-white" />
                    </div>
                )}
            </div>

            {/* Progress Bar */}
            {!completed && (
                <div className="mb-2">
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                            className="h-full rounded-full"
                            style={{ background: accentColor }}
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground text-right mt-1">
                        {progress} / {mission.requirementValue}
                    </p>
                </div>
            )}

            {/* Rewards */}
            <div className="flex items-center gap-3 text-xs">
                {mission.expReward > 0 && (
                    <span className="text-primary font-medium">+{mission.expReward} EXP</span>
                )}
                {mission.coinReward > 0 && (
                    <span className="text-amber-400 font-medium">+{mission.coinReward} 🪙</span>
                )}
            </div>
        </motion.div>
    );
};

export default BattlePassPage;
