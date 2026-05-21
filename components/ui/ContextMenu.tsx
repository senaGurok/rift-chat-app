// RISK: 🟢 LOW
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContextMenuStore } from '../../stores/useContextMenuStore';
import GlassPane from './GlassPane';

const ContextMenu: React.FC = () => {
  const { isOpen, position, items, closeContextMenu } = useContextMenuStore();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClick = () => closeContextMenu();
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [closeContextMenu]);

  // Adjust position to viewport
  const adjustedPosition = { ...position };
  if (typeof window !== 'undefined') {
    if (position.x + 200 > window.innerWidth) adjustedPosition.x = window.innerWidth - 220;
    if (position.y + items.length * 40 > window.innerHeight) adjustedPosition.y = window.innerHeight - (items.length * 40 + 20);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.1 }}
          style={{ top: adjustedPosition.y, left: adjustedPosition.x }}
          className="fixed z-[9999] min-w-[200px]"
        >
          <GlassPane className="p-1.5 flex flex-col gap-1 overflow-hidden" intensity="high">
            {items.map((item, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!item.disabled) {
                    item.action();
                    closeContextMenu();
                  }
                }}
                disabled={item.disabled}
                className={`
                  flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left
                  ${item.danger 
                    ? 'text-danger hover:bg-danger/10 hover:text-danger-muted' 
                    : 'text-foreground-secondary hover:bg-primary hover:text-white'}
                  ${item.disabled ? 'opacity-50 cursor-not-allowed hover:bg-transparent' : ''}
                `}
              >
                {item.icon && <span className="w-4 h-4">{item.icon}</span>}
                {item.label}
              </button>
            ))}
          </GlassPane>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ContextMenu;