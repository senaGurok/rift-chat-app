// RISK: 🟢 LOW
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Hash, Volume2, User, Globe, CornerDownLeft } from 'lucide-react';
import { useServerStore } from '../../stores/useServerStore';
import { useFriendStore } from '../../stores/useFriendStore';
import { useUIStore } from '../../stores/useUIStore';
import GlassPane from '../ui/GlassPane';
import { Channel } from '../../types';

interface SearchResult {
  id: string;
  type: 'channel' | 'user' | 'server';
  name: string;
  detail?: string;
  icon?: React.ReactNode;
  action: () => void;
}

const QuickSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { servers, channels, setActiveServer } = useServerStore();
  const { friends, startDM } = useFriendStore();
  const { closeSidebars } = useUIStore();

  // Handle Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle: Ctrl+K or Cmd+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      // Close: Esc
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus Input on Open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Generate Results
  const getResults = (): SearchResult[] => {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];

    // 1. Servers
    servers.forEach(server => {
      if (server.name.toLowerCase().includes(lowerQuery)) {
        results.push({
          id: server.id,
          type: 'server',
          name: server.name,
          detail: 'Sunucu',
          icon: <Globe size={16} className="text-blue-400" />,
          action: () => setActiveServer(server.id)
        });
      }
    });

    // 2. Channels
    Object.entries(channels).forEach(([serverId, serverChans]) => {
      (serverChans as Channel[]).forEach(channel => {
        if (channel.name.toLowerCase().includes(lowerQuery)) {
          const serverName = servers.find(s => s.id === serverId)?.name;
          results.push({
            id: channel.id,
            type: 'channel',
            name: channel.name,
            detail: serverName ? `${serverName}` : 'Kanal',
            icon: channel.type === 'voice' ? <Volume2 size={16} className="text-success" /> : <Hash size={16} className="text-foreground-muted" />,
            action: () => { setActiveServer(serverId); }
          });
        }
      });
    });

    // 3. Friends
    friends.forEach(friend => {
      if ((friend.username.toLowerCase().includes(lowerQuery) || friend.displayName?.toLowerCase().includes(lowerQuery))) {
        results.push({
          id: friend.id,
          type: 'user',
          name: friend.displayName || friend.username,
          detail: `@${friend.username}`,
          icon: <User size={16} className="text-pink-400" />,
          action: () => { setActiveServer(null); startDM(friend.id); }
        });
      }
    });

    return results.slice(0, 10); // Limit to 10
  };

  const results = getResults();

  // Navigation Logic
  const handleNav = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        results[selectedIndex].action();
        setIsOpen(false);
        closeSidebars();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="w-full max-w-xl relative z-10"
          >
            <GlassPane className="overflow-hidden shadow-2xl ring-1 ring-white/10" intensity="high">
              <div className="p-4 border-b border-white/5 relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-foreground-muted" size={20} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                  onKeyDown={handleNav}
                  placeholder="Nereye gitmek istiyorsun?"
                  className="w-full bg-transparent border-none outline-none text-xl text-foreground placeholder-foreground-faint pl-10 h-10 font-medium"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 bg-white/10 rounded text-[10px] font-bold text-foreground-muted border border-white/5">
                  ESC
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
                {!query ? (
                  <div className="py-12 text-center text-foreground-faint">
                    <p className="text-sm">Aramak için yazmaya başla...</p>
                    <div className="mt-2 flex justify-center gap-4 text-xs opacity-50">
                      <span className="flex items-center gap-1"><Globe size={12} /> Sunucular</span>
                      <span className="flex items-center gap-1"><Hash size={12} /> Kanallar</span>
                      <span className="flex items-center gap-1"><User size={12} /> Kişiler</span>
                    </div>
                  </div>
                ) : results.length === 0 ? (
                  <div className="py-8 text-center text-foreground-faint text-sm">Sonuç bulunamadı :(</div>
                ) : (
                  <div className="space-y-1">
                    {results.map((result, idx) => (
                      <button
                        key={`${result.type}-${result.id}`}
                        onClick={() => { result.action(); setIsOpen(false); }}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`
                          w-full flex items-center justify-between p-3 rounded-lg transition-all group
                          ${idx === selectedIndex ? 'bg-primary text-foreground shadow-lg shadow-primary/20' : 'text-foreground-secondary hover:bg-white/5'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${idx === selectedIndex ? 'bg-white/20' : 'bg-white/5'}`}>
                            {result.icon}
                          </div>
                          <div className="text-left">
                            <div className={`font-bold text-sm ${idx === selectedIndex ? 'text-foreground' : 'text-foreground-secondary'}`}>
                              {result.name}
                            </div>
                            <div className={`text-xs ${idx === selectedIndex ? 'text-foreground/70' : 'text-foreground-faint'}`}>
                              {result.detail}
                            </div>
                          </div>
                        </div>
                        
                        {idx === selectedIndex && (
                          <CornerDownLeft size={16} className="opacity-50" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="bg-black/20 p-2 text-[10px] text-foreground-faint text-center border-t border-white/5">
                 <span className="font-bold">PRO İPUCU:</span> Sunucular arası hızlı geçiş için <span className="bg-white/10 px-1 rounded text-foreground-secondary">CTRL</span> + <span className="bg-white/10 px-1 rounded text-foreground-secondary">K</span>
              </div>
            </GlassPane>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickSwitcher;