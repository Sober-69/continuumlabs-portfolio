"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Copy,
  Database,
  ExternalLink,
  FolderKanban,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import type { ProjectCategory, ProjectItem } from "@/data/projects";
import type { EditableSiteSettings, StorageMode } from "@/lib/contentStore";
import { AnimatedBackground } from "./AnimatedBackground";

interface AdminDashboardProps {
  initialProjects: ProjectItem[];
  initialSettings: EditableSiteSettings;
  storageMode: StorageMode;
  username: string;
}

const gradientPresets = [
  { label: "Cyan → Blue", value: "from-cyan-400 to-blue-600" },
  { label: "Purple → Pink", value: "from-purple-500 to-pink-500" },
  { label: "Cyan → Purple", value: "from-cyan-400 to-purple-500" },
  { label: "Emerald → Cyan", value: "from-emerald-400 to-cyan-500" },
  { label: "Amber → Rose", value: "from-amber-400 to-rose-500" },
];

const categoryOptions: ProjectCategory[] = [
  "Mobile App",
  "Game",
  "Web App",
  "AI Tool",
];

const visualThemeOptions: Array<{
  value: "salah" | "blocks" | "default";
  label: string;
}> = [
  { value: "default", label: "Clean Card" },
  { value: "salah", label: "Prayer Waves" },
  { value: "blocks", label: "Neon Blocks" },
];

interface ProjectFormState {
  title: string;
  category: ProjectCategory;
  description: string;
  highlights: string;
  tech: string;
  icon: string;
  downloadLink: string;
  link: string;
  gradient: string;
  visualTheme: "salah" | "blocks" | "default";
}

const emptyProjectForm: ProjectFormState = {
  title: "",
  category: "Mobile App",
  description: "",
  highlights: "",
  tech: "",
  icon: "🚀",
  downloadLink: "",
  link: "#",
  gradient: "from-cyan-400 to-purple-500",
  visualTheme: "default",
};

