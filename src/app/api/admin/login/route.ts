import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminCookieOptions,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export async function POST(request: Request) {
  let body: { username?: string; password?: string };

  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";

  const result = verifyAdminCredentials(username, password);

  if (!result.configured) {
    return NextResponse.json(
      {
        ok: false,
        configMissing: true,
        error:
          "Admin login is not configured yet. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET in .env.local or Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  if (!result.valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const token = createSessionToken(username);
  const response = NextResponse.json({ ok: true, username });
  response.cookies.set(
    ADMIN_COOKIE_NAME,
    token,
    getAdminCookieOptions(request)
  );
  return response;
}
