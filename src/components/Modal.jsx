import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[1px] flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl w-full ${maxWidth} shadow-xl flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