export function AdminDashboard({
  initialProjects,
  initialSettings,
  storageMode,
  username,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"projects" | "settings">("projects");
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(emptyProjectForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [settingsForm, setSettingsForm] =
    useState<EditableSiteSettings>(initialSettings);
  const [specialtiesText, setSpecialtiesText] = useState(
    initialSettings.rotatingSpecialties.join(", ")
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [copiedBackup, setCopiedBackup] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4500);
  };

  const refreshProjects = async () => {
    const response = await fetch("/api/projects", { cache: "no-store" });
    if (response.ok) {
      const updated = (await response.json()) as ProjectItem[];
      setProjects(updated);
    }
  };

  const startEditingProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title,
      category: project.category,
      description: project.description,
      highlights: project.highlights.join("\n"),
      tech: project.tech.join(", "),
      icon: project.icon,
      downloadLink: project.downloadLink || "",
      link: project.link || "#",
      gradient: project.gradient || "from-cyan-400 to-purple-500",
      visualTheme: project.visualTheme || "default",
    });
    setActiveTab("projects");
  };

  const cancelEditing = () => {
    setEditingProjectId(null);
    setProjectForm(emptyProjectForm);
  };

  const handleSaveProject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProject(true);

    try {
      const isEditing = editingProjectId !== null;
      const response = await fetch("/api/projects", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingProjectId } : {}),
          ...projectForm,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !payload.ok) {
        showToast("error", payload.error || "Could not save project.");
        return;
      }

      await refreshProjects();
      cancelEditing();
      showToast(
        "success",
        isEditing ? "Project updated and live!" : "Project added and live!"
      );
    } catch {
      showToast("error", "Network error while saving project.");
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    setDeletingId(projectId);
    try {
      const response = await fetch("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !payload.ok) {
        showToast("error", payload.error || "Could not delete project.");
        return;
      }

      if (editingProjectId === projectId) {
        cancelEditing();
      }
      setConfirmDeleteId(null);
      await refreshProjects();
      showToast("success", "Project deleted.");
    } catch {
      showToast("error", "Network error while deleting project.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingSettings(true);

    const parsedSpecialties = specialtiesText
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);

    try {
      const response = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settingsForm,
          rotatingSpecialties: parsedSpecialties,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        settings?: EditableSiteSettings;
        error?: string;
      };

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !payload.ok) {
        showToast("error", payload.error || "Could not save site settings.");
        return;
      }

      if (payload.settings) {
        setSettingsForm(payload.settings);
        setSpecialtiesText(payload.settings.rotatingSpecialties.join(", "));
      }
      showToast("success", "Site content saved and live!");
    } catch {
      showToast("error", "Network error while saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyJsonBackup = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify({ projects, settings: settingsForm }, null, 2)
      );
      setCopiedBackup(true);
      showToast("success", "Copied full portfolio JSON backup to clipboard.");
      window.setTimeout(() => setCopiedBackup(false), 2500);
    } catch {
      showToast("error", "Could not access clipboard.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };

  const storageBadge =
    storageMode === "redis"
      ? {
          label: "Redis / KV Live Persistence",
          tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25",
        }
      : storageMode === "local-file"
        ? {
            label: "Local JSON Store",
            tone: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
          }
        : {
            label: "Connect Redis for Vercel Saves",
            tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
          };

  return (
    <>
      <AnimatedBackground />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl border backdrop-blur-xl ${
              toast.type === "success"
                ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-700 dark:text-emerald-200"
                : "bg-rose-500/15 border-rose-400/40 text-rose-700 dark:text-rose-200"
            }`}
          >
            {toast.type === "success" ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen px-4 py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="rounded-2xl glass-panel p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-md">
                <FolderKanban className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold gradient-text">
                    Admin Dashboard
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full border ${storageBadge.tone}`}
                  >
                    <Database className="h-3 w-3" />
                    {storageBadge.label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Signed in as <span className="font-mono">{username}</span> •
                  Changes reflect directly on your portfolio
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyJsonBackup}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-white/10 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-500/15 transition-colors"
              >
                {copiedBackup ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedBackup ? "Copied" : "Copy JSON"}</span>
              </button>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 px-3.5 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View Site</span>
              </a>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/25 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/25 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          {storageMode === "vercel-ephemeral" && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
              <div>
                <p className="font-semibold">
                  Connect Upstash Redis on Vercel to save edits live in production
                </p>
                <p className="opacity-85 mt-1">
                  Vercel serverless functions cannot write permanently to local
                  files. Add the free Upstash Redis integration in your Vercel
                  project (Marketplace → Upstash Redis) so{" "}
                  <code className="font-mono">UPSTASH_REDIS_REST_URL</code> and{" "}
                  <code className="font-mono">UPSTASH_REDIS_REST_TOKEN</code>{" "}
                  are injected automatically.
                </p>
              </div>
            </div>
          )}

          <div className="inline-flex rounded-full glass-panel p-1.5 gap-1">
            {[
              { id: "projects", label: `Projects (${projects.length})`, icon: FolderKanban },
              { id: "settings", label: "Site Content & Links", icon: Settings },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as "projects" | "settings")}
                  className={`relative inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors ${
                    isSelected
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="admin-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 shadow-md"
                    />
                  )}
                  <TabIcon className="h-4 w-4 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "projects" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-6 rounded-3xl glass-panel p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {editingProjectId !== null ? (
                      <>
                        <Pencil className="h-4 w-4 text-cyan-500" />
                        <span>Edit Project</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-5 w-5 text-cyan-500" />
                        <span>Add New Project</span>
                      </>
                    )}
                  </h2>
                  {editingProjectId !== null && (
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-500"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectForm.title}
                        onChange={(event) =>
                          setProjectForm({ ...projectForm, title: event.target.value })
                        }
                        placeholder="Salah Reminder"
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Category
                      </label>
                      <select
                        value={projectForm.category}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            category: event.target.value as ProjectCategory,
                          })
                        }
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      >
                        {categoryOptions.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={projectForm.description}
                      onChange={(event) =>
                        setProjectForm({
                          ...projectForm,
                          description: event.target.value,
                        })
                      }
                      placeholder="Short summary of what this project does..."
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none resize-y"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Key Highlights (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={projectForm.highlights}
                      onChange={(event) =>
                        setProjectForm({
                          ...projectForm,
                          highlights: event.target.value,
                        })
                      }
                      placeholder={"Accurate location-based timings\nCustomizable alerts"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Tech Stack (comma separated)
                      </label>
                      <input
                        type="text"
                        value={projectForm.tech}
                        onChange={(event) =>
                          setProjectForm({ ...projectForm, tech: event.target.value })
                        }
                        placeholder="React Native, Expo, Adhan API"
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Icon (Emoji or Image URL)
                      </label>
                      <input
                        type="text"
                        value={projectForm.icon}
                        onChange={(event) =>
                          setProjectForm({ ...projectForm, icon: event.target.value })
                        }
                        placeholder="🚀 or https://..."
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Download Link
                      </label>
                      <input
                        type="text"
                        value={projectForm.downloadLink}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            downloadLink: event.target.value,
                          })
                        }
                        placeholder="https://play.google.com/..."
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Live Demo URL
                      </label>
                      <input
                        type="text"
                        value={projectForm.link}
                        onChange={(event) =>
                          setProjectForm({ ...projectForm, link: event.target.value })
                        }
                        placeholder="# or https://..."
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Banner Animation Theme
                      </label>
                      <select
                        value={projectForm.visualTheme}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            visualTheme: event.target.value as
                              | "salah"
                              | "blocks"
                              | "default",
                          })
                        }
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      >
                        {visualThemeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Accent Gradient
                      </label>
                      <input
                        type="text"
                        value={projectForm.gradient}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            gradient: event.target.value,
                          })
                        }
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {gradientPresets.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setProjectForm({ ...projectForm, gradient: preset.value })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] border transition-all ${
                          projectForm.gradient === preset.value
                            ? "border-cyan-400 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200"
                            : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${preset.value}`}
                        />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProject}
                      className="btn-sheen flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 px-5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 disabled:opacity-60"
                    >
                      {savingProject ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>
                        {editingProjectId !== null
                          ? "Update Project"
                          : "Add Project"}
                      </span>
                    </button>
                    {editingProjectId !== null && (
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded-xl bg-slate-100 dark:bg-white/10 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="lg:col-span-6 rounded-3xl glass-panel p-6">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-5">
                  Your Projects ({projects.length})
                </h2>

                <div className="space-y-3.5 max-h-[680px] overflow-y-auto pr-1">
                  <AnimatePresence>
                    {projects.map((project) => (
                      <motion.div
                        key={project.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        className={`rounded-2xl p-4 border transition-all ${
                          editingProjectId === project.id
                            ? "bg-cyan-500/10 border-cyan-400/60"
                            : "bg-white/60 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2.5">
                              {project.icon.startsWith("http") ||
                              project.icon.startsWith("/") ? (
                                <img
                                  src={project.icon}
                                  alt={project.title}
                                  className="h-8 w-8 rounded-lg object-cover"
                                />
                              ) : (
                                <span className="text-2xl">{project.icon}</span>
                              )}
                              <div>
                                <h3 className="font-display font-bold text-slate-900 dark:text-white">
                                  {project.title}
                                </h3>
                                <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
                                  {project.category}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-2">
                              {project.description}
                            </p>

                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              {project.tech.map((techName) => (
                                <span
                                  key={techName}
                                  className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                                >
                                  {techName}
                                </span>
                              ))}
                            </div>

                            {project.downloadLink && (
                              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2 truncate">
                                ✓ Download: {project.downloadLink}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditingProject(project)}
                              className="inline-flex items-center justify-center gap-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 px-3 py-1.5 text-xs font-semibold transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>

                            {confirmDeleteId === project.id ? (
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  disabled={deletingId === project.id}
                                  onClick={() => handleDeleteProject(project.id)}
                                  className="rounded-lg bg-rose-600 text-white px-2.5 py-1.5 text-xs font-semibold"
                                >
                                  {deletingId === project.id ? "..." : "Yes"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg bg-slate-200 dark:bg-white/10 px-2 py-1.5 text-xs"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(project.id)}
                                className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 px-3 py-1.5 text-xs font-semibold transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {projects.length === 0 && (
                    <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-10">
                      No projects yet. Add your first project on the left!
                    </p>
                  )}
                </div>
              </section>
            </div>
          ) : (
            <section className="rounded-3xl glass-panel p-6 sm:p-8 max-w-3xl">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-5">
                Site Copy & Social Links
              </h2>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.brandName}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          brandName: event.target.value,
                        })
                      }
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Availability Badge
                    </label>
                    <input
                      type="text"
                      value={settingsForm.availabilityLabel}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          availabilityLabel: event.target.value,
                        })
                      }
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Role Tag
                  </label>
                  <input
                    type="text"
                    value={settingsForm.roleTag}
                    onChange={(event) =>
                      setSettingsForm({
                        ...settingsForm,
                        roleTag: event.target.value,
                      })
                    }
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Hero Headline Line 1 (Gradient)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroLineOne}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          heroLineOne: event.target.value,
                        })
                      }
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Hero Headline Line 2
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroLineTwo}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          heroLineTwo: event.target.value,
                        })
                      }
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={settingsForm.heroSubtitle}
                    onChange={(event) =>
                      setSettingsForm({
                        ...settingsForm,
                        heroSubtitle: event.target.value,
                      })
                    }
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Rotating Specialties (comma separated)
                  </label>
                  <input
                    type="text"
                    value={specialtiesText}
                    onChange={(event) => setSpecialtiesText(event.target.value)}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200/80 dark:border-white/10">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Public Contact Email
                    </label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          email: event.target.value,
                        })
                      }
                      placeholder="hello@example.com"
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.github}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          github: event.target.value,
                        })
                      }
                      placeholder="https://github.com/..."
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.linkedin}
                      onChange={(event) =>
                        setSettingsForm({
                          ...settingsForm,
                          linkedin: event.target.value,
                        })
                      }
                      placeholder="https://linkedin.com/in/..."
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-obsidian-900/75 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 px-6 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save Site Settings</span>
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
