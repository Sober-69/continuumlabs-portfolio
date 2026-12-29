import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getPortfolioData, savePortfolioData } from "@/lib/contentStore";
import { ProjectCategory, ProjectItem } from "@/data/projects";

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `project-${Date.now()}`;
}

function normalizeCategory(value?: string): ProjectCategory {
  if (
    value === "Mobile App" ||
    value === "Game" ||
    value === "Web App" ||
    value === "AI Tool"
  ) {
    return value;
  }
  return "Web App";
}

function normalizeVisualTheme(value?: string): "salah" | "blocks" | "default" {
  if (value === "salah" || value === "blocks" || value === "default") {
    return value;
  }
  return "default";
}

export async function GET() {
  const store = await getPortfolioData();
  return NextResponse.json(store.projects);
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized. Please log in to /admin." },
      { status: 401 }
    );
  }

  let body: Omit<Partial<ProjectItem>, "tech" | "highlights"> & { tech?: string[] | string; highlights?: string[] | string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const title = body.title?.trim() ?? "";
  const description = body.description?.trim() ?? "";
  if (!title || !description) {
    return NextResponse.json(
      { ok: false, error: "Title and description are required." },
      { status: 400 }
    );
  }

  const store = await getPortfolioData();
  const nextId =
    store.projects.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;

  const techList = Array.isArray(body.tech)
    ? body.tech.map((entry) => entry.trim()).filter(Boolean)
    : typeof body.tech === "string"
      ? body.tech.split(",").map((entry) => entry.trim()).filter(Boolean)
      : [];

  const highlightList = Array.isArray(body.highlights)
    ? body.highlights.map((entry) => entry.trim()).filter(Boolean)
    : typeof body.highlights === "string"
      ? body.highlights.split("\n").map((entry) => entry.trim()).filter(Boolean)
      : [];

  const newProject: ProjectItem = {
    id: nextId,
    slug: toSlug(title),
    title,
    category: normalizeCategory(body.category),
    description,
    highlights:
      highlightList.length > 0
        ? highlightList
        : ["Built with modern engineering and AI-accelerated workflows"],
    tech: techList,
    link: body.link?.trim() || "#",
    gradient: body.gradient?.trim() || "from-cyan-400 to-purple-500",
    accentHex: body.accentHex?.trim() || "#22d3ee",
    icon: body.icon?.trim() || "🚀",
    visualTheme: normalizeVisualTheme(body.visualTheme),
    downloadLink: body.downloadLink?.trim() || "",
  };

  store.projects = [...store.projects, newProject];
  const saveResult = await savePortfolioData(store);

  if (!saveResult.saved) {
    return NextResponse.json(
      { ok: false, error: saveResult.error, mode: saveResult.mode },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true, project: newProject }, { status: 201 });
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized. Please log in to /admin." },
      { status: 401 }
    );
  }

  let body: Omit<Partial<ProjectItem>, "tech" | "highlights"> & { tech?: string[] | string; highlights?: string[] | string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (typeof body.id !== "number") {
    return NextResponse.json(
      { ok: false, error: "Numeric project id is required." },
      { status: 400 }
    );
  }

  const store = await getPortfolioData();
  const targetIndex = store.projects.findIndex((item) => item.id === body.id);
  if (targetIndex === -1) {
    return NextResponse.json(
      { ok: false, error: "Project not found." },
      { status: 404 }
    );
  }

  const existing = store.projects[targetIndex];
  const title = body.title?.trim() || existing.title;
  const description = body.description?.trim() || existing.description;

  const techList = Array.isArray(body.tech)
    ? body.tech.map((entry) => entry.trim()).filter(Boolean)
    : typeof body.tech === "string"
      ? body.tech.split(",").map((entry) => entry.trim()).filter(Boolean)
      : existing.tech;

  const highlightList = Array.isArray(body.highlights)
    ? body.highlights.map((entry) => entry.trim()).filter(Boolean)
    : typeof body.highlights === "string"
      ? body.highlights.split("\n").map((entry) => entry.trim()).filter(Boolean)
      : existing.highlights;

  const updatedProject: ProjectItem = {
    ...existing,
    slug: toSlug(title),
    title,
    category: body.category
      ? normalizeCategory(body.category)
      : existing.category,
    description,
    highlights: highlightList.length > 0 ? highlightList : existing.highlights,
    tech: techList,
    link: body.link !== undefined ? body.link.trim() || "#" : existing.link,
    gradient: body.gradient?.trim() || existing.gradient,
    accentHex: body.accentHex?.trim() || existing.accentHex,
    icon: body.icon?.trim() || existing.icon,
    visualTheme: body.visualTheme
      ? normalizeVisualTheme(body.visualTheme)
      : existing.visualTheme,
    downloadLink:
      body.downloadLink !== undefined
        ? body.downloadLink.trim()
        : existing.downloadLink,
  };

  store.projects[targetIndex] = updatedProject;
  const saveResult = await savePortfolioData(store);

  if (!saveResult.saved) {
    return NextResponse.json(
      { ok: false, error: saveResult.error, mode: saveResult.mode },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true, project: updatedProject });
}

export async function DELETE(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized. Please log in to /admin." },
      { status: 401 }
    );
  }

  let body: { id?: number };
  try {
    body = (await request.json()) as { id?: number };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (typeof body.id !== "number") {
    return NextResponse.json(
      { ok: false, error: "Numeric project id is required." },
      { status: 400 }
    );
  }

  const store = await getPortfolioData();
  const filtered = store.projects.filter((item) => item.id !== body.id);
  if (filtered.length === store.projects.length) {
    return NextResponse.json(
      { ok: false, error: "Project not found." },
      { status: 404 }
    );
  }

  store.projects = filtered;
  const saveResult = await savePortfolioData(store);

  if (!saveResult.saved) {
    return NextResponse.json(
      { ok: false, error: saveResult.error, mode: saveResult.mode },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true });
}
