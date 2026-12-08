import React, { useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flame,
  Info,
  X,
} from 'lucide-react';
import { Priority } from '../../types/lifeos';
import { useLifeOS } from '../../context/LifeOSContext';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', style, children, ...props }) => {
  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs gap-1.5 min-h-[32px]'
      : size === 'lg'
        ? 'px-5 py-2.5 text-sm gap-2 min-h-[44px]'
        : 'px-4 py-2 text-sm gap-2 min-h-[38px]';

  const variantStyle: React.CSSProperties =
    variant === 'primary'
      ? {
          backgroundColor: 'var(--lifeos-button)',
          color: 'var(--lifeos-button-text)',
          borderRadius: 'calc(var(--lifeos-radius) - 2px)',
        }
      : variant === 'secondary'
        ? {
            backgroundColor: 'var(--lifeos-card)',
            color: 'var(--lifeos-text)',
            border: '1px solid var(--lifeos-border)',
            borderRadius: 'calc(var(--lifeos-radius) - 2px)',
          }
        : variant === 'danger'
          ? {
              backgroundColor: 'var(--lifeos-error)',
              color: '#ffffff',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            }
          : {
              backgroundColor: 'transparent',
              color: 'var(--lifeos-text)',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            };

  return (
    <button
      {...props}
      style={{ ...variantStyle, ...style }}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${sizeClasses} ${className}`}
    >
      {children}
    </button>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lifeos-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}
        style={{
          backgroundColor: 'var(--lifeos-card)',
          color: 'var(--lifeos-text)',
          border: '1px solid var(--lifeos-border)',
          borderRadius: 'var(--lifeos-radius)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
        }}
      >
        <div
          className="flex items-start justify-between gap-4 px-5 py-4"
          style={{ borderBottom: '1px solid var(--lifeos-border)' }}
        >
          <div className="min-w-0">
            <h2 id="lifeos-modal-title" className="text-base font-semibold leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-md transition-colors shrink-0 cursor-pointer"
            style={{ color: 'var(--lifeos-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = true }) => {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--lifeos-text)' }}>
        {message}
      </p>
      <div className="flex items-center justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export const PriorityLabel: React.FC<{ priority: Priority }> = ({ priority }) => {
  const map: Record<Priority, { label: string; colorVar: string; Icon: React.FC<{ className?: string }> }> = {
    low: { label: 'Low', colorVar: 'var(--lifeos-muted)', Icon: ArrowDown },
    medium: { label: 'Medium', colorVar: 'var(--lifeos-accent)', Icon: ArrowRight },
    high: { label: 'High', colorVar: 'var(--lifeos-warning)', Icon: ArrowUp },
    urgent: { label: 'Urgent', colorVar: 'var(--lifeos-error)', Icon: Flame },
  };
  const cfg = map[priority];
  const Icon = cfg.Icon;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: cfg.colorVar }}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => {
  return (
    <div
      className="flex flex-col items-center justify-center text-center py-10 px-6"
      style={{
        border: '1px dashed var(--lifeos-border)',
        borderRadius: 'var(--lifeos-radius)',
      }}
    >
      <div
        className="w-11 h-11 flex items-center justify-center mb-3 rounded-lg"
        style={{ backgroundColor: 'var(--lifeos-hover)', color: 'var(--lifeos-muted)' }}
      >
        {icon}
      </div>
      <h3 className="text-sm font-semibold mb-1">{title}</h3>
      <p className="text-xs max-w-sm mb-4" style={{ color: 'var(--lifeos-muted)' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLifeOS();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon =
          t.variant === 'success'
            ? CheckCircle2
            : t.variant === 'warning'
              ? AlertTriangle
              : t.variant === 'error'
                ? AlertCircle
                : Info;
        const accentColor =
          t.variant === 'success'
            ? 'var(--lifeos-success)'
            : t.variant === 'warning'
              ? 'var(--lifeos-warning)'
              : t.variant === 'error'
                ? 'var(--lifeos-error)'
                : 'var(--lifeos-accent)';

        return (
          <div
            key={t.id}
            className="flex items-start gap-3 p-3.5 text-sm"
            style={{
              backgroundColor: 'var(--lifeos-card)',
              color: 'var(--lifeos-text)',
              border: '1px solid var(--lifeos-border)',
              borderRadius: 'var(--lifeos-radius)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.14)',
            }}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-xs leading-snug">{t.title}</p>
              {t.description && (
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--lifeos-muted)' }}>
                  {t.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {t.onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    t.onUndo?.();
                    dismissToast(t.id);
                  }}
                  className="text-xs font-semibold px-2 py-1 rounded cursor-pointer"
                  style={{ color: 'var(--lifeos-accent)', backgroundColor: 'var(--lifeos-highlight)' }}
                >
                  {t.undoLabel ?? 'Undo'}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded cursor-pointer"
                style={{ color: 'var(--lifeos-muted)' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
