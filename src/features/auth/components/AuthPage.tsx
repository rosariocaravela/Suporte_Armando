import { useState, type FormEvent } from "react";
import { useApp } from "../../../context/AppContext";
import { Icon } from "../../../components/shared/Icons";
import { authService } from "../services/authService";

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
  const [notice, setNotice] = useState("");
  const [resending, setResending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({ name, email, phone, password });
        setPassword("");
        setMode("login");
        setNotice(
          "Conta criada. Enviámos um link de confirmação para o seu email. Confirme-o antes de iniciar sessão.",
        );
        return;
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

  async function resendVerification() {
    setError("");
    setNotice("");
    setResending(true);
    try {
      const result = await authService.resendVerification(email);
      setNotice(result.message);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setResending(false);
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
          <strong>Confirmação de email</strong>
          <p>
            Para proteger os seus pedidos, confirme que controla o endereço de email antes de aceder
            à sua conta.
          </p>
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
              setNotice("");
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
              setNotice("");
            }}
          >
            Criar conta
          </button>
        </div>

        <h2>{mode === "register" ? "Criar a sua conta." : "Que bom ter consigo."}</h2>
        <p>
          {mode === "register"
            ? "Depois de criar a conta, enviaremos um link para confirmar o seu email."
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
        {error.toLocaleLowerCase().includes("confirme") && (
          <button
            className="button button-secondary"
            type="button"
            onClick={resendVerification}
            disabled={resending || !email}
          >
            {resending ? "A enviar…" : "Reenviar link de confirmação"}
          </button>
        )}
        {notice && (
          <p className="form-success" role="status">
            {notice}
          </p>
        )}

        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting
            ? "A processar…"
            : mode === "register"
              ? "Criar conta"
              : "Entrar na plataforma"}
          <Icon size={17} />
        </button>
      </form>
    </section>
  );
}
