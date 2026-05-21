// RISK: 🟢 LOW
import React from 'react';

interface DateDividerProps {
  date: string; // ISO Date String
}

const DateDivider: React.FC<DateDividerProps> = ({ date }) => {
  const dateObj = new Date(date);
  const today = new Date();
  
  let label = dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  // Reset times to compare just the dates
  const d1 = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const d2 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dYesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);

  if (d1.getTime() === d2.getTime()) {
    label = 'Bugün';
  } else if (d1.getTime() === dYesterday.getTime()) {
    label = 'Dün';
  }

  return (
    <div className="flex items-center my-6 px-4 select-none group">
      <div className="flex-1 h-[1px] bg-white/5 group-hover:bg-white/10 transition-colors" />
      <span className="mx-2 px-3 py-0.5 text-[11px] font-bold text-foreground-muted uppercase bg-surface border border-white/5 rounded-full shadow-sm group-hover:text-foreground-secondary group-hover:border-white/10 transition-colors">
        {label}
      </span>
      <div className="flex-1 h-[1px] bg-white/5 group-hover:bg-white/10 transition-colors" />
    </div>
  );
};

export default DateDivider;