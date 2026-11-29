import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types.ts';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed top-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.variant === 'success';
        const isError = toast.variant === 'error';

        const borderClass = isSuccess
          ? 'border-[#22C55E]/40 shadow-[0_14px_36px_-10px_rgba(34,197,94,0.28)]'
          : isError
            ? 'border-[#F87171]/40 shadow-[0_14px_36px_-10px_rgba(248,113,113,0.28)]'
            : 'border-[#8B5CF6]/40 shadow-[0_14px_36px_-10px_rgba(139,92,246,0.28)]';

        const barColorClass = isSuccess
          ? 'bg-[#22C55E]'
          : isError
            ? 'bg-[#F87171]'
            : 'bg-[#8B5CF6]';

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in pointer-events-auto relative overflow-hidden rounded-2xl border ${borderClass} bg-[#101629]/90 px-4 py-3.5 backdrop-blur-2xl`}
          >
            <div className="flex items-center gap-3">
              {isSuccess ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22C55E]" />
              ) : isError ? (
                <AlertCircle className="h-5 w-5 shrink-0 text-[#F87171]" />
              ) : (
                <Info className="h-5 w-5 shrink-0 text-[#8B5CF6]" />
              )}

              <p className="flex-1 text-sm font-medium text-[#F8FAFC]">
                {toast.message}
              </p>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Remaining display time bar */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-0.5 bg-white/5"
            >
              <div
                className={`animate-toast-progress h-full w-full ${barColorClass}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
