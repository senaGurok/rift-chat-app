// RISK: 🟢 LOW
import React from 'react';

// Sol Menü (Sunucu Listesi) İskeleti
export const ServerRailSkeleton: React.FC = () => {
  return (
    <div className="w-[72px] h-full flex flex-col items-center py-3 gap-2 bg-black/20 backdrop-blur-2xl border-r border-white/5 z-20">
      {/* Home Button Placeholder */}
      <div className="w-12 h-12 rounded-[24px] bg-white/10 animate-pulse" />
      
      <div className="w-8 h-[2px] bg-white/5 rounded-full my-1" />
      
      {/* Server Icons */}
      {[...Array(5)].map((_, i) => (
        <div key={i} className="w-12 h-12 rounded-[24px] bg-white/5 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
      ))}
      
      <div className="w-8 h-[2px] bg-white/5 rounded-full my-1" />
      
      {/* Add Button */}
      <div className="w-12 h-12 rounded-[24px] bg-white/5 animate-pulse" />
    </div>
  );
};

// Kanal Listesi İskeleti
export const ChannelSidebarSkeleton: React.FC = () => {
  return (
    <div className="w-60 h-full flex flex-col bg-surface/40 backdrop-blur-xl border-r border-white/5">
      {/* Header */}
      <div className="h-12 w-full border-b border-white/5 bg-white/5 animate-pulse mb-4" />
      
      {/* Categories & Channels */}
      <div className="px-2 space-y-6">
        {[...Array(3)].map((_, catIndex) => (
          <div key={catIndex} className="space-y-2">
            {/* Category Header */}
            <div className="flex items-center gap-1 px-1">
               <div className="w-3 h-3 bg-white/10 rounded animate-pulse" />
               <div className="w-24 h-3 bg-white/10 rounded animate-pulse" />
            </div>
            
            {/* Channels */}
            {[...Array(4)].map((_, chanIndex) => (
              <div key={chanIndex} className="h-8 w-full bg-white/5 rounded-lg animate-pulse" style={{ animationDelay: `${chanIndex * 0.05}s` }} />
            ))}
          </div>
        ))}
      </div>
      
      {/* User Area Footer */}
      <div className="mt-auto h-[52px] bg-surface/60 border-t border-white/5 flex items-center px-2 gap-2">
         <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
         <div className="flex-1 space-y-1">
            <div className="w-20 h-3 bg-white/10 rounded animate-pulse" />
            <div className="w-12 h-2 bg-white/5 rounded animate-pulse" />
         </div>
      </div>
    </div>
  );
};

// Üye Listesi İskeleti
export const MemberListSkeleton: React.FC = () => {
  return (
    <div className="w-60 h-full bg-surface/40 backdrop-blur-xl border-l border-white/5 flex flex-col p-3">
      {/* Role Group 1 */}
      <div className="mb-6">
         <div className="w-16 h-3 bg-white/10 rounded mb-2 animate-pulse" />
         <div className="space-y-1">
            {[...Array(3)].map((_, i) => (
               <div key={i} className="flex items-center gap-2 px-2 py-1.5">
                  <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
                  <div className="flex-1 space-y-1">
                     <div className="w-24 h-3 bg-white/10 rounded animate-pulse" />
                     <div className="w-16 h-2 bg-white/5 rounded animate-pulse" />
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* Role Group 2 */}
      <div>
         <div className="w-20 h-3 bg-white/10 rounded mb-2 animate-pulse" />
         <div className="space-y-1">
            {[...Array(5)].map((_, i) => (
               <div key={i} className="flex items-center gap-2 px-2 py-1.5">
                  <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
                  <div className="flex-1 space-y-1">
                     <div className="w-20 h-3 bg-white/10 rounded animate-pulse" />
                  </div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};
