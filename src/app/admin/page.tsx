import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getAdminSession } from "@/lib/adminAuth";
import { getPortfolioData, getStorageMode } from "@/lib/contentStore";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { projects, settings } = await getPortfolioData();
  const storageMode = getStorageMode();

  return (
    <AdminDashboard
      initialProjects={projects}
      initialSettings={settings}
      storageMode={storageMode}
      username={session.username}
    />
  );
}
