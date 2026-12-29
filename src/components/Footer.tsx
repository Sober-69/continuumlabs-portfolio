"use client";

import { motion } from "framer-motion";
import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import type { EditableSiteSettings } from "@/lib/contentStore";

export function Footer({ settings }: { settings: EditableSiteSettings }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 dark:border-white/10 py-10 px-4 mt-10">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <span className="font-display text-lg font-bold gradient-text">
            {settings.brandName}
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
            •
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {currentYear} {settings.brandName}. Turning ideas into reality.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-xl glass-panel text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
          {settings.github && (
            <a
              href={settings.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-xl glass-panel text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {settings.linkedin && (
            <a
              href={settings.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-xl glass-panel text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}

          <motion.a
            href="#home"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-3.5 py-2 text-xs font-mono text-slate-600 dark:text-slate-300 hover:text-cyan-500 hover:border-cyan-400/50 transition-colors"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Top</span>
          </motion.a>
        </div>
      </div>
    </footer>
  );
}
