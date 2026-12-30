export function authErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "Não foi possível concluir a operação.";

  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Email ou palavra-passe incorretos.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirme o seu endereço de email antes de iniciar sessão.";
  }
  if (message.includes("user not found")) {
    return "Não foi possível concluir a operação com este endereço.";
  }
  if (message.includes("expired") || message.includes("token")) {
    return "O link expirou ou já foi utilizado. Solicite uma nova recuperação de palavra-passe.";
  }
  if (
    message.includes("rate limit") ||
    (message.includes("after") && message.includes("seconds"))
  ) {
    return "Demasiadas tentativas. Aguarde antes de tentar novamente.";
  }
  return error.message;
}
