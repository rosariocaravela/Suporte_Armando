import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import type { AuthResponse, UserProfile } from "../../../shared/types.js";
import { signToken } from "../../auth/token.js";
import * as repository from "./auth.repository.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import { sendVerificationEmail } from "./email.service.js";

type RegistrationResult = { kind: "conflict" } | { kind: "verification-sent" };
type LoginResult =
  | { kind: "invalid" }
  | { kind: "unverified" }
  | { kind: "authenticated"; result: AuthResponse };

export function toUserProfile(row: Record<string, unknown>): UserProfile {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: row.role === "admin" ? "admin" : "client",
    createdAt: new Date(row.created_at as string | number | Date).toISOString(),
  };
}

function createAuthResponse(user: UserProfile): AuthResponse {
  const token = signToken({ userId: user.id, email: user.email, role: user.role, name: user.name });
  return { token, user };
}

async function issueVerification(userId: number, email: string, name: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await repository.saveVerificationToken(
    userId,
    tokenHash,
    new Date(Date.now() + 24 * 60 * 60 * 1000),
  );
  await sendVerificationEmail(email, name, token);
}

export async function register(input: RegisterInput): Promise<RegistrationResult> {
  const email = input.email.toLowerCase();
  if (await repository.findUserByEmail(email)) return { kind: "conflict" };

  const passwordHash = await bcrypt.hash(input.password, 10);
  const userId = await repository.addUser(input.name, email, input.phone || null, passwordHash);
  await issueVerification(userId, email, input.name);
  return { kind: "verification-sent" };
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const row = await repository.findUserByEmail(input.email.toLowerCase());
  if (!row || !(await bcrypt.compare(input.password, String(row.password_hash)))) {
    return { kind: "invalid" };
  }
  if (Number(row.email_verified) !== 1) return { kind: "unverified" };
  if (row.role === "client") {
    await repository.linkRequestsForVerifiedUser(Number(row.id), String(row.email));
  }
  return { kind: "authenticated", result: createAuthResponse(toUserProfile(row)) };
}

export async function resendVerification(emailInput: string): Promise<void> {
  const row = await repository.findUserByEmail(emailInput.toLowerCase());
  if (!row || Number(row.email_verified) === 1) return;
  await issueVerification(Number(row.id), String(row.email), String(row.name));
}

export async function verifyEmail(token: string): Promise<boolean> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return repository.verifyEmail(tokenHash);
}
