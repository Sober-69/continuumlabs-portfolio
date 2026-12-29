"use client";

import { useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { ProjectItem, projects as defaultProjects } from "@/data/projects";

function SalahVisualBanner() {
  const prayerDots = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-cyan-950 to-blue-950 p-4 flex flex-col justify-between border border-cyan-400/20">
      <div className="absolute inset-0 opacity-30 architectural-grid" />
      <motion.div
        animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.12, 0.35] }}
        transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }}
        className="absolute -right-8 -top-8 h-36 w-36 rounded-full border border-cyan-400/40"
      />
      <motion.div
        animate={{ scale: [1, 1.4, 1], opacity: [0.22, 0.05, 0.22] }}
        transition={{
          repeat: Infinity,
          duration: 4.2,
          delay: 0.7,
          ease: "easeInOut",
        }}
        className="absolute -right-14 -top-14 h-48 w-48 rounded-full border border-sky-400/30"
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/15 border border-cyan-300/30 text-2xl shadow-inner">
          🕌
        </span>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-cyan-400/15 text-cyan-200 border border-cyan-300/25">
          5 Daily Alerts
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-5 gap-1.5">
        {prayerDots.map((prayerName, index) => (
          <motion.div
            key={prayerName}
            animate={{
              borderColor: [
                "rgba(34,211,238,0.18)",
                "rgba(34,211,238,0.65)",
                "rgba(34,211,238,0.18)",
              ],
            }}
            transition={{
              repeat: Infinity,
              duration: 5,
              delay: index * 0.85,
              ease: "easeInOut",
            }}
            className="rounded-lg bg-white/[0.06] border border-cyan-400/20 py-1.5 text-center"
          >
            <span className="block font-mono text-[9px] text-cyan-200/90">
              {prayerName}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function BlocksVisualBanner() {
  const blockColors = [
    "from-purple-400 to-fuchsia-500",
    "from-cyan-400 to-blue-500",
    "from-pink-400 to-rose-500",
    "from-amber-400 to-orange-500",
    "from-indigo-400 to-purple-500",
    "from-emerald-400 to-cyan-500",
    "from-fuchsia-400 to-pink-500",
    "from-sky-400 to-indigo-500",
  ];

  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-purple-950 to-fuchsia-950 p-4 flex flex-col justify-between border border-purple-400/20">
      <div className="absolute inset-0 opacity-30 architectural-grid" />
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-purple-400/15 border border-purple-300/30 text-2xl shadow-inner">
          🧩
        </span>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-pink-400/15 text-pink-200 border border-pink-300/25">
          Combo Power-Ups
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-4 gap-2 max-w-[196px] mx-auto w-full">
        {blockColors.map((colorClass, index) => (
          <motion.div
            key={`${colorClass}-${index}`}
            animate={{
              y: [0, -5, 0],
              scale: [1, 1.08, 1],
              opacity: [0.82, 1, 0.82],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.8,
              delay: (index % 4) * 0.25 + Math.floor(index / 4) * 0.35,
              ease: "easeInOut",
            }}
            className={`h-7 rounded-md bg-gradient-to-br ${colorClass} shadow-md shadow-black/30 border border-white/25`}
          />
        ))}
      </div>
    </div>
  );
}

function DefaultVisualBanner({ project }: { project: ProjectItem }) {
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 flex items-center justify-between border border-white/10">
      {project.icon.startsWith("http") || project.icon.startsWith("/") ? (<img src={project.icon} alt={project.title} className="h-14 w-14 rounded-xl object-cover border border-white/15" />) : (<span className="text-4xl">{project.icon}</span>)}
      <span className="font-mono text-xs text-cyan-300">{project.category}</span>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  onSelect: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const glowX = useMotionValue(150);
  const glowY = useMotionValue(100);

  const rotateX = useSpring(useTransform(pointerY, [0, 1], [6, -6]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-6, 6]), {
    stiffness: 220,
    damping: 22,
  });

  const spotlightBackground = useMotionTemplate`radial-gradient(320px circle at ${glowX}px ${glowY}px, rgba(56, 189, 248, 0.16), transparent 72%)`;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const element = cardRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    pointerX.set(relX);
    pointerY.set(relY);
    glowX.set(event.clientX - rect.left);
    glowY.set(event.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.1 }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative h-full flex flex-col rounded-2xl glass-panel p-5 overflow-hidden transition-colors hover:border-cyan-400/50"
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBackground }}
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        <div className="relative z-10 flex flex-col h-full">
          <div className="mb-5">
            {project.visualTheme === "salah" ? (
              <SalahVisualBanner />
            ) : project.visualTheme === "blocks" ? (
              <BlocksVisualBanner />
            ) : (
              <DefaultVisualBanner project={project} />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className={`h-1.5 w-14 rounded-full bg-gradient-to-r ${project.gradient}`}
            />
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {project.category}
            </span>
          </div>

          <h3 className="font-display text-2xl font-bold mb-2.5 text-slate-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-purple-500 transition-all">
            {project.title}
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5 flex-1">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            {project.tech.map((techName) => (
              <span
                key={techName}
                className="font-mono px-2.5 py-1 text-[11px] rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
              >
                {techName}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-200/80 dark:border-white/10">
            {project.downloadLink && (
              <a
                href={project.downloadLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-purple-500/20 hover:shadow-lg hover:shadow-purple-500/30 transition-all"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
            )}

            {project.link && project.link !== "#" && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-white/10 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-cyan-500/15 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live Demo</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => onSelect(project)}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:text-purple-500 dark:hover:text-purple-300 transition-colors"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

export function ProjectsSection({ items = defaultProjects }: { items?: ProjectItem[] }) {
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [activeModalProject, setActiveModalProject] =
    useState<ProjectItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category)));
    return ["All", ...unique];
  }, [items]);

  const visibleProjects = useMemo(() => {
    if (selectedFilter === "All") return items;
    return items.filter((item) => item.category === selectedFilter);
  }, [items, selectedFilter]);

  return (
    <section id="projects" className="py-24 px-4 relative">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            Selected Work
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold gradient-text mt-2 mb-4">
            My Projects
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Each project is built with passion and precision.
          </p>
        </motion.div>

        <div className="flex justify-center mb-12">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full glass-panel p-1.5">
            {categories.map((category) => {
              const isSelected = selectedFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedFilter(category)}
                  className={`relative px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-colors ${
                    isSelected
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 shadow-md"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={setActiveModalProject}
              />
            ))}
          </AnimatePresence>

          {selectedFilter === "All" && (
            <motion.a
              href="#contact"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              whileHover={{ y: -6 }}
              className="group relative flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-slate-300 dark:border-white/20 bg-white/40 dark:bg-obsidian-800/40 backdrop-blur-md p-8 min-h-[380px] transition-all hover:border-cyan-400/70 hover:bg-cyan-500/[0.04]"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/15 to-purple-500/15 border border-cyan-500/25 text-cyan-500 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90">
                <Plus className="h-7 w-7" />
              </div>
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                Your Idea Next
              </span>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-3">
                Let&apos;s Build Something Great
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs mb-6 leading-relaxed">
                Need an intelligent app, mobile game, or custom AI tool? Let&apos;s
                turn your concept into a shipped product.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-600 dark:text-cyan-400 group-hover:gap-2.5 transition-all">
                <Sparkles className="h-4 w-4" />
                <span>Start a Project Request</span>
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.a>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {activeModalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl glass-panel bg-white dark:bg-obsidian-800 p-6 sm:p-7 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveModalProject(null)}
                aria-label="Close project details"
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                {activeModalProject.icon.startsWith("http") || activeModalProject.icon.startsWith("/") ? (<img src={activeModalProject.icon} alt={activeModalProject.title} className="h-11 w-11 rounded-xl object-cover border border-white/15" />) : (<span className="text-3xl">{activeModalProject.icon}</span>)}
                <div>
                  <span className="font-mono text-xs text-cyan-600 dark:text-cyan-400">
                    {activeModalProject.category}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {activeModalProject.title}
                  </h3>
                </div>
              </div>

              <div
                className={`h-1.5 w-20 rounded-full bg-gradient-to-r ${activeModalProject.gradient} mb-4`}
              />

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                {activeModalProject.description}
              </p>

              <div className="mb-5">
                <h4 className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Key Highlights
                </h4>
                <ul className="space-y-2.5">
                  {activeModalProject.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {activeModalProject.tech.map((techName) => (
                  <span
                    key={techName}
                    className="font-mono px-3 py-1 text-xs rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                  >
                    {techName}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                {activeModalProject.downloadLink && (
                  <a
                    href={activeModalProject.downloadLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </a>
                )}
                {activeModalProject.link && activeModalProject.link !== "#" && (
                  <a
                    href={activeModalProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-white/10 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
