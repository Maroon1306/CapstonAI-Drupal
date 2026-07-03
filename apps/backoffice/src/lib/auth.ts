import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { env } from "./env";

const COOKIE_NAME = "admin_token";
const COOKIE_DAYS = 1;

interface JwtPayload {
  email?: string;
  role?: string;
  exp?: number;
  iat?: number;
}

interface SignInResponse {
  accessToken: string;
}

export function getCurrentToken(): string | undefined {
  return Cookies.get(COOKIE_NAME);
}

export function getCurrentUser(): JwtPayload | undefined {
  const token = getCurrentToken();
  if (!token) return undefined;
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return undefined;
  }
}

export function isAuthenticated(): boolean {
  const payload = getCurrentUser();
  if (!payload) return false;
  if (typeof payload.exp !== "number") return true;
  return payload.exp * 1000 > Date.now();
}

export async function signIn(email: string, password: string): Promise<void> {
  const response = await fetch(`${env.apiUrl.replace(/\/$/, "")}/auth/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    let detail = "Identifiants invalides";
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload?.message) detail = payload.message;
    } catch {
      // ignore parse errors
    }
    throw new Error(detail);
  }

  const { accessToken } = (await response.json()) as SignInResponse;

  if (!accessToken) {
    throw new Error("Réponse inattendue du serveur d'authentification");
  }

  Cookies.set(COOKIE_NAME, accessToken, {
    expires: COOKIE_DAYS,
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
}

export function signOut(): void {
  Cookies.remove(COOKIE_NAME);
}
