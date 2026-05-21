// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { Channel, User } from '../../types';
import { Search, Plus, Filter, LayoutGrid, List as ListIcon, Hash } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';
import { useUIStore } from '../../stores/useUIStore';
import ForumPostCard from './ForumPostCard';
import ForumThreadView from './ForumThreadView'; // NEW
import Button from '../ui/Button';
import CreatePostModal from './CreatePostModal';

interface ForumChannelProps {
  channel: Channel;
  currentUser: User;
}

const ForumChannel: React.FC<ForumChannelProps> = ({ channel, currentUser }) => {
  const { threads, initializeChannel } = useChatStore();
  const { activeThreadId, openThread, closeThread } = useUIStore(); // Reuse existing thread state logic
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  // We use activeThreadId from UIStore to track if we are inside a post
  // However, UIStore's openThread usually opens a sidebar. 
  // For ForumChannel, we want to intercept this and show full view.
  // We can use a local state or just check if the activeThreadId belongs to this channel.
  
  const activePost = threads[channel.id]?.find(t => t.id === activeThreadId);

  useEffect(() => {
    initializeChannel(channel.id);
  }, [channel.id]);

  const channelThreads = threads[channel.id] || [];
  
  const filteredThreads = channelThreads.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.contentPreview?.toLowerCase().includes(search.toLowerCase())
  );

  const pinnedThreads = filteredThreads.filter(t => t.isPinned);
  const normalThreads = filteredThreads.filter(t => !t.isPinned);

  // If a post is selected, show the Thread View
  if (activePost) {
    return (
      <ForumThreadView 
        thread={activePost} 
        channel={channel} 
        onBack={closeThread}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-surface relative overflow-hidden h-full">
      <CreatePostModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setCreateModalOpen(false)} 
        channelId={channel.id}
        currentUser={currentUser}
        availableTags={channel.availableTags || []}
      />

      {/* Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-surface/90 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-surface rounded-lg">
            <Hash size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              {channel.name}
            </h1>
            <p className="text-xs text-foreground-muted line-clamp-1">{channel.topic || 'Bu forum kanalında tartışmalar başlatabilirsiniz.'}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ara..."
              className="bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-primary outline-none w-64 transition-all"
            />
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
          </div>

          <div className="h-8 w-[1px] bg-white/10 hidden md:block" />

          <div className="flex bg-black/20 p-1 rounded-lg border border-white/5">
             <button 
               onClick={() => setViewMode('list')}
               className={`p-1.5 rounded transition-colors ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-foreground-muted hover:text-white'}`}
             >
               <ListIcon size={18} />
             </button>
             <button 
               onClick={() => setViewMode('grid')}
               className={`p-1.5 rounded transition-colors ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-foreground-muted hover:text-white'}`}
             >
               <LayoutGrid size={18} />
             </button>
          </div>

          <Button onClick={() => setCreateModalOpen(true)} leftIcon={<Plus size={18} />}>
            Yeni Konu
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {channelThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-foreground-faint space-y-4">
             <div className="w-32 h-32 bg-surface/50 rounded-full flex items-center justify-center">
               <Hash size={48} className="opacity-50" />
             </div>
             <div className="text-center">
               <h3 className="text-xl font-bold text-white mb-2">Burası Çok Sessiz</h3>
               <p className="max-w-md mx-auto mb-6">Henüz hiç konu açılmamış. İlk tartışmayı başlatan sen ol!</p>
               <Button onClick={() => setCreateModalOpen(true)}>İlk Konuyu Aç</Button>
             </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-8">
             {/* Pinned Posts */}
             {pinnedThreads.length > 0 && (
               <div>
                 <h2 className="text-sm font-bold text-foreground-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-accent" /> Sabitlenenler
                 </h2>
                 <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                    {pinnedThreads.map(thread => (
                      <ForumPostCard 
                        key={thread.id} 
                        thread={thread} 
                        onClick={() => openThread(thread.id)}
                      />
                    ))}
                 </div>
               </div>
             )}

             {/* Normal Posts */}
             <div>
               <h2 className="text-sm font-bold text-foreground-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-primary" /> Güncel Konular
               </h2>
               <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                  {normalThreads.map(thread => (
                    <ForumPostCard 
                      key={thread.id} 
                      thread={thread} 
                      onClick={() => openThread(thread.id)}
                    />
                  ))}
               </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForumChannel;