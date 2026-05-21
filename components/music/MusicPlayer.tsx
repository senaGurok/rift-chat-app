// RISK: 🟢 LOW
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassPane from '../ui/GlassPane';
import { Play, Pause, SkipForward, SkipBack, List, Volume2, Disc, Maximize2, Minimize2, Trash2, Plus, Search, VolumeX } from 'lucide-react';
import { useMusicStore } from '../../stores/useMusicStore';

const MusicPlayer: React.FC = () => {
  const { 
    currentTrack, queue, isPlaying, progress, volume, isExpanded, searchResults,
    play, pause, next, prev, setVolume, seek, toggleExpand, removeFromQueue, searchTracks, addToQueue, syncProgress
  } = useMusicStore();

  const [searchQuery, setSearchQuery] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- AUDIO ENGINE ---
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentTrack) {
      const currentSrc = audio.getAttribute('src');
      if (currentSrc !== currentTrack.audioUrl) {
        audio.src = currentTrack.audioUrl;
        audio.currentTime = progress;
        if (isPlaying) audio.play().catch(e => console.warn("Audio play blocked", e));
      } else {
        if (isPlaying && audio.paused) audio.play().catch(e => console.warn("Audio play blocked", e));
        if (!isPlaying && !audio.paused) audio.pause();
        
        if (Math.abs(audio.currentTime - progress) > 2) {
          audio.currentTime = progress;
        }
      }
    } else {
      audio.pause();
      audio.src = '';
    }
  }, [currentTrack, isPlaying, progress]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current && isPlaying) {
      syncProgress(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    next();
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    searchTracks(e.target.value);
  };

  if (!currentTrack) return <audio ref={audioRef} />; 

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className={`fixed top-4 right-4 z-50 transition-all duration-300 ${isExpanded ? 'w-96' : 'w-80'}`}
    >
      <audio 
        ref={audioRef} 
        onTimeUpdate={handleTimeUpdate} 
        onEnded={handleEnded}
        crossOrigin="anonymous" 
      />

      <GlassPane className="flex flex-col overflow-hidden" intensity="high">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-white/5 bg-black/20">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground-muted tracking-wider uppercase">
            <Disc className={`w-4 h-4 text-primary ${isPlaying ? 'animate-spin' : ''}`} />
            <span>Rift Music Bot</span>
          </div>
          <button onClick={toggleExpand} className="text-foreground-muted hover:text-white transition-colors">
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>

        {/* Now Playing Area */}
        <div className="p-4 relative">
          <div className="flex gap-4 items-center">
            {/* Album Art with Framer Motion Visualizer */}
            <div className={`
              relative rounded-xl overflow-hidden shadow-2xl transition-all duration-500
              ${isExpanded ? 'w-24 h-24' : 'w-16 h-16'}
            `}>
              <img 
                src={currentTrack.coverUrl} 
                className="w-full h-full object-cover" 
                alt="Art"
              />
              {/* Animated Visualizer Overlay */}
              {isPlaying && (
                <div className="absolute inset-x-0 bottom-0 h-1/2 flex items-end justify-center gap-0.5 pb-1 bg-gradient-to-t from-black/80 to-transparent">
                  {[...Array(6)].map((_, i) => (
                    <motion.div 
                      key={i} 
                      className="w-1 bg-primary rounded-t-sm" 
                      animate={{ height: ['10%', '80%', '30%'] }}
                      transition={{ 
                        duration: 0.5 + Math.random() * 0.5, 
                        repeat: Infinity, 
                        repeatType: 'reverse',
                        ease: "easeInOut",
                        delay: i * 0.1
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-white font-bold truncate text-lg leading-tight">{currentTrack.title}</h4>
              <p className="text-sm text-foreground-secondary truncate">{currentTrack.artist}</p>
              <p className="text-[10px] text-foreground-faint mt-1 truncate">
                 İsteyen: <span className="text-foreground-muted">{currentTrack.requestedBy || 'Sistem'}</span>
              </p>
            </div>
          </div>

          {/* Scrubber */}
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-[10px] text-foreground-muted font-mono">
              <span>{formatTime(progress)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
            <div 
              className="h-1.5 w-full bg-white/10 rounded-full cursor-pointer relative group"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                seek(currentTrack.duration * percent);
              }}
            >
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full" 
                style={{ width: `${(progress / currentTrack.duration) * 100}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-1 group relative">
              <button onClick={() => setVolume(volume === 0 ? 75 : 0)}>
                 {volume === 0 ? <VolumeX size={16} className="text-foreground-muted" /> : <Volume2 size={16} className="text-foreground-muted" />}
              </button>
              <div 
                className="w-16 h-1 bg-white/10 rounded-full ml-1 cursor-pointer overflow-hidden"
                onClick={(e) => {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const percent = (e.clientX - rect.left) / rect.width;
                   setVolume(percent * 100);
                }}
              >
                <div className="h-full bg-foreground-muted" style={{ width: `${volume}%` }} />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button onClick={prev} className="text-foreground-secondary hover:text-white transition-colors">
                <SkipBack size={20} />
              </button>
              
              <button 
                onClick={isPlaying ? pause : play}
                className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 hover:bg-primary hover:text-white transition-all shadow-lg shadow-white/10"
              >
                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
              </button>
              
              <button onClick={next} className="text-foreground-secondary hover:text-white transition-colors">
                <SkipForward size={20} />
              </button>
            </div>

            <button onClick={toggleExpand} className={`transition-colors ${isExpanded ? 'text-primary' : 'text-foreground-muted hover:text-white'}`}>
              <List size={18} />
            </button>
          </div>
        </div>

        {/* Queue List */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-black/20 border-t border-white/5"
            >
              <div className="p-3 border-b border-white/5 relative">
                 <input 
                   type="text" 
                   value={searchQuery}
                   onChange={handleSearch}
                   placeholder="Şarkı ara..."
                   className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 pl-9 text-xs text-white placeholder-foreground-faint outline-none focus:border-primary transition-colors"
                 />
                 <Search size={14} className="absolute left-6 top-1/2 -translate-y-1/2 text-foreground-faint" />
                 
                 {/* Search Results */}
                 {searchQuery && (
                   <div className="absolute top-full left-0 w-full bg-surface border border-white/10 shadow-xl z-20 max-h-48 overflow-y-auto">
                      {searchResults.length > 0 ? (
                        searchResults.map(result => (
                          <div 
                            key={result.id} 
                            className="flex items-center gap-2 p-2 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0"
                            onClick={() => { addToQueue(result); setSearchQuery(''); }}
                          >
                             <img src={result.coverUrl} className="w-8 h-8 rounded" alt="" />
                             <div className="flex-1 min-w-0">
                               <div className="text-xs font-bold text-white truncate">{result.title}</div>
                               <div className="text-[10px] text-foreground-muted">{result.artist}</div>
                             </div>
                             <Plus size={14} className="text-green-400" />
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-[10px] text-foreground-faint">Sonuç bulunamadı</div>
                      )}
                   </div>
                 )}
              </div>

              <div className="p-3 max-h-60 overflow-y-auto custom-scrollbar">
                <h5 className="text-[10px] font-bold text-foreground-faint uppercase mb-2 pl-2">Sıradakiler ({queue.length})</h5>
                {queue.length === 0 ? (
                  <p className="text-xs text-foreground-faint text-center py-4">Kuyruk boş.</p>
                ) : (
                  <div className="space-y-1">
                    {queue.map((track, i) => (
                      <div key={track.id} className="group flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <span className="text-xs text-foreground-faint font-mono w-4 text-center">{i + 1}</span>
                        <img src={track.coverUrl} className="w-8 h-8 rounded object-cover opacity-70" alt="" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white font-medium truncate">{track.title}</div>
                          <div className="text-[10px] text-foreground-muted truncate">{track.artist}</div>
                        </div>
                        <div className="text-[10px] text-foreground-faint font-mono mr-2">{Math.floor(track.duration / 60)}:{track.duration % 60 < 10 ? '0' : ''}{track.duration % 60}</div>
                        <button 
                          onClick={() => removeFromQueue(track.id)}
                          className="text-foreground-faint hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassPane>
    </motion.div>
  );
};

export default MusicPlayer;