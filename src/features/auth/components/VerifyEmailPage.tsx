import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type FormEvent,
} from "react";
import { authProvider } from "../../../config/auth";
import { useApp } from "../../../context/AppContext";
import { LinkButton } from "../../../components/shared/Icons";
import { authService } from "../services/authService";

type VerificationState =
  | { status: "checking"; message: string }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

function LegacyVerifyEmailPage({ query }: { query: string }) {
  const token = new URLSearchParams(query).get("token");
  const started = useRef(false);
  const [state, setState] = useState<VerificationState>({
    status: "checking",
    message: "A confirmar o seu endereço de email…",
  });

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!token) {
      setState({
        status: "error",
        message: "O link de confirmação é inválido ou não contém um token.",
      });
      return;
    }

    authService
      .verifyEmail(token)
      .then((result) => setState({ status: "success", message: result.message }))
      .catch((error: Error) => setState({ status: "error", message: error.message }));
  }, [token]);

  return (
    <section className="access-page container">
      <div className="access-story">
        <div className="eyebrow">CONFIRMAÇÃO DE EMAIL</div>
        <h1>
          Protegemos
          <br />
          <span>o acesso à sua conta.</span>
        </h1>
        <p>
          Depois da confirmação, poderá iniciar sessão e consultar os pedidos associados ao seu
          endereço.
        </p>
      </div>
      <div className="access-card">
        <h2>{state.status === "success" ? "Email confirmado." : "Confirmar endereço."}</h2>
        <p className={state.status === "error" ? "form-error" : "form-success"} role="status">
          {state.message}
        </p>
        {state.status !== "checking" && (
          <LinkButton to="entrar">
            {state.status === "success" ? "Iniciar sessão" : "Voltar a tentar"}
          </LinkButton>
        )}
      </div>
    </section>
  );
}

function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  return `${name.slice(0, 1)}${"*".repeat(Math.min(Math.max(name.length - 1, 3), 6))}@${domain}`;
}

function SupabaseVerifyEmailPage() {
  const { verifySignupOtp, resendSignupOtp } = useApp();
  const [email] = useState(() => sessionStorage.getItem("st_pending_verification_email") || "");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [sentAt, setSentAt] = useState(
    () => Number(sessionStorage.getItem("st_signup_otp_sent_at")) || Date.now(),
  );
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const code = digits.join("");
  const secondsLeft = Math.max(0, Math.ceil((sentAt + 5 * 60_000 - now) / 1000));
  const resendSeconds = Math.max(0, Math.ceil((sentAt + 60_000 - now) / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function setCode(value: string) {
    const next = value.replace(/\D/g, "").slice(0, 6).split("");
    setDigits(Array.from({ length: 6 }, (_, index) => next[index] || ""));
    inputRefs.current[Math.min(next.length, 5)]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    setCode(pasted);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function confirmCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      await verifySignupOtp(email, code);
      sessionStorage.removeItem("st_pending_verification_email");
      sessionStorage.removeItem("st_signup_otp_sent_at");
      window.location.hash = "/conta";
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : "Não foi possível confirmar o código.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function resendCode() {
    setError("");
    setNotice("");
    setResending(true);
    try {
      await resendSignupOtp(email);
      const nextSentAt = Date.now();
      setSentAt(nextSentAt);
      setNow(nextSentAt);
      setDigits(["", "", "", "", "", ""]);
      sessionStorage.setItem("st_signup_otp_sent_at", String(nextSentAt));
      setNotice("Enviámos um novo código para o seu email.");
      inputRefs.current[0]?.focus();
    } catch (resendError) {
      setError(
        resendError instanceof Error ? resendError.message : "Não foi possível reenviar o código.",
      );
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <section className="access-page container">
        <div className="access-story">
          <div className="eyebrow">CONFIRMAÇÃO DE EMAIL</div>
          <h1>Confirme o seu endereço.</h1>
          <p>Para pedir um novo código, comece por preencher os dados de criação da conta.</p>
        </div>
        <div className="access-card">
          <h2>Não encontrámos um registo pendente.</h2>
          <p>Volte ao formulário de criação de conta para iniciar a confirmação.</p>
          <LinkButton to="cadastro">Criar conta</LinkButton>
        </div>
      </section>
    );
  }

  return (
    <section className="access-page container">
      <div className="access-story">
        <div className="eyebrow">CONFIRMAÇÃO DE EMAIL</div>
        <h1>
          Verifique
          <br />
          <span>a sua conta.</span>
        </h1>
        <p>
          Falta apenas confirmar que controla o endereço de email indicado para proteger o acesso à
          sua conta.
        </p>
      </div>
      <form className="access-card otp-card" onSubmit={confirmCode}>
        <h2>Verifique a sua conta</h2>
        <p>
          Enviámos um código de seis dígitos para <strong>{maskEmail(email)}</strong>. O código é
          válido durante cinco minutos.
        </p>
        <div className="otp-inputs" role="group" aria-label="Código de confirmação de seis dígitos">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              pattern="[0-9]*"
              maxLength={1}
              aria-label={`Dígito ${index + 1}`}
              value={digit}
              onChange={(event) => {
                const typed = event.target.value.replace(/\D/g, "");
                if (typed.length > 1) {
                  setCode(typed);
                  return;
                }
                const next = [...digits];
                next[index] = typed.slice(-1);
                setDigits(next);
                if (typed && index < 5) inputRefs.current[index + 1]?.focus();
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onPaste={handlePaste}
              disabled={submitting}
            />
          ))}
        </div>
        <p className="otp-countdown" aria-live="polite">
          {secondsLeft > 0
            ? `O código expira em ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}.`
            : "Este código expirou. Solicite um novo para continuar."}
        </p>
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
          disabled={submitting || code.length !== 6 || secondsLeft === 0}
        >
          {submitting ? "A confirmar…" : "Confirmar código"}
        </button>
        <button
          className="otp-resend"
          type="button"
          onClick={resendCode}
          disabled={resending || resendSeconds > 0}
        >
          {resending
            ? "A enviar novo código…"
            : resendSeconds > 0
              ? `Reenviar código em ${resendSeconds}s`
              : "Reenviar código"}
        </button>
        <a
          className="access-back access-recovery-link"
          href="#/cadastro"
          onClick={() => {
            sessionStorage.removeItem("st_pending_verification_email");
            sessionStorage.removeItem("st_signup_otp_sent_at");
          }}
        >
          Corrigir email ou dados da conta
        </a>
      </form>
    </section>
  );
}

export function VerifyEmailPage({ query }: { query: string }) {
  return authProvider === "supabase" ? (
    <SupabaseVerifyEmailPage />
  ) : (
    <LegacyVerifyEmailPage query={query} />
  );
}
