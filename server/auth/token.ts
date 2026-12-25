import jwt from "jsonwebtoken";
import type { UserRole } from "../../shared/types.js";
import { securityConfig } from "../config/security.js";

export interface AuthPayload {
  userId: number;
  email: string;
  role: UserRole;
  name: string;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, securityConfig.jwtSecret, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, securityConfig.jwtSecret) as AuthPayload;
}
