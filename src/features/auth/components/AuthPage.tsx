import { useState, type FormEvent } from "react";
import { Icon } from "../../../components/shared/Icons";
import { useApp } from "../../../context/AppContext";
import { authProvider } from "../../../config/auth";

function readError(error: unknown): string {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function AuthPage() {
  const { login, requestPasswordRecovery } = useApp();
  const [recovery, setRecovery] = useState(
    window.location.hash.includes("recuperar-palavra-passe"),
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      if (recovery) {
        await requestPasswordRecovery(email);
        setNotice(
          "Se existir uma conta administrativa associada a este endereço, receberá instruções para recuperar a palavra-passe.",
        );
        return;
      }
      await login(email, password);
      window.location.hash = "/administrador";
    } catch (submitError) {
      setError(readError(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="access-page container">
      <div className="access-story">
        <div className="eyebrow">ÁREA RESERVADA</div>
        <h1>
          Gestão segura.
          <br />
          <span>Atendimento próximo.</span>
        </h1>
        <p>
          O painel administrativo está disponível apenas para utilizadores previamente autorizados.
        </p>
        <ul>
          <li>Pedidos e dados dos clientes protegidos</li>
          <li>Histórico de atendimento centralizado</li>
          <li>Acesso controlado por perfil administrativo</li>
        </ul>
      </div>

      <form className="access-card" onSubmit={handleSubmit}>
        <h2>{recovery ? "Recuperar acesso." : "Acesso administrativo."}</h2>
        <p>
          {recovery
            ? authProvider === "supabase"
              ? "Indique o email autorizado e enviaremos instruções para definir uma nova palavra-passe."
              : "A recuperação segura ficará disponível quando Supabase Auth estiver ativo."
            : "Entre com o email e a palavra-passe da sua conta administrativa."}
        </p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@suporte.co.mz"
            required
            autoComplete="email"
          />
        </label>

        {!recovery && (
          <label>
            Palavra-passe
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="A sua palavra-passe"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                aria-pressed={showPassword}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
          </label>
        )}

        {recovery ? (
          <button
            type="button"
            className="access-back access-recovery-link"
            onClick={() => {
              setRecovery(false);
              setError("");
              setNotice("");
            }}
          >
            Voltar ao início de sessão
          </button>
        ) : (
          <a className="access-back access-recovery-link" href="#/recuperar-palavra-passe">
            Esqueci-me da palavra-passe
          </a>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="form-success" role="status">
            {notice}
          </p>
        )}

        <button
          className="button button-primary"
          type="submit"
          disabled={submitting || (recovery && authProvider !== "supabase")}
        >
          {submitting ? "A processar…" : recovery ? "Enviar instruções" : "Entrar no painel"}
          <Icon size={17} />
        </button>
      </form>
    </section>
  );
}
