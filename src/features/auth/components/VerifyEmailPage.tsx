import { useEffect, useRef, useState } from "react";
import { LinkButton } from "../../../components/shared/Icons";
import { authService } from "../services/authService";

type VerificationState =
  | { status: "checking"; message: string }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export function VerifyEmailPage({ query }: { query: string }) {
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
