import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { ToastItem, dismissToast, subscribeToasts } from '../services/toastService';

const STYLES: Record<ToastItem['type'], { wrap: string; icon: React.ReactNode }> = {
  success: {
    wrap: 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200',
    icon: <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />,
  },
  info: {
    wrap: 'bg-indigo-50 dark:bg-indigo-950/90 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200',
    icon: <Info size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />,
  },
  warning: {
    wrap: 'bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200',
    icon: <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />,
  },
  error: {
    wrap: 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200',
    icon: <XCircle size={16} className="text-rose-600 dark:text-rose-400 shrink-0" />,
  },
};

const ToastContainer: React.FC = () => {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => subscribeToasts(setItems), []);

  if (items.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map(item => {
        const style = STYLES[item.type];
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lg backdrop-blur-sm text-xs font-medium transition-all animate-in fade-in slide-in-from-bottom-2 duration-200 ${style.wrap}`}
            role="status"
          >
            {style.icon}
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              onClick={() => dismissToast(item.id)}
              className="opacity-60 hover:opacity-100 transition-opacity shrink-0"
              aria-label="Dismiss message"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
