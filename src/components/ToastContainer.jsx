import React from 'react';
import { useApp } from '../context/AppContext';
import Icon from './Icon';

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map(t => (
        <div
          key={t.id}
          className="toast"
          role="alert"
          onClick={() => removeToast(t.id)}
          style={{ cursor: 'pointer' }}
        >
          <span className="toast-icon" aria-hidden="true"><Icon name={t.icon} /></span>
          <div className="toast-text">
            <strong>{t.title}</strong>
            <span>{t.message}</span>
          </div>
          <button
            style={{ background: 'none', border: 'none', fontSize: '1rem', cursor: 'pointer', color: 'var(--text-muted)', padding: '0 0.25rem' }}
            onClick={(e) => { e.stopPropagation(); removeToast(t.id); }}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
