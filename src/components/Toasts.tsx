import { useApp } from '../lib/store'
import { Icon } from './Icons'

export function Toasts() {
  const { toasts, dismissToast } = useApp()

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role="status">
          <span className="toast-icon">
            <Icon name={toast.tone === 'error' ? 'close' : 'check'} size={15} />
          </span>
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
