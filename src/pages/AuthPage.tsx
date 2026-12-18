import { useState, type FormEvent } from "react";
import { Icon } from "../components/Icons";
import { useApp } from "../context/AppContext";

export function AuthPage() {
  const { login, register } = useApp();
  const [mode, setMode] = useState<"login" | "register">(
    window.location.hash.includes("cadastro") ? "register" : "login",
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({ name, email, phone, password });
      } else {
        await login(email, password);
      }
      window.location.hash = "/conta";
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function quickLogin(presetEmail: string, presetPassword: string) {
    setError("");
    setSubmitting(true);
    try {
      await login(presetEmail, presetPassword);
      window.location.hash = "/conta";
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="access-page container">
      <div className="access-story">
        <div className="eyebrow">O SEU ESPAÇO NA SUPORTE-TRABALHOS</div>
        <h1>
          Uma conta.
          <br />
          <span>Mais proximidade.</span>
        </h1>
        <p>
          Acompanhe os seus pedidos, converse diretamente com a equipa e aprove as propostas
          preparadas para si.
        </p>
        <ul>
          <li>Histórico completo de pedidos e estados</li>
          <li>Mensagens organizadas por serviço e anexos</li>
          <li>Propostas transparentes guardadas em MySQL</li>
        </ul>
        <div className="account-demo-note">
          <strong>Contas prontas para testar a plataforma:</strong>
          <div className="quick-login-grid">
            <button
              type="button"
              className="quick-login-btn"
              disabled={submitting}
              onClick={() => quickLogin("cliente@suporte-trabalhos.pt", "Cliente123!")}
            >
              <span>Cliente</span>
              <small>cliente@suporte-trabalhos.pt</small>
            </button>
            <button
              type="button"
              className="quick-login-btn"
              disabled={submitting}
              onClick={() => quickLogin("admin@suporte-trabalhos.pt", "Admin123!")}
            >
              <span>Administrador</span>
              <small>admin@suporte-trabalhos.pt</small>
            </button>
          </div>
        </div>
      </div>

      <form className="access-card" onSubmit={handleSubmit}>
        <div className="access-modes">
          <button
            type="button"
            className={mode === "login" ? "selected" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Entrar
          </button>
          <button
            type="button"
            className={mode === "register" ? "selected" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Criar conta
          </button>
        </div>

        <h2>{mode === "register" ? "Criar a sua conta." : "Que bom ter consigo."}</h2>
        <p>
          {mode === "register"
            ? "Se já enviou um pedido com o mesmo email, ele será associado automaticamente."
            : "Entre com o seu email e palavra-passe para aceder aos seus pedidos e mensagens."}
        </p>

        {mode === "register" && (
          <div className="form-row-compact">
            <label>
              Nome completo
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: João Pereira"
                maxLength={120}
                required
              />
            </label>
            <label>
              Telefone (opcional)
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+351 912 000 000"
                maxLength={32}
              />
            </label>
          </div>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.pt"
            required
            autoComplete="email"
          />
        </label>

        <label>
          Palavra-passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "register" ? "Mínimo 6 caracteres" : "A sua palavra-passe"}
            minLength={mode === "register" ? 6 : 1}
            required
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting
            ? "A processar…"
            : mode === "register"
              ? "Criar conta e entrar"
              : "Entrar na plataforma"}
          <Icon size={17} />
        </button>
      </form>
    </section>
  );
}
