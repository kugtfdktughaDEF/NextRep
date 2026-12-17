import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { SuccessCheckmark } from '../components/ui/MotionPrimitives';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, variant, durationMs = 3600 }: Omit<ToastItem, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, variant, durationMs }]);

      if (durationMs > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, durationMs);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none safe-area-pb"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const borderTone =
              toast.variant === 'success'
                ? 'border-emerald-500/40'
                : toast.variant === 'error'
                ? 'border-red-500/40'
                : toast.variant === 'warning'
                ? 'border-amber-500/40'
                : 'border-[#FF7A00]/40';

            const iconNode =
              toast.variant === 'success' ? (
                <SuccessCheckmark size={18} className="text-emerald-400" />
              ) : toast.variant === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              ) : toast.variant === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[#FF7A00] shrink-0" />
              );

            return (
              <motion.div
                key={toast.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-auto bg-[#16161A]/95 backdrop-blur-md border ${borderTone} rounded-2xl p-3.5 shadow-2xl shadow-black/60 flex items-start gap-3`}
              >
                <div className="mt-0.5">{iconNode}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white leading-snug">{toast.title}</p>
                  {toast.message && (
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{toast.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="text-gray-500 hover:text-white p-1 rounded-lg transition-colors nr-btn-press"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => '',
      dismissToast: () => {}
    };
  }
  return ctx;
}
