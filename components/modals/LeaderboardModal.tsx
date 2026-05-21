// RISK: 🟢 LOW
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Medal, Loader2 } from 'lucide-react';
import { useUIStore } from '../../stores/useUIStore';
import { useLevelStore, getLevelProgress } from '../../stores/useLevelStore';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';

interface LeaderboardEntry {
  userId: string;
  xp: number;
  level: number;
  user: { username: string; displayName?: string; avatarUrl: string; tier?: string };
}

const LeaderboardModal: React.FC = () => {
  const { isLeaderboardOpen, toggleLeaderboard } = useUIStore();
  const { fetchLeaderboard } = useLevelStore();
  const { activeServerId, members } = useServerStore();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isLeaderboardOpen && activeServerId) {
      setIsLoading(true);
      fetchLeaderboard(activeServerId).then(data => {
        setLeaderboardData(data);
        setIsLoading(false);
      }).catch(() => setIsLoading(false));
    }
  }, [isLeaderboardOpen, activeServerId, fetchLeaderboard]);

  const serverMembers = members[activeServerId || ''] || [];

  const getMemberDetails = (userId: string) => {
    // Check mock members first, then try to find in real store
    return serverMembers.find(m => m.userId === userId)?.user || {
      username: 'Unknown User',
      displayName: 'Unknown User',
      discriminator: '0000',
      avatarUrl: `https://ui-avatars.com/api/?name=Unknown`
    };
  };

  if (!isLeaderboardOpen || !activeServerId) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-md p-4" onClick={toggleLeaderboard}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg h-[600px] flex flex-col"
        >
          <GlassPane className="flex-1 flex flex-col overflow-hidden" intensity="high">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/20 rounded-lg">
                  <Trophy size={24} className="text-yellow-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Liderlik Tablosu</h2>
                  <p className="text-xs text-foreground-muted">Bu sunucunun en aktif üyeleri.</p>
                </div>
              </div>
              <button onClick={toggleLeaderboard} className="text-foreground-muted hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-2">
              {leaderboardData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-foreground-faint">
                  <p>Henüz veri yok. Sohbet etmeye başlayın!</p>
                </div>
              ) : (
                leaderboardData.map((data, index) => {
                  const user = getMemberDetails(data.userId);
                  const rank = index + 1;
                  const isTop3 = rank <= 3;
                  const { level, progress } = getLevelProgress(data.xp);

                  return (
                    <div
                      key={data.userId}
                      className={`
                        flex items-center gap-4 p-3 rounded-xl border transition-all
                        ${isTop3 ? 'bg-white/10 border-white/10' : 'bg-black/20 border-white/5'}
                      `}
                    >
                      <div className={`
                        w-8 h-8 flex items-center justify-center font-bold text-lg
                        ${rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-orange-400' : 'text-foreground-faint'}
                      `}>
                        {rank <= 3 ? <Medal size={24} /> : rank}
                      </div>

                      <img src={user.avatarUrl} className="w-10 h-10 rounded-full bg-surface-hover" alt="" />

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className={`font-bold truncate ${isTop3 ? 'text-foreground' : 'text-foreground-secondary'}`}>
                            {user.displayName || user.username}
                          </span>
                          <span className="text-xs font-bold text-primary">LVL {level}</span>
                        </div>

                        {/* XP Bar */}
                        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${rank === 1 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-foreground-faint'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex justify-between mt-0.5">
                          <span className="text-[10px] text-foreground-faint">{data.xp} XP</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassPane>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LeaderboardModal;