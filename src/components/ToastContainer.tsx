import { useApp } from "../context/AppContext";
import { Icon } from "./Icons";

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-label="Notificações do sistema">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "close" : "check"} size={16} />
          <span>{toast.text}</span>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => dismissToast(toast.id)}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
