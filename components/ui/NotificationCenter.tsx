// RISK: 🟢 LOW
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, AtSign, UserPlus, Gift, X, Check, Trash2, MessageSquare } from 'lucide-react';
import GlassPane from './GlassPane';
import { useNotificationStore, AppNotification } from '../../stores/useNotificationStore';

const NotificationCenter: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { 
    notifications, 
    markAllAsRead, 
    markAsRead, 
    deleteNotification,
    fetchNotifications,
    subscribeToNotifications
  } = useNotificationStore();
  
  const [activeTab, setActiveTab] = useState<'all' | 'mentions'>('all');

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
      subscribeToNotifications();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = activeTab === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === 'mention' || n.type === 'reply');

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute top-14 right-4 w-96 z-50"
    >
      <GlassPane className="overflow-hidden shadow-2xl border-white/10" intensity="high">
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-white" />
            <h3 className="font-bold text-white">Bildirimler</h3>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => markAllAsRead()} className="p-1.5 text-foreground-muted hover:text-green-400 rounded-lg hover:bg-white/5" title="Tümünü Okundu İşaretle">
              <Check size={16} />
            </button>
            <button onClick={onClose} className="p-1.5 text-foreground-muted hover:text-white rounded-lg hover:bg-white/5">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 py-2 flex gap-4 border-b border-white/5 bg-surface/50">
          <button 
            onClick={() => setActiveTab('all')}
            className={`text-sm font-medium pb-1 border-b-2 transition-colors ${activeTab === 'all' ? 'border-primary text-white' : 'border-transparent text-foreground-muted hover:text-foreground-secondary'}`}
          >
            Tümü
          </button>
          <button 
            onClick={() => setActiveTab('mentions')}
            className={`text-sm font-medium pb-1 border-b-2 transition-colors ${activeTab === 'mentions' ? 'border-primary text-white' : 'border-transparent text-foreground-muted hover:text-foreground-secondary'}`}
          >
            Bahsedenler
          </button>
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-foreground-faint">
              <Bell size={32} className="mx-auto mb-2 opacity-50" />
              <p>Hiç bildirim yok. Sessizliğin tadını çıkar.</p>
            </div>
          ) : (
            filtered.map(notif => (
              <NotificationItem 
                key={notif.id} 
                notification={notif} 
                onRead={() => markAsRead(notif.id)}
                onDelete={() => deleteNotification(notif.id)}
              />
            ))
          )}
        </div>
      </GlassPane>
    </motion.div>
  );
};

const NotificationItem: React.FC<{ notification: AppNotification, onRead: () => void, onDelete: () => void }> = ({ notification, onRead, onDelete }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'mention': return <AtSign size={18} className="text-yellow-400" />;
      case 'friend_request': return <UserPlus size={18} className="text-green-400" />;
      case 'system': return <Gift size={18} className="text-accent" />;
      case 'reply': return <MessageSquare size={18} className="text-blue-400" />;
      default: return <Bell size={18} className="text-foreground-muted" />;
    }
  };

  return (
    <div 
      onClick={onRead}
      className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors relative group cursor-pointer ${notification.isRead ? 'opacity-60' : 'opacity-100 bg-white/5'}`}
    >
      {!notification.isRead && (
        <div className="absolute left-2 top-6 w-2 h-2 rounded-full bg-primary" />
      )}
      
      {/* Hover Actions */}
      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
         <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 hover:bg-danger/20 text-foreground-muted hover:text-danger rounded">
           <Trash2 size={14} />
         </button>
      </div>

      <div className="flex gap-3 pl-2">
        <div className="mt-1 shrink-0">
          {notification.sender?.avatarUrl ? (
             <img src={notification.sender.avatarUrl} className="w-8 h-8 rounded-full" alt="" />
          ) : (
             getIcon()
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-white leading-tight">{notification.title}</h4>
          {notification.text && <p className="text-xs text-foreground-secondary mt-1 line-clamp-2">{notification.text}</p>}
          <span className="text-[10px] text-foreground-faint mt-2 block">
            {new Date(notification.createdAt).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;