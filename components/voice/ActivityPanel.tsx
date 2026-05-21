// RISK: 🟢 LOW
import React, { useState, useEffect } from 'react';
import { Youtube, Search, Play, Users, ExternalLink } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import { supabase } from '../../lib/supabase';
import { useVoiceStore } from '../../stores/useVoiceStore';

// Mock Videos
const VIDEOS = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Girl - beats to relax/study to', thumbnail: 'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg', channel: 'Lofi Girl' },
  { id: 'q4A-2Z87_cM', title: 'Top 10 Programming Languages 2025', thumbnail: 'https://img.youtube.com/vi/q4A-2Z87_cM/hqdefault.jpg', channel: 'Tech Fire' },
  { id: 'dQw4w9WgXcQ', title: 'Rift App Demo - Next Gen UI', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg', channel: 'Rift Official' },
];

const ActivityPanel: React.FC = () => {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const { currentChannelId } = useVoiceStore();

  useEffect(() => {
    if (!currentChannelId) return;

    // Realtime Sync for Watch Together
    const channel = supabase.channel(`activity:${currentChannelId}`);
    
    channel.on('broadcast', { event: 'video_change' }, (payload) => {
       setActiveVideoId(payload.payload.videoId);
    }).subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [currentChannelId]);

  const handleVideoSelect = (videoId: string | null) => {
    setActiveVideoId(videoId);
    if (currentChannelId) {
      supabase.channel(`activity:${currentChannelId}`).send({
        type: 'broadcast',
        event: 'video_change',
        payload: { videoId }
      });
    }
  };

  return (
    <GlassPane className="flex-1 flex flex-col overflow-hidden h-full" intensity="strong">
      {!activeVideoId ? (
        <div className="flex-1 flex flex-col p-6 overflow-y-auto custom-scrollbar">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl shadow-xl shadow-red-600/20">
              <Youtube size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Watch Together</h2>
              <p className="text-foreground-secondary">Arkadaşlarınla senkronize video izle.</p>
            </div>
          </div>

          <div className="relative mb-8 group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-purple-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur" />
            <div className="relative flex items-center bg-black/40 rounded-2xl border border-white/10 backdrop-blur-xl">
               <Search className="ml-4 text-foreground-muted" size={20} />
               <input 
                 type="text" 
                 placeholder="YouTube URL'si yapıştır veya ara..." 
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="w-full bg-transparent px-4 py-4 text-white outline-none placeholder-foreground-faint"
               />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VIDEOS.map(video => (
              <div 
                key={video.id} 
                onClick={() => handleVideoSelect(video.id)}
                className="group cursor-pointer rounded-2xl overflow-hidden bg-black/20 hover:bg-white/5 transition-all border border-white/5 hover:border-white/20 hover:-translate-y-1"
              >
                <div className="relative aspect-video">
                  <img src={video.thumbnail} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                      <Play fill="white" className="ml-1 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="text-sm font-bold text-white line-clamp-1">{video.title}</h4>
                  <p className="text-xs text-foreground-muted mt-1 flex items-center gap-1">
                    {video.channel} <ExternalLink size={10} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col relative bg-black">
          {/* YouTube Embed */}
          <iframe 
            width="100%" 
            height="100%" 
            src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&controls=1`}
            title="YouTube video player" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
            className="flex-1"
          />
             
          {/* Overlay Controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 pointer-events-none shadow-xl">
            <Users size={16} className="text-green-400" />
            <span className="text-xs font-bold text-white">Senkronize</span>
          </div>
             
          <button 
            onClick={() => handleVideoSelect(null)}
            className="absolute top-4 left-4 text-white hover:text-danger bg-black/60 px-4 py-2 rounded-xl border border-white/10 hover:border-danger/50 transition-colors backdrop-blur-md font-bold text-xs shadow-xl"
          >
            Çıkış
          </button>
        </div>
      )}
    </GlassPane>
  );
};

export default ActivityPanel;