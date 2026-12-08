import { Check, X } from 'lucide-react';

export default function Toast({ toast, onAction, onClose }) {
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast-icon" aria-hidden="true">
        <Check size={14} strokeWidth={2.6} />
      </span>
      <p>{toast.message}</p>
      {toast.action && (
        <button type="button" className="toast-action" onClick={onAction}>
          {toast.action.label}
        </button>
      )}
      <button type="button" className="toast-close" aria-label="Dismiss notification" onClick={onClose}>
        <X size={13} strokeWidth={2.2} />
      </button>
    </div>
  );
}
