import { useState, type FormEvent } from "react";
import { Icon } from "../../../components/shared/Icons";
import { useApp } from "../../../context/AppContext";
import { authProvider } from "../../../config/auth";
import { normalizePhoneNumber } from "@shared/phone";
import { authService } from "../services/authService";

type AuthMode = "login" | "register" | "recovery";

function readError(error: unknown): string {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function AuthPage() {
  const { login, register, resendSignupOtp, requestPasswordRecovery } = useApp();
  const [mode, setMode] = useState<AuthMode>(
    window.location.hash.includes("cadastro")
      ? "register"
      : window.location.hash.includes("recuperar-palavra-passe")
        ? "recovery"
        : "login",
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        const normalizedPhone = normalizePhoneNumber(phone);
        if (!normalizedPhone) throw new Error("Indique um número de telefone válido.");
        if (password !== confirmPassword) {
          throw new Error("As palavras-passe não coincidem.");
        }
        const otpRequired = await register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: normalizedPhone,
          password,
        });
        setPassword("");
        setConfirmPassword("");
        if (otpRequired) {
          sessionStorage.setItem("st_pending_verification_email", email.trim().toLowerCase());
          sessionStorage.setItem("st_signup_otp_sent_at", String(Date.now()));
          window.location.hash = "/verificar-email";
          return;
        }
        setMode("login");
        setNotice(
          authProvider === "supabase"
            ? "Se o endereço puder ser registado, receberá as instruções de confirmação."
            : "Conta criada. Enviámos um link de confirmação para o seu email. Confirme-o antes de iniciar sessão.",
        );
        return;
      }

      if (mode === "recovery") {
        await requestPasswordRecovery(email);
        setNotice(
          "Se existir uma conta associada a este endereço, receberá instruções para recuperar a palavra-passe.",
        );
        return;
      }

      await login(email, password);
      window.location.hash = "/conta";
    } catch (submitError) {
      setError(readError(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  async function resendVerification() {
    setError("");
    setNotice("");
    setResending(true);
    try {
      if (authProvider === "supabase") {
        const normalizedEmail = email.trim().toLowerCase();
        await resendSignupOtp(normalizedEmail);
        sessionStorage.setItem("st_pending_verification_email", normalizedEmail);
        sessionStorage.setItem("st_signup_otp_sent_at", String(Date.now()));
        window.location.hash = "/verificar-email";
      } else {
        const result = await authService.resendVerification(email);
        setNotice(result.message);
      }
    } catch (resendError) {
      setError(readError(resendError));
    } finally {
      setResending(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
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
          <li>Propostas transparentes guardadas na sua área de cliente</li>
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
        {mode !== "recovery" && (
          <div className="access-modes">
            <button
              type="button"
              className={mode === "login" ? "selected" : ""}
              onClick={() => changeMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              className={mode === "register" ? "selected" : ""}
              onClick={() => changeMode("register")}
            >
              Criar conta
            </button>
          </div>
        )}

        <h2>
          {mode === "register"
            ? "Criar a sua conta."
            : mode === "recovery"
              ? "Recuperar acesso."
              : "Que bom ter consigo."}
        </h2>
        <p>
          {mode === "register"
            ? authProvider === "supabase"
              ? "Receberá um código de seis dígitos para confirmar o seu endereço de email."
              : "Receberá um link para confirmar o seu endereço de email."
            : mode === "recovery"
              ? authProvider === "supabase"
                ? "Indique o email da conta e enviaremos instruções para definir uma nova palavra-passe."
                : "A recuperação segura ficará disponível quando Supabase Auth for ativado."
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
                minLength={2}
                autoComplete="name"
                required
              />
            </label>
            <label>
              Telefone
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex.: 84 123 4567"
                maxLength={24}
                autoComplete="tel"
                required
              />
            </label>
          </div>
        )}

        {(mode !== "recovery" || authProvider === "supabase") && (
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
        )}

        {mode !== "recovery" && (
          <label>
            Palavra-passe
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Mínimo de 8 caracteres" : "A sua palavra-passe"}
                minLength={mode === "register" ? 8 : 1}
                required
                autoComplete={mode === "register" ? "new-password" : "current-password"}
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

        {mode === "register" && (
          <label>
            Confirmar palavra-passe
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a palavra-passe"
              minLength={8}
              required
              autoComplete="new-password"
            />
          </label>
        )}

        {mode === "login" && (
          <a className="access-back access-recovery-link" href="#/recuperar-palavra-passe">
            Esqueci-me da palavra-passe
          </a>
        )}
        {mode === "recovery" && (
          <button
            type="button"
            className="access-back access-recovery-link"
            onClick={() => changeMode("login")}
          >
            Voltar ao início de sessão
          </button>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {error.toLowerCase().includes("confirme") && (
          <button
            className="button button-secondary"
            type="button"
            onClick={resendVerification}
            disabled={resending || !email}
          >
            {resending
              ? "A enviar…"
              : authProvider === "supabase"
                ? "Reenviar código de confirmação"
                : "Reenviar link de confirmação"}
          </button>
        )}
        {notice && (
          <p className="form-success" role="status">
            {notice}
          </p>
        )}

        {(mode !== "recovery" || authProvider === "supabase") && (
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting
              ? "A processar…"
              : mode === "register"
                ? "Criar conta"
                : mode === "recovery"
                  ? "Enviar instruções"
                  : "Entrar na plataforma"}
            <Icon size={17} />
          </button>
        )}
      </form>
    </section>
  );
}
