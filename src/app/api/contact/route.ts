import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  message?: string;
  _gotcha?: string;
}

export async function POST(request: Request) {
  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (payload._gotcha && payload._gotcha.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = payload.name?.trim() ?? "";
  const email = payload.email?.trim() ?? "";
  const projectType = payload.projectType?.trim() ?? "";
  const budget = payload.budget?.trim() ?? "";
  const timeline = payload.timeline?.trim() ?? "";
  const message = payload.message?.trim() ?? "";

  if (!name || !email || !projectType || !budget || !timeline || !message) {
    return NextResponse.json(
      { ok: false, error: "Please complete all required fields." },
      { status: 400 }
    );
  }

  const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT?.trim();

  if (!formspreeEndpoint) {
    return NextResponse.json(
      {
        ok: false,
        configMissing: true,
        error:
          "Contact endpoint not configured yet. Add FORMSPREE_ENDPOINT in your .env.local or Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const upstreamResponse = await fetch(formspreeEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        projectType,
        budget,
        timeline,
        message,
      }),
    });

    if (!upstreamResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not deliver your request right now. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Network error while sending request. Please try again.",
      },
      { status: 502 }
    );
  }
}
