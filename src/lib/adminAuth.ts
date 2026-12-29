import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "continuum_admin_session";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

interface SessionPayload {
  username: string;
  exp: number;
}

function getConfiguredCredentials() {
  const password = process.env.ADMIN_PASSWORD?.trim() || "";
  const username = process.env.ADMIN_USERNAME?.trim() || "admin";
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    (password ? crypto.createHash("sha256").update(`session:${password}`).digest("hex") : "");

  return {
    configured: password.length > 0,
    username,
    password,
    secret,
  };
}

function safeCompare(first: string, second: string): boolean {
  const digestA = crypto.createHash("sha256").update(first).digest();
  const digestB = crypto.createHash("sha256").update(second).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function isAdminConfigured(): boolean {
  return getConfiguredCredentials().configured;
}

export function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string
): { valid: boolean; configured: boolean } {
  const config = getConfiguredCredentials();
  if (!config.configured) {
    return { valid: false, configured: false };
  }

  const userMatches = safeCompare(usernameInput.trim(), config.username);
  const passMatches = safeCompare(passwordInput, config.password);
  return { valid: userMatches && passMatches, configured: true };
}

export function createSessionToken(username: string): string {
  const config = getConfiguredCredentials();
  const payload: SessionPayload = {
    username,
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", config.secret)
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const config = getConfiguredCredentials();
  if (!config.configured || !config.secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", config.secret)
    .update(encodedPayload)
    .digest("base64url");

  if (!safeCompare(providedSignature, expectedSignature)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!decoded.exp || decoded.exp < Date.now()) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return session !== null;
}

export function isHttpsRequest(request?: Request): boolean {
  if (!request) {
    return process.env.NODE_ENV === "production";
  }

  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }

  const origin = request.headers.get("origin");
  if (origin) {
    return origin.startsWith("https://");
  }

  const referer = request.headers.get("referer");
  if (referer) {
    return referer.startsWith("https://");
  }

  return request.url.startsWith("https://");
}

export function getAdminCookieOptions(
  request?: Request,
  maxAgeSeconds = 60 * 60 * 24
) {
  const secure = isHttpsRequest(request);
  return {
    httpOnly: true,
    sameSite: (secure ? "none" : "lax") as "none" | "lax",
    secure,
    ...(secure ? { partitioned: true } : {}),
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
