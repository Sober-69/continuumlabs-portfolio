import { NextResponse } from "next/server";
import { getAdminSession, isAdminConfigured } from "@/lib/adminAuth";
import { getStorageMode } from "@/lib/contentStore";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: session !== null,
    username: session?.username ?? null,
    configured: isAdminConfigured(),
    storageMode: getStorageMode(),
  });
}
