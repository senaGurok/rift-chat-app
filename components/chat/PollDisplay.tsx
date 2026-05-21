// RISK: 🟢 LOW
import React from 'react';
import { Poll } from '../../types';
import { BarChart2, CheckCircle2 } from 'lucide-react';
import { useChatStore } from '../../stores/useChatStore';

interface PollDisplayProps {
  poll: Poll;
  messageId: string;
  channelId: string;
  currentUserId: string;
}

const PollDisplay: React.FC<PollDisplayProps> = ({ poll, messageId, channelId, currentUserId }) => {
  const { votePoll } = useChatStore();

  const totalVotes = poll.options.reduce((acc, opt) => acc + opt.votes, 0);

  return (
    <div className="mt-2 w-full max-w-sm bg-surface rounded-xl border border-white/10 overflow-hidden">
      <div className="p-3 bg-surface/50 border-b border-white/5 flex items-start gap-2">
        <BarChart2 size={20} className="text-primary mt-0.5" />
        <div>
          <h4 className="font-bold text-white text-sm">{poll.question}</h4>
          <p className="text-xs text-foreground-muted mt-0.5">
            {poll.allowMultiple ? 'Çoklu seçim' : 'Tek seçim'} • {totalVotes} oy
          </p>
        </div>
      </div>
      
      <div className="p-2 space-y-2">
        {poll.options.map((option) => {
          const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
          const hasVoted = option.voters.includes(currentUserId);

          return (
            <button
              key={option.id}
              onClick={() => votePoll(channelId, messageId, option.id, currentUserId)}
              className="w-full relative group"
            >
              {/* Progress Background */}
              <div className="absolute inset-0 bg-white/5 rounded-lg overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ease-out ${hasVoted ? 'bg-primary/20' : 'bg-foreground-faint/10'}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              
              {/* Content */}
              <div className="relative p-2.5 flex items-center justify-between text-sm z-10">
                <div className="flex items-center gap-2">
                   {hasVoted ? (
                     <CheckCircle2 size={16} className="text-primary" />
                   ) : (
                     <div className="w-4 h-4 rounded-full border-2 border-foreground-faint group-hover:border-foreground-muted transition-colors" />
                   )}
                   <span className="text-white font-medium">{option.text}</span>
                </div>
                <span className="text-xs font-bold text-foreground-secondary">{percentage.toFixed(0)}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PollDisplay;