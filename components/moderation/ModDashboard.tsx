// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, Activity, User, MessageSquare, AlertTriangle, CheckCircle, Clock, Trash2, Ban } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import { useServerStore } from '../../stores/useServerStore';
import { useChatStore } from '../../stores/useChatStore';
import { useNotificationStore } from '../../stores/useNotificationStore';

const ModDashboard: React.FC = () => {
  const { 
    isModDashboardOpen, 
    toggleModDashboard, 
    activeServerId, 
    auditLogs, 
    bannedUsers, 
    members,
    reports,
    resolveReport,
    kickMember,
    banMember,
    fetchAuditLogs,
    fetchReports
  } = useServerStore();
  const { deleteMessage } = useChatStore();
  const { addToast } = useNotificationStore();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'reports'>('overview');

  // Fetch data on open
  useEffect(() => {
    if (isModDashboardOpen && activeServerId) {
      fetchAuditLogs(activeServerId);
      fetchReports(activeServerId);
    }
  }, [isModDashboardOpen, activeServerId]);

  if (!isModDashboardOpen || !activeServerId) return null;

  const serverLogs = auditLogs[activeServerId] || [];
  const serverBans = bannedUsers[activeServerId] || [];
  const serverReports = reports[activeServerId] || [];
  const pendingReports = serverReports.filter(r => r.status === 'pending');

  const handleResolve = (report: any, action: 'ban' | 'delete' | 'ignore') => {
    if (action === 'ban') {
      if (window.confirm('Kullanıcıyı yasaklamak istediğine emin misin?')) {
        // Safe check for user context
        const userId = report.contextData?.user?.id || report.targetId;
        banMember(activeServerId, userId, `Rapor: ${report.reason}`);
        resolveReport(activeServerId, report.id, 'resolved');
        addToast({ type: 'success', title: 'İşlem Tamamlandı', message: 'Kullanıcı yasaklandı ve rapor kapatıldı.' });
      }
    } else if (action === 'delete') {
      if (report.targetType === 'message' && report.contextData) {
        deleteMessage(report.contextData.channelId, report.targetId);
        resolveReport(activeServerId, report.id, 'resolved');
        addToast({ type: 'success', title: 'Mesaj Silindi', message: 'İçerik kaldırıldı ve rapor kapatıldı.' });
      }
    } else {
      resolveReport(activeServerId, report.id, 'ignored');
      addToast({ type: 'info', title: 'Rapor Yoksayıldı', message: 'Herhangi bir işlem yapılmadı.' });
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4"
      >
        <div className="w-full max-w-6xl h-[85vh] bg-surface rounded-2xl overflow-hidden flex shadow-2xl border border-danger/20">
          {/* Sidebar */}
          <div className="w-64 bg-surface border-r border-white/5 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 px-2 mb-6">
              <ShieldAlert size={24} className="text-danger" />
              <h2 className="font-bold text-white text-lg">Güvenlik Merkezi</h2>
            </div>
            
            <NavBtn label="Genel Bakış" icon={Activity} active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
            <NavBtn label="Raporlar & İşlemler" icon={AlertTriangle} active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} count={pendingReports.length} />
            
            <div className="mt-auto">
              <button onClick={toggleModDashboard} className="flex items-center gap-3 px-4 py-3 text-foreground-muted hover:text-white transition-colors w-full rounded-lg hover:bg-white/5">
                <X size={20} />
                Çıkış
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-surface/50">
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in">
                <div className="grid grid-cols-4 gap-4">
                  <StatCard label="Toplam Üye" value={(members[activeServerId]?.length || 0).toString()} icon={User} color="text-blue-400" />
                  <StatCard label="Yasaklamalar" value={serverBans.length.toString()} icon={User} color="text-danger" />
                  <StatCard label="Son 24s İşlem" value={serverLogs.length.toString()} icon={ShieldAlert} color="text-yellow-400" />
                  <StatCard label="Bekleyen Rapor" value={pendingReports.length.toString()} icon={MessageSquare} color="text-green-400" />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <GlassPane className="p-6 h-96 flex flex-col" intensity="low">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                      <Clock size={18} className="text-foreground-muted" /> Son Aktiviteler
                    </h3>
                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                      {serverLogs.length === 0 ? (
                        <div className="text-center text-foreground-faint mt-20 text-sm">Henüz kayıt yok.</div>
                      ) : (
                        serverLogs.slice(0, 20).map(log => (
                          <div key={log.id} className="flex gap-3 text-sm border-b border-white/5 pb-2">
                            <div className="font-mono text-xs text-foreground-faint mt-0.5">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            <div>
                              <span className="text-primary font-bold">{log.executorName}</span>
                              <span className="text-foreground-secondary mx-1">{log.actionType?.replace(/_/g, ' ')}</span>
                              <span className="text-white">{log.targetName}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </GlassPane>

                  <GlassPane className="p-6 h-96 flex flex-col" intensity="low">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-yellow-400" /> AutoMod Durumu
                    </h3>
                    <div className="flex-1 flex items-center justify-center text-foreground-faint text-sm flex-col">
                       <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                         <CheckCircle size={32} className="text-green-500" />
                       </div>
                       <p>Sistem aktif ve çalışıyor.</p>
                    </div>
                  </GlassPane>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-6 animate-in fade-in">
                <h2 className="text-2xl font-bold text-white">Bekleyen Raporlar ({pendingReports.length})</h2>
                <div className="space-y-3">
                  {pendingReports.length === 0 ? (
                    <div className="text-center py-20 text-foreground-faint bg-surface/30 rounded-2xl border border-dashed border-white/5">
                       <ShieldAlert size={48} className="mx-auto mb-4 opacity-30" />
                       <p>Temiz! İncelenecek rapor yok.</p>
                    </div>
                  ) : (
                    pendingReports.map(report => (
                      <div key={report.id} className="bg-surface border border-white/5 p-4 rounded-xl flex flex-col gap-4">
                         <div className="flex items-start justify-between">
                            <div className="flex gap-4">
                               <div className="w-10 h-10 bg-danger/20 rounded-full flex items-center justify-center text-danger font-bold shrink-0">
                                 !
                               </div>
                               <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-white">
                                      {report.context_data?.user?.username || 'Hedef Kullanıcı'}
                                    </span>
                                    <span className="text-xs bg-danger/20 text-danger px-2 py-0.5 rounded border border-danger/20">{report.reason}</span>
                                    <span className="text-xs text-foreground-faint">{new Date(report.timestamp || report.created_at).toLocaleString()}</span>
                                  </div>
                                  <div className="text-foreground-secondary bg-black/20 p-2 rounded border border-white/5 text-sm mb-2">
                                    {report.target_type === 'message' ? report.context_data?.content : 'Kullanıcı Profili'}
                                  </div>
                                  <div className="text-xs text-foreground-muted">
                                    Raporlayan: <span className="text-foreground-secondary">{report.reporter_name}</span> • {report.description || 'Açıklama yok'}
                                  </div>
                               </div>
                            </div>
                         </div>
                         
                         <div className="flex gap-2 justify-end border-t border-white/5 pt-3">
                            <button 
                              onClick={() => handleResolve(report, 'ignore')}
                              className="px-3 py-1.5 bg-surface-hover hover:bg-surface-elevated text-white text-sm font-bold rounded-lg transition-colors"
                            >
                              Yoksay
                            </button>
                            {report.target_type === 'message' && (
                              <button 
                                onClick={() => handleResolve(report, 'delete')}
                                className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2"
                              >
                                <Trash2 size={14} /> Mesajı Sil
                              </button>
                            )}
                            <button 
                              onClick={() => handleResolve(report, 'ban')}
                              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2"
                            >
                              <Ban size={14} /> Kullanıcıyı Yasakla
                            </button>
                         </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const NavBtn = ({ label, icon: Icon, active, onClick, count }: any) => (
  <button 
    onClick={onClick}
    className={`
      flex items-center justify-between px-4 py-3 rounded-xl transition-all
      ${active ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-foreground-secondary hover:bg-white/5 hover:text-white'}
    `}
  >
    <div className="flex items-center gap-3">
      <Icon size={20} />
      <span className="font-bold text-sm">{label}</span>
    </div>
    {count > 0 && (
      <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{count}</span>
    )}
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <GlassPane className="p-4 flex items-center gap-4" intensity="medium">
    <div className={`p-3 rounded-xl bg-black/20 ${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-xs text-foreground-muted font-bold uppercase tracking-wider">{label}</div>
    </div>
  </GlassPane>
);

export default ModDashboard;