import { X } from 'lucide-react';
import { useToast } from './toast.ts';
import './Toaster.css';

export function Toaster() {
  const { toasts, dismiss } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="toaster">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast--${t.variant}`}
          role={t.variant === 'error' ? 'alert' : 'status'}
          onClick={() => dismiss(t.id)}
        >
          {t.message}
          {t.isSticky && (
            <button type="button" className="toast-close" aria-label="Close">
              <X size={16} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
