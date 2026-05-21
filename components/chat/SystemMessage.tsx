// RISK: 🟢 LOW
import React from 'react';
import { ArrowRight, Zap, Hash } from 'lucide-react';
import { Message } from '../../stores/useChatStore';

interface SystemMessageProps {
  message: Message;
}

const SystemMessage: React.FC<SystemMessageProps> = ({ message }) => {
  const isJoin = message.content.includes('belirdi');
  const isBoost = message.content.includes('takviye');
  
  const Icon = isBoost ? Zap : (isJoin ? ArrowRight : Hash);
  const colorClass = isBoost ? 'text-pink-400' : 'text-green-400';

  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="group flex items-center gap-4 px-4 py-1 hover:bg-black/10 transition-colors mt-1 mb-1 opacity-80 hover:opacity-100">
      <div className="w-[50px] flex justify-center shrink-0">
         <Icon size={18} className={colorClass} />
      </div>
      <div className="flex-1 min-w-0 flex items-center gap-2">
         <span className="text-sm font-bold text-white cursor-pointer hover:underline">
            {message.user.displayName || message.user.username}
         </span>
         <span className="text-sm text-foreground-secondary">
            {message.content}
         </span>
         <span className="text-[10px] text-foreground-faint ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {time}
         </span>
      </div>
    </div>
  );
};

export default SystemMessage;