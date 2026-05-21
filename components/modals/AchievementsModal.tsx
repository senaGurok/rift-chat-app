// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Lock, Check } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import { useAchievementStore } from '../../stores/useAchievementStore';
import { useUIStore } from '../../stores/useUIStore';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose }) => {
  const { stats, unlockedAchievementIds, fetchStats, achievements, fetchAchievements } = useAchievementStore();

  useEffect(() => {
    if (isOpen) {
      fetchStats();
      if (achievements.length === 0) {
        fetchAchievements();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Progress Calculation Helper
  const getProgress = (criteria: string, threshold: number) => {
    let current = 0;
    switch (criteria) {
      case 'message_count': current = stats.messageCount; break;
      case 'voice_minutes': current = stats.voiceMinutes; break;
      case 'server_join_count': current = stats.serverJoinCount; break;
      case 'friend_count': current = stats.friendCount; break;
    }
    return Math.min(100, Math.floor((current / threshold) * 100));
  };

  const getFormatValue = (criteria: string, val: number) => {
    if (criteria === 'voice_minutes') return `${Math.floor(val / 60)}s ${val % 60}dk`;
    return val;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl h-[700px] flex flex-col"
        >
          <GlassPane className="flex-1 flex flex-col overflow-hidden shadow-2xl border-white/10" intensity="high">
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-500/20 rounded-xl">
                  <Trophy size={32} className="text-yellow-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Başarımlar</h2>
                  <p className="text-foreground-secondary">İstatistiklerini yükselt, özel ödüller kazan.</p>
                </div>
              </div>
              <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors duration-fast">
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-surface-elevated/50">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievements.map((ach) => {
                  const isUnlocked = unlockedAchievementIds.includes(ach.id);
                  const progress = getProgress(ach.criteria, ach.threshold);
                  const Icon = ach.icon;
                  
                  let currentValue = 0;
                  if (ach.criteria === 'message_count') currentValue = stats.messageCount;
                  if (ach.criteria === 'voice_minutes') currentValue = stats.voiceMinutes;

                  return (
                    <div 
                      key={ach.id}
                      className={`
                        relative overflow-hidden rounded-xl border p-4 transition-all group
                        ${isUnlocked 
                          ? 'bg-gradient-to-br from-surface-elevated to-surface border-yellow-500/30' 
                          : 'bg-surface border-white/5 opacity-80 hover:opacity-100'}
                      `}
                    >
                      {/* Glow Effect for Unlocked */}
                      {isUnlocked && (
                        <div className="absolute top-0 right-0 p-2">
                          <div className="bg-yellow-500/20 text-yellow-500 p-1 rounded-full">
                            <Check size={16} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-4 mb-4">
                        <div className={`
                          p-3 rounded-lg flex items-center justify-center shrink-0
                          ${isUnlocked ? 'bg-yellow-500 text-black' : 'bg-black/40 text-foreground-faint'}
                        `}>
                          {isUnlocked ? <Icon size={24} /> : <Lock size={24} />}
                        </div>
                        <div>
                          <h3 className={`font-bold text-lg ${isUnlocked ? 'text-foreground' : 'text-foreground-secondary'}`}>
                            {ach.title}
                          </h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded border uppercase font-bold ${ach.rarity === 'legendary' ? 'border-purple-500 text-purple-400' : ach.rarity === 'epic' ? 'border-pink-500 text-pink-400' : 'border-foreground-faint text-foreground-faint'}`}>
                            {ach.rarity}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-foreground-secondary mb-4 h-10 line-clamp-2">
                        {ach.description}
                      </p>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-foreground-muted font-mono">
                          <span>{isUnlocked ? 'Tamamlandı' : `${getFormatValue(ach.criteria, currentValue)} / ${getFormatValue(ach.criteria, ach.threshold)}`}</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 ${isUnlocked ? 'bg-yellow-500' : 'bg-surface-elevated'}`} 
                            style={{ width: `${isUnlocked ? 100 : progress}%` }} 
                          />
                        </div>
                      </div>
                      
                      {/* Reward Preview */}
                      {ach.rewardItemId && (
                        <div className="mt-4 pt-3 border-t border-white/5 text-xs text-foreground-muted flex items-center gap-2">
                           <span className="text-yellow-400 font-bold">ÖDÜL:</span>
                           <span>Özel Eşya</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AchievementsModal;