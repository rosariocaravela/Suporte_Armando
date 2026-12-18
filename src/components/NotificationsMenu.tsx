import { useState } from "react";
import { useApp } from "../context/AppContext";
import { formatDate } from "../utils/format";
import { Icon } from "./Icons";

export function NotificationsMenu() {
  const { user, notifications, markNotificationRead } = useApp();
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="notifications">
      <button
        type="button"
        className="notification-toggle"
        aria-label={`Notificações${unreadCount ? `, ${unreadCount} por ler` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" size={20} />
        {unreadCount > 0 && <span>{unreadCount}</span>}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="notification-dismiss"
            aria-label="Fechar notificações"
            onClick={() => setOpen(false)}
          />
          <section className="notification-panel" aria-label="Notificações">
            <header>
              <div>
                <strong>As suas notificações</strong>
                <small>{user ? "Sincronizado com MySQL" : "Inicie sessão para acompanhar"}</small>
              </div>
              <button
                type="button"
                aria-label="Fechar notificações"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </header>

            {!user ? (
              <div className="notification-empty">
                <Icon name="bell" size={24} />
                <strong>Entre na sua conta</strong>
                <p>Faça login para ver atualizações dos seus pedidos e propostas.</p>
                <a
                  href="#/entrar"
                  className="button button-primary"
                  style={{ marginTop: "14px", width: "100%" }}
                  onClick={() => setOpen(false)}
                >
                  Entrar na plataforma
                </a>
              </div>
            ) : notifications.length > 0 ? (
              <>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="mark-all"
                    onClick={() => markNotificationRead()}
                  >
                    Marcar todas como lidas
                  </button>
                )}
                {notifications.map((n) => (
                  <a
                    key={n.id}
                    href="#/conta"
                    className={`notification-item ${n.isRead ? "" : "unread"}`}
                    onClick={() => {
                      if (!n.isRead) markNotificationRead(n.id);
                      setOpen(false);
                    }}
                  >
                    <i />
                    <div>
                      <strong>{n.title}</strong>
                      <p>{n.body}</p>
                      <small>{formatDate(n.createdAt)}</small>
                    </div>
                  </a>
                ))}
              </>
            ) : (
              <div className="notification-empty">
                <Icon name="bell" size={24} />
                <strong>Tudo em dia.</strong>
                <p>As atualizações dos seus pedidos e propostas aparecem aqui.</p>
              </div>
            )}

            <footer>Atualizações em tempo real na base de dados.</footer>
          </section>
        </>
      )}
    </div>
  );
}
