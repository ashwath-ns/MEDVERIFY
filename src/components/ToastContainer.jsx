import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useMedVerify } from '../context/MedVerifyContext';

export function ToastContainer() {
  const { toast, setToast } = useMedVerify();
  if (!toast) return null;

  const styles = {
    success: 'bg-success-container text-on-success-container border-success-border',
    warning: 'bg-warning-container text-on-warning-container border-warning-border',
    error: 'bg-error-container text-on-error-container border-error-border',
    info: 'bg-primary-container text-on-primary-container border-primary-border',
  };

  const Icon =
    toast.variant === 'success'
      ? CheckCircle2
      : toast.variant === 'warning'
        ? AlertTriangle
        : toast.variant === 'error'
          ? XCircle
          : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[100] max-w-sm w-[calc(100%-2.5rem)] px-4 py-3 rounded-lg border shadow-lg flex items-center gap-3 mv-toast-in ${styles[toast.variant] || styles.info}`}
    >
      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
      <p className="font-label text-label-md flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={() => setToast(null)}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-black/5 transition-colors"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
