"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Cpu,
  Gamepad2,
  Layers,
  Smartphone,
  Sparkles,
  Terminal,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { EditableSiteSettings } from "@/lib/contentStore";
import { MagneticButton } from "./MagneticButton";

const pipelineStages = [
  {
    step: "01",
    label: "Concept & AI Architecture",
    status: "Rapid prototyping",
    accent: "from-cyan-400 to-sky-500",
    icon: Cpu,
  },
  {
    step: "02",
    label: "Mobile Apps & Games",
    status: "React Native • Unity",
    accent: "from-indigo-400 to-purple-500",
    icon: Gamepad2,
  },
  {
    step: "03",
    label: "Shipped to Production",
    status: "Fast, polished, reliable",
    accent: "from-purple-400 to-pink-500",
    icon: Layers,
  },
];

export function HeroSection({ settings }: { settings: EditableSiteSettings }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [specialtyIndex, setSpecialtyIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSpecialtyIndex(
        (current) => (current + 1) % settings.rotatingSpecialties.length
      );
    }, 2600);
    return () => window.clearInterval(interval);
  }, []);

  const lineOneWords = settings.heroLineOne.split(" ");
  const lineTwoWords = settings.heroLineTwo.split(" ");

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen flex items-center pt-28 pb-16 px-4 overflow-hidden"
    >
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto max-w-6xl w-full"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5 rounded-full glass-panel px-4 py-1.5 mb-7"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {settings.availabilityLabel}
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
                •
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
                {settings.roleTag}
              </span>
            </motion.div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.06] mb-6">
              <span className="block overflow-hidden pb-1">
                {lineOneWords.map((word, index) => (
                  <motion.span
                    key={word}
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.1 + index * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block mr-3 last:mr-0 gradient-text"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
              <span className="block overflow-hidden">
                {lineTwoWords.map((word, index) => (
                  <motion.span
                    key={word}
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.3 + index * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block mr-3 last:mr-0 text-slate-900 dark:text-white"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.48 }}
              className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0 mb-5 leading-relaxed"
            >
              {settings.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.58 }}
              className="flex items-center justify-center lg:justify-start gap-2.5 text-sm font-mono text-slate-500 dark:text-slate-400 mb-9"
            >
              <Sparkles className="h-4 w-4 text-cyan-500 shrink-0" />
              <span>Focused on</span>
              <span className="relative inline-flex h-7 items-center overflow-hidden rounded-lg bg-cyan-500/10 border border-cyan-500/25 px-3 text-cyan-600 dark:text-cyan-300 font-semibold min-w-[162px] justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={settings.rotatingSpecialties[specialtyIndex % settings.rotatingSpecialties.length]}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -18, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="whitespace-nowrap"
                  >
                    {settings.rotatingSpecialties[specialtyIndex % settings.rotatingSpecialties.length]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.66 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              <MagneticButton>
                <a
                  href={siteConfig.hero.primaryCta.href}
                  className="btn-sheen group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-all"
                >
                  <span>{siteConfig.hero.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </MagneticButton>

              <MagneticButton>
                <a
                  href={siteConfig.hero.secondaryCta.href}
                  className="group inline-flex items-center gap-2 rounded-full glass-panel px-8 py-3.5 text-sm sm:text-base font-semibold text-slate-800 dark:text-white hover:border-cyan-400/70 transition-all"
                >
                  <span>{siteConfig.hero.secondaryCta.label}</span>
                </a>
              </MagneticButton>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-cyan-500/35 via-indigo-500/20 to-purple-600/35 blur-2xl opacity-75" />

              <div className="relative rounded-3xl glass-panel p-6 overflow-hidden">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200/80 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <Terminal className="h-3.5 w-3.5 text-cyan-500" />
                    <span>continuum.studio</span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {pipelineStages.map((stage, index) => {
                    const StageIcon = stage.icon;
                    return (
                      <motion.div
                        key={stage.step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.55 + index * 0.14, duration: 0.5 }}
                        whileHover={{ x: 6 }}
                        className="group flex items-center gap-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 p-3.5 transition-colors hover:border-cyan-400/40"
                      >
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stage.accent} text-white shadow-md`}
                        >
                          <StageIcon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {stage.label}
                            </span>
                            <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
                              {stage.step}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {stage.status}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Smartphone className="h-4 w-4 text-purple-500" />
                    <span>Apps • Games • AI Tools</span>
                  </div>
                  <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    AI-Accelerated
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.6 }}
          className="mt-16 flex justify-center"
        >
          <a
            href="#capabilities"
            aria-label="Scroll to capabilities"
            className="group flex flex-col items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-cyan-500 transition-colors"
          >
            <span>Explore</span>
            <motion.span
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 dark:border-white/15 group-hover:border-cyan-400"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
