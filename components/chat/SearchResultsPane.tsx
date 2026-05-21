// RISK: 🟢 LOW
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Calendar, User, Hash, Filter } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';
import { useUIStore } from '../../stores/useUIStore';
import GlassPane from '../ui/GlassPane';
import { Channel } from '../../types';

interface SearchResultsPaneProps {
  channel: Channel;
}

const SearchResultsPane: React.FC<SearchResultsPaneProps> = ({ channel }) => {
  const { messages } = useChatStore();
  const { toggleSearch } = useUIStore();
  const [query, setQuery] = useState('');

  const channelMessages = messages[channel.id] || [];
  
  const results = query.trim().length > 1 
    ? channelMessages.filter(m => m.content.toLowerCase().includes(query.toLowerCase())) 
    : [];

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="absolute top-0 right-0 h-full w-full md:w-[400px] z-20 shadow-2xl bg-surface border-l border-white/10 flex flex-col"
    >
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-surface border-b border-white/5 shrink-0">
        <div className="relative flex-1 mr-4">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara..."
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-1.5 pl-8 text-sm text-white focus:border-primary outline-none transition-colors"
              autoFocus
            />
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-foreground-muted" />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-white">
                <X size={12} />
              </button>
            )}
        </div>
        <button onClick={toggleSearch} className="text-foreground-muted hover:text-white">
           <span className="text-xs font-bold uppercase">Kapat</span>
        </button>
      </div>

      {/* Filters (Mock) */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar border-b border-white/5 bg-surface/50">
        <FilterChip label="Kimden" icon={User} />
        <FilterChip label="İçerir" icon={Hash} />
        <FilterChip label="Tarih" icon={Calendar} />
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-surface/50">
        {!query ? (
           <div className="text-center text-foreground-faint mt-20">
             <Filter size={48} className="mx-auto mb-4 opacity-30" />
             <p className="text-sm">Arama yapmak için yazmaya başla.</p>
           </div>
        ) : results.length === 0 ? (
           <div className="text-center text-foreground-faint mt-20">
             <p className="text-sm">Sonuç bulunamadı.</p>
           </div>
        ) : (
           <>
             <p className="text-xs font-bold text-foreground-muted uppercase">{results.length} sonuç bulundu</p>
             {results.map((msg) => (
                <div key={msg.id} className="bg-surface/30 rounded-lg p-3 border border-white/5 hover:border-white/10 cursor-pointer transition-colors group">
                   <div className="flex items-center gap-2 mb-1">
                      <img src={msg.user.avatarUrl} className="w-5 h-5 rounded-full" alt="" />
                      <span className="text-xs font-bold text-white">{msg.user.username}</span>
                      <span className="text-[10px] text-foreground-faint">
                        {new Date(msg.timestamp).toLocaleDateString()}
                      </span>
                   </div>
                   
                   {/* Highlight Query Logic (Simple) */}
                   <p className="text-sm text-foreground-secondary">
                     {msg.content.split(new RegExp(`(${query})`, 'gi')).map((part, i) => 
                        part.toLowerCase() === query.toLowerCase() 
                          ? <span key={i} className="bg-yellow-500/20 text-yellow-200 px-0.5 rounded">{part}</span>
                          : part
                     )}
                   </p>
                   
                   <div className="mt-2 text-[10px] text-foreground-faint font-medium group-hover:text-primary transition-colors">
                      Atla
                   </div>
                </div>
             ))}
           </>
        )}
      </div>
    </motion.div>
  );
};

const FilterChip = ({ label, icon: Icon }: any) => (
  <button className="flex items-center gap-1.5 px-2 py-1 rounded bg-surface-hover/50 text-foreground-secondary text-xs hover:bg-surface-hover hover:text-white transition-colors border border-white/5 whitespace-nowrap">
    <Icon size={12} />
    {label}
  </button>
);

export default SearchResultsPane;