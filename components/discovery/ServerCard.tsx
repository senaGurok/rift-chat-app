// RISK: 🟢 LOW
import React from 'react';
import { Users, Shield, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Server } from '../../types';
import GlassPane from '../ui/GlassPane';

interface ServerCardProps {
  server: Partial<Server> & { bannerUrl?: string; tags?: string[] };
  onClick?: () => void;
}

const ServerCard: React.FC<ServerCardProps> = ({ server, onClick }) => {
  return (
    <div onClick={onClick} className="group relative cursor-pointer h-full">
      {/* Glow Effect behind card */}
      <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/20 to-transparent rounded-[24px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md -z-10" />
      
      <GlassPane 
        className="h-full overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 !rounded-[24px] !border-white/5 group-hover:!border-white/10 bg-[#0f0f12]" 
        intensity="medium"
      >
        {/* Banner Image */}
        <div className="h-36 relative overflow-hidden bg-surface">
          <img 
            src={server.bannerUrl || `https://picsum.photos/seed/${server.id}/400/200`} 
            alt={server.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f12] via-transparent to-transparent" />
          
          {/* Presence Badge (Top Right) */}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full border border-white/10 flex items-center gap-1.5">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
             <span className="text-[10px] font-bold text-white">{server.presenceCount?.toLocaleString()}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 pt-4 relative flex-1 flex flex-col">
          {/* Floating Icon */}
          <div className="absolute -top-10 left-5 p-1 bg-[#0f0f12] rounded-2xl shadow-xl">
            <img 
              src={server.iconUrl} 
              alt="Icon" 
              className="w-12 h-12 rounded-xl object-cover"
            />
          </div>

          <div className="mb-2 mt-2 pl-1">
            <h3 className="text-white font-bold text-lg flex items-center gap-1.5 leading-tight">
              {server.name}
              {server.isVerified && (
                <CheckCircle2 size={14} className="text-primary fill-primary/20" />
              )}
            </h3>
            <div className="flex items-center gap-3 text-xs text-foreground-muted mt-1">
              <span className="flex items-center gap-1">
                <Users size={12} /> {server.memberCount?.toLocaleString()} Üye
              </span>
            </div>
          </div>

          <p className="text-xs text-foreground-secondary line-clamp-2 mb-4 flex-1 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
            {server.description || "Bu topluluk henüz bir açıklama girmedi, ancak harika insanlarla dolu olduğuna eminiz."}
          </p>
          
          {/* Tags */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
             <div className="flex gap-1 overflow-hidden mask-linear-fade-right">
                {(server.tags || ['Topluluk']).slice(0, 2).map((tag, i) => (
                  <span key={i} className="text-[10px] px-2 py-1 rounded bg-white/5 text-foreground-secondary border border-white/5 whitespace-nowrap">
                    {tag}
                  </span>
                ))}
             </div>
             
             {/* Action Icon */}
             <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                <ArrowRight size={14} />
             </div>
          </div>
        </div>
      </GlassPane>
    </div>
  );
};

export default ServerCard;