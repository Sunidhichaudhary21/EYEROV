import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    iconWrap: 'bg-emerald-50 text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    iconWrap: 'bg-rose-50 text-rose-600',
    Icon: XCircle,
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-900',
    iconWrap: 'bg-amber-50 text-amber-600',
    Icon: AlertTriangle,
  },
  info: {
    container: 'border-brand-100 bg-white text-slate-900',
    iconWrap: 'bg-brand-50 text-brand-600',
    Icon: Info,
  },
};

export const ToastContainer = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-3 z-[60] flex flex-col gap-2.5 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-full sm:max-w-sm"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((item) => {
        const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
        const { Icon } = style;

        return (
          <div
            key={item.id}
            className={`pointer-events-auto animate-slide-in flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${style.container}`}
          >
            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              {item.title && (
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              )}
              <p className="text-xs leading-relaxed text-slate-600">{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
