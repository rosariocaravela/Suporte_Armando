export function normalizePhoneNumber(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.startsWith("+")) {
    const international = trimmed.replace(/[^\d+]/g, "");
    return /^\+[1-9]\d{7,14}$/.test(international) ? international : null;
  }

  const local = trimmed.replace(/\D/g, "");
  return /^\d{6,15}$/.test(local) ? local : null;
}
