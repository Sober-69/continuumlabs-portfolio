import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  EditableSiteSettings,
  getPortfolioData,
  savePortfolioData,
} from "@/lib/contentStore";

export async function GET() {
  const store = await getPortfolioData();
  return NextResponse.json(store.settings);
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized. Please log in to /admin." },
      { status: 401 }
    );
  }

  let body: Partial<EditableSiteSettings>;
  try {
    body = (await request.json()) as Partial<EditableSiteSettings>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const store = await getPortfolioData();
  const nextSpecialties = Array.isArray(body.rotatingSpecialties)
    ? body.rotatingSpecialties.map((item) => item.trim()).filter(Boolean)
    : store.settings.rotatingSpecialties;

  store.settings = {
    brandName: body.brandName?.trim() || store.settings.brandName,
    availabilityLabel:
      body.availabilityLabel?.trim() || store.settings.availabilityLabel,
    roleTag: body.roleTag?.trim() || store.settings.roleTag,
    heroLineOne: body.heroLineOne?.trim() || store.settings.heroLineOne,
    heroLineTwo: body.heroLineTwo?.trim() || store.settings.heroLineTwo,
    heroSubtitle: body.heroSubtitle?.trim() || store.settings.heroSubtitle,
    rotatingSpecialties:
      nextSpecialties.length > 0
        ? nextSpecialties
        : store.settings.rotatingSpecialties,
    email: body.email !== undefined ? body.email.trim() : store.settings.email,
    github:
      body.github !== undefined ? body.github.trim() : store.settings.github,
    linkedin:
      body.linkedin !== undefined
        ? body.linkedin.trim()
        : store.settings.linkedin,
    xUrl: body.xUrl !== undefined ? body.xUrl.trim() : store.settings.xUrl,
  };

  const saveResult = await savePortfolioData(store);
  if (!saveResult.saved) {
    return NextResponse.json(
      { ok: false, error: saveResult.error, mode: saveResult.mode },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true, settings: store.settings });
}
