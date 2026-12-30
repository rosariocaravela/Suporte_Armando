import { useState, type FormEvent } from "react";
import { LinkButton } from "../../../components/shared/Icons";
import { authProvider } from "../../../config/auth";
import { useApp } from "../../../context/AppContext";

export function PasswordResetPage() {
  const { passwordRecoveryReady, updatePassword } = useApp();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password !== confirmation) {
      setError("As palavras-passe não coincidem.");
      return;
    }
    setSubmitting(true);
    try {
      await updatePassword(password);
      setPassword("");
      setConfirmation("");
      setNotice("A palavra-passe foi alterada. Já pode iniciar sessão.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível alterar a palavra-passe.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const canReset = authProvider === "supabase" && passwordRecoveryReady;

  return (
    <section className="access-page container">
      <div className="access-story">
        <div className="eyebrow">RECUPERAÇÃO DE ACESSO</div>
        <h1>
          Uma nova
          <br />
          <span>palavra-passe.</span>
        </h1>
        <p>Escolha uma palavra-passe segura para voltar a aceder ao painel administrativo.</p>
      </div>
      <form className="access-card" onSubmit={handleSubmit}>
        <h2>Definir palavra-passe</h2>
        {canReset ? (
          <>
            <p>Introduza a nova palavra-passe e confirme-a para concluir a recuperação.</p>
            <label>
              Nova palavra-passe
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              Confirmar palavra-passe
              <input
                type="password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>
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
            {notice ? (
              <LinkButton to="entrar">Iniciar sessão</LinkButton>
            ) : (
              <button className="button button-primary" type="submit" disabled={submitting}>
                {submitting ? "A guardar…" : "Alterar palavra-passe"}
              </button>
            )}
          </>
        ) : (
          <>
            <p>
              {authProvider === "supabase"
                ? "Para definir uma nova palavra-passe, abra o link de recuperação enviado ao seu email."
                : "A recuperação de palavra-passe estará disponível quando Supabase Auth for ativado."}
            </p>
            {authProvider === "supabase" ? (
              <LinkButton to="recuperar-palavra-passe">Pedir novo link de recuperação</LinkButton>
            ) : (
              <LinkButton to="entrar">Voltar ao início de sessão</LinkButton>
            )}
          </>
        )}
      </form>
    </section>
  );
}
