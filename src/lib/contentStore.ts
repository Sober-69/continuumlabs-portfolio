import fs from "fs/promises";
import path from "path";
import { siteConfig } from "@/config/site";
import { ProjectItem, projects as defaultProjects } from "@/data/projects";

export interface EditableSiteSettings {
  brandName: string;
  availabilityLabel: string;
  roleTag: string;
  heroLineOne: string;
  heroLineTwo: string;
  heroSubtitle: string;
  rotatingSpecialties: string[];
  email: string;
  github: string;
  linkedin: string;
  xUrl: string;
}

export interface PortfolioStoreData {
  projects: ProjectItem[];
  settings: EditableSiteSettings;
}

export type StorageMode = "redis" | "local-file" | "vercel-ephemeral";

const REDIS_STORE_KEY = "continuumlabs:portfolio:v1";
const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "portfolio-store.json");

export function getDefaultSettings(): EditableSiteSettings {
  return {
    brandName: siteConfig.brandName,
    availabilityLabel: siteConfig.availabilityLabel,
    roleTag: siteConfig.roleTag,
    heroLineOne: siteConfig.hero.lineOne,
    heroLineTwo: siteConfig.hero.lineTwo,
    heroSubtitle: siteConfig.hero.subtitle,
    rotatingSpecialties: [...siteConfig.hero.rotatingSpecialties],
    email: siteConfig.socials.email,
    github: siteConfig.socials.github,
    linkedin: siteConfig.socials.linkedin,
    xUrl: siteConfig.socials.x,
  };
}

function getDefaultStoreData(): PortfolioStoreData {
  return {
    projects: defaultProjects.map((item) => ({
      ...item,
      tech: [...item.tech],
      highlights: [...item.highlights],
    })),
    settings: getDefaultSettings(),
  };
}

function getRedisCredentials() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim() ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim() ||
    "";

  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function getStorageMode(): StorageMode {
  if (getRedisCredentials()) {
    return "redis";
  }
  if (process.env.VERCEL === "1") {
    return "vercel-ephemeral";
  }
  return "local-file";
}

async function readFromRedis(): Promise<PortfolioStoreData | null> {
  const creds = getRedisCredentials();
  if (!creds) return null;

  try {
    const response = await fetch(
      `${creds.url}/get/${encodeURIComponent(REDIS_STORE_KEY)}`,
      {
        headers: { Authorization: `Bearer ${creds.token}` },
        cache: "no-store",
      }
    );
    if (!response.ok) return null;

    const payload = (await response.json()) as { result?: string | null };
    if (!payload.result) return null;

    return JSON.parse(payload.result) as PortfolioStoreData;
  } catch {
    return null;
  }
}

async function writeToRedis(data: PortfolioStoreData): Promise<void> {
  const creds = getRedisCredentials();
  if (!creds) {
    throw new Error("Redis credentials not configured.");
  }

  const serialized = JSON.stringify(data);
  const response = await fetch(`${creds.url}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", REDIS_STORE_KEY, serialized]),
  });

  if (!response.ok) {
    throw new Error("Failed to persist changes to Redis store.");
  }
}

async function readFromLocalFile(): Promise<PortfolioStoreData | null> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    return JSON.parse(raw) as PortfolioStoreData;
  } catch {
    return null;
  }
}

async function writeToLocalFile(data: PortfolioStoreData): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

function mergeWithDefaults(
  stored: Partial<PortfolioStoreData> | null
): PortfolioStoreData {
  const defaults = getDefaultStoreData();
  if (!stored) return defaults;

  return {
    projects: Array.isArray(stored.projects)
      ? stored.projects
      : defaults.projects,
    settings: {
      ...defaults.settings,
      ...(stored.settings || {}),
      rotatingSpecialties:
        Array.isArray(stored.settings?.rotatingSpecialties) &&
        stored.settings.rotatingSpecialties.length > 0
          ? stored.settings.rotatingSpecialties
          : defaults.settings.rotatingSpecialties,
    },
  };
}

export async function getPortfolioData(): Promise<PortfolioStoreData> {
  const mode = getStorageMode();

  if (mode === "redis") {
    const fromRedis = await readFromRedis();
    return mergeWithDefaults(fromRedis);
  }

  const fromLocal = await readFromLocalFile();
  return mergeWithDefaults(fromLocal);
}

export async function savePortfolioData(
  data: PortfolioStoreData
): Promise<{ saved: boolean; mode: StorageMode; error?: string }> {
  const mode = getStorageMode();

  if (mode === "redis") {
    await writeToRedis(data);
    return { saved: true, mode };
  }

  if (mode === "vercel-ephemeral") {
    return {
      saved: false,
      mode,
      error:
        "Vercel's serverless filesystem is read-only. Connect Upstash Redis (free tier in Vercel Marketplace) and set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN to save live changes in production.",
    };
  }

  await writeToLocalFile(data);
  return { saved: true, mode };
}

export async function getProjects(): Promise<ProjectItem[]> {
  const store = await getPortfolioData();
  return store.projects;
}

export async function getSiteSettings(): Promise<EditableSiteSettings> {
  const store = await getPortfolioData();
  return store.settings;
}
