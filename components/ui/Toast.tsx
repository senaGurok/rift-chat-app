// RISK: 🟢 LOW
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import { useNotificationStore, Toast as ToastType } from '../../stores/useNotificationStore';

const icons = {
  success: <CheckCircle className="text-success" size={20} />,
  error: <AlertOctagon className="text-danger" size={20} />,
  warning: <AlertTriangle className="text-warning" size={20} />,
  info: <Info className="text-info" size={20} />,
};

const bgColors = {
  success: 'bg-success/10 border-success/20',
  error: 'bg-danger/10 border-danger/20',
  warning: 'bg-warning/10 border-warning/20',
  info: 'bg-info/10 border-info/20',
};

const ToastItem: React.FC<{ toast: ToastType; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`
        w-80 md:w-96 p-4 rounded-xl backdrop-blur-xl border shadow-lg flex items-start gap-3 pointer-events-auto
        ${bgColors[toast.type]}
      `}
    >
      <div className="mt-0.5 shrink-0">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-foreground">{toast.title}</h4>
        {toast.message && <p className="text-xs text-foreground-secondary mt-1 leading-relaxed">{toast.message}</p>}
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-foreground-muted hover:text-foreground transition-colors duration-fast"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useNotificationStore();

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};