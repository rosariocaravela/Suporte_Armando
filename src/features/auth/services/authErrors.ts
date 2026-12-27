export function authErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "Não foi possível concluir a operação.";

  const message = error.message.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Email ou palavra-passe incorretos.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirme o seu endereço de email antes de iniciar sessão.";
  }
  if (message.includes("already registered") || message.includes("user already exists")) {
    return "Não foi possível concluir o registo. Verifique os dados ou tente iniciar sessão.";
  }
  if (message.includes("user not found")) {
    return "Não foi possível reenviar o código. Verifique o endereço e tente novamente.";
  }
  if (message.includes("expired") || message.includes("invalid otp") || message.includes("token")) {
    return "O código está incorreto, expirou ou já foi utilizado. Solicite um novo código.";
  }
  if (
    message.includes("rate limit") ||
    (message.includes("after") && message.includes("seconds"))
  ) {
    return "Aguarde antes de solicitar outro código.";
  }
  return error.message;
}
