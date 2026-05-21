// RISK: 🟢 LOW
import React from 'react';
import { Youtube, Music, Github, Twitter, ExternalLink, Image as ImageIcon, Globe } from 'lucide-react';

interface UrlEmbedProps {
  url: string;
}

const UrlEmbed: React.FC<UrlEmbedProps> = ({ url }) => {
  // Simple heuristics to determine embed type based on URL
  const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
  const isSpotify = url.includes('spotify.com');
  const isGithub = url.includes('github.com');
  const isTwitter = url.includes('twitter.com') || url.includes('x.com');
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);

  // If it's a direct image link, we might handle it differently or show a preview
  if (isImage) {
    return (
      <div className="mt-2 rounded-xl overflow-hidden border border-white/10 max-w-sm bg-black/20">
        <img src={url} alt="Embed" className="max-h-64 object-cover" />
      </div>
    );
  }

  // --- MOCK DATA GENERATORS (Since we don't have a backend scraper) ---
  
  if (isYoutube) {
    // Extract Video ID (Simplified)
    const videoId = url.includes('v=') ? url.split('v=')[1]?.split('&')[0] : url.split('/').pop();
    return (
      <div className="mt-2 max-w-md">
        <div className="bg-surface border border-white/10 rounded-xl overflow-hidden">
          <div className="p-3 border-b border-white/5 flex items-center gap-2">
            <Youtube size={16} className="text-danger" />
            <span className="text-xs font-bold text-white">YouTube</span>
          </div>
          <div className="relative aspect-video bg-black">
            <iframe 
              width="100%" 
              height="100%" 
              src={`https://www.youtube.com/embed/${videoId}`} 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            />
          </div>
          <div className="p-3">
            <h4 className="text-sm font-bold text-blue-400 hover:underline cursor-pointer truncate">
              {videoId ? `Video: ${videoId}` : 'YouTube Video'}
            </h4>
            <p className="text-xs text-foreground-muted mt-1 line-clamp-2">
              Rift üzerinden izlenen YouTube videosu.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isSpotify) {
    return (
      <div className="mt-2 max-w-sm bg-surface/50 border border-white/10 rounded-xl p-3 flex gap-3 items-center">
        <div className="w-16 h-16 bg-[#1DB954] rounded-lg flex items-center justify-center shrink-0">
          <Music size={32} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-white">Spotify Track</h4>
          <p className="text-xs text-foreground-muted">Artist Name</p>
          <div className="flex items-center gap-1 text-[10px] text-[#1DB954] mt-1">
            <img src="https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_RGB_Green.png" className="h-3 w-auto" alt="" />
            Spotify'da Çal
          </div>
        </div>
      </div>
    );
  }

  if (isGithub) {
    const parts = url.split('github.com/')[1]?.split('/') || [];
    const repoName = parts.length >= 2 ? `${parts[0]}/${parts[1]}` : 'GitHub Repository';
    
    return (
      <div className="mt-2 max-w-md bg-surface border border-white/10 rounded-xl p-4 border-l-4 border-l-white">
        <div className="flex items-center gap-2 mb-2">
          <Github size={16} className="text-white" />
          <span className="text-xs font-bold text-white">GitHub</span>
        </div>
        <h4 className="text-sm font-bold text-blue-400 hover:underline">{repoName}</h4>
        <p className="text-xs text-foreground-secondary mt-1">
          GitHub repository description would appear here based on OpenGraph data.
        </p>
        <div className="flex gap-4 mt-3 text-xs text-foreground-muted">
          <span className="flex items-center gap-1">⭐ 1.2k</span>
          <span className="flex items-center gap-1">🔄 45</span>
          <span className="flex items-center gap-1">🔴 TypeScript</span>
        </div>
      </div>
    );
  }

  if (isTwitter) {
    return (
      <div className="mt-2 max-w-md bg-surface border border-white/10 rounded-xl p-4 border-l-4 border-l-blue-400">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Twitter size={16} className="text-blue-400" />
            <span className="text-xs font-bold text-white">Twitter / X</span>
          </div>
        </div>
        <div className="flex gap-3">
           <div className="w-10 h-10 rounded-full bg-surface-hover shrink-0" />
           <div>
              <div className="flex items-center gap-1">
                 <span className="text-sm font-bold text-white">User Name</span>
                 <span className="text-xs text-foreground-faint">@username</span>
              </div>
              <p className="text-sm text-foreground-secondary mt-1">
                Twitter post content preview would be displayed here. 
                <span className="text-blue-400"> #Rift</span> <span className="text-blue-400">#Dev</span>
              </p>
           </div>
        </div>
      </div>
    );
  }

  // Generic Fallback Embed
  return (
    <div className="mt-2 max-w-md bg-surface/30 border border-white/10 rounded-lg p-3 flex gap-3 border-l-2 border-l-foreground-faint">
      <div className="p-2 bg-surface rounded flex items-center justify-center shrink-0 h-fit">
        <Globe size={20} className="text-foreground-muted" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-foreground-secondary uppercase mb-0.5">Website</h4>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-blue-400 hover:underline block truncate">
          {url}
        </a>
        <p className="text-xs text-foreground-muted mt-1 line-clamp-2">
          Bu bağlantı için önizleme oluşturulamadı, ancak güvenli bir şekilde ziyaret edebilirsiniz.
        </p>
      </div>
    </div>
  );
};

export default UrlEmbed;