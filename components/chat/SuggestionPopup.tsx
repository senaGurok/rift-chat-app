import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Terminal, AtSign } from 'lucide-react';
import GlassPane from '../ui/GlassPane';

export interface SuggestionItem {
  id: string;
  type: 'command' | 'user';
  label: string; // Command name or Username
  subLabel?: string; // Description or Discriminator
  icon?: string; // Avatar URL for user
  value: string; // Value to insert
}

interface SuggestionPopupProps {
  isOpen: boolean;
  items: SuggestionItem[];
  selectedIndex: number;
  onSelect: (item: SuggestionItem) => void;
  position: 'top' | 'bottom';
}

const SuggestionPopup: React.FC<SuggestionPopupProps> = ({ 
  isOpen, 
  items, 
  selectedIndex, 
  onSelect,
  position = 'top'
}) => {
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // Auto-scroll to selected item
  useEffect(() => {
    if (isOpen && itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [selectedIndex, isOpen]);

  if (!isOpen || items.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.1 }}
        className={`absolute left-4 right-4 z-50 ${position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
      >
        <GlassPane className="max-h-60 overflow-y-auto custom-scrollbar p-2 flex flex-col gap-1 shadow-2xl border-primary/20" intensity="high">
          <div className="px-2 py-1 text-[10px] font-bold text-foreground-muted uppercase tracking-wider mb-1">
            {items[0].type === 'command' ? 'KOMUTLAR' : 'ÜYELER'}
          </div>
          
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={el => { itemRefs.current[index] = el; }}
              onClick={() => onSelect(item)}
              className={`
                flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all
                ${index === selectedIndex 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' 
                  : 'text-foreground-secondary hover:bg-white/5'}
              `}
            >
              {/* Icon */}
              <div className="shrink-0">
                {item.type === 'command' ? (
                  <div className={`p-1.5 rounded-lg ${index === selectedIndex ? 'bg-white/20' : 'bg-black/20'}`}>
                    <Terminal size={16} />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-surface">
                    {item.icon ? (
                      <img src={item.icon} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-surface-hover">
                        <User size={16} />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm truncate">{item.label}</span>
                  {item.type === 'command' && <span className="text-xs opacity-70 font-mono">{item.value}</span>}
                </div>
                {item.subLabel && (
                  <div className={`text-xs truncate ${index === selectedIndex ? 'text-white/70' : 'text-foreground-faint'}`}>
                    {item.subLabel}
                  </div>
                )}
              </div>
            </button>
          ))}
        </GlassPane>
      </motion.div>
    </AnimatePresence>
  );
};

export default SuggestionPopup;