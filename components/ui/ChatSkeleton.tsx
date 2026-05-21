// RISK: 🟢 LOW
import React from 'react';

const ChatSkeleton: React.FC = () => {
  return (
    <div className="flex-1 p-4 space-y-6 overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex gap-4 opacity-70 relative overflow-hidden group">
          {/* Shimmer Effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent z-10 pointer-events-none" />
          
          {/* Avatar Skeleton */}
          <div className="w-10 h-10 rounded-full bg-white/5 shrink-0 animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
          
          <div className="flex-1 space-y-2 py-1">
            {/* Header (Name + Time) */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-24 bg-white/10 rounded animate-pulse" style={{ animationDelay: `${i * 100 + 50}ms` }} />
              <div className="h-3 w-12 bg-white/5 rounded animate-pulse" style={{ animationDelay: `${i * 100 + 100}ms` }} />
            </div>
            
            {/* Message Body Lines (Randomized lengths) */}
            <div className="space-y-1.5">
              <div className="h-3.5 bg-white/5 rounded w-[80%] animate-pulse" style={{ animationDelay: `${i * 100 + 150}ms` }} />
              {i % 2 === 0 && (
                <div className="h-3.5 bg-white/5 rounded w-[50%] animate-pulse" style={{ animationDelay: `${i * 100 + 200}ms` }} />
              )}
              {i % 3 === 0 && (
                <div className="h-3.5 bg-white/5 rounded w-[65%] animate-pulse" style={{ animationDelay: `${i * 100 + 250}ms` }} />
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatSkeleton;