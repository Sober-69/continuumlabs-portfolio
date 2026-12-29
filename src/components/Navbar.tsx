"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Navbar({ brandName = siteConfig.brandName }: { brandName?: string }) {
  const [isDark, setIsDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const darkEnabled = !storedTheme || storedTheme === "dark";
    setIsDark(darkEnabled);
    document.documentElement.classList.toggle("dark", darkEnabled);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const sectionIds = ["home", "capabilities", "projects", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    for (const sectionId of sectionIds) {
      const element = document.getElementById(sectionId);
      if (element) observer.observe(element);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="h-[2.5px] origin-left bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500"
      />

      <div className="mx-auto max-w-6xl px-4 pt-3">
        <nav
          aria-label="Primary Navigation"
          className={`flex items-center justify-between rounded-2xl px-4 sm:px-6 h-16 transition-all duration-300 ${
            isScrolled
              ? "glass-panel shadow-xl shadow-cyan-950/5 dark:shadow-black/40"
              : "bg-white/55 dark:bg-obsidian-900/55 backdrop-blur-md border border-slate-200/60 dark:border-white/5"
          }`}
        >
          <a
            href="#home"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <motion.span
              whileHover={{ rotate: 180 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-md shadow-cyan-500/25"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
              </svg>
            </motion.span>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight gradient-text">
              {brandName}
            </span>
          </a>

          <div className="hidden md:flex items-center gap-1 rounded-full bg-slate-100/80 dark:bg-white/5 p-1 border border-slate-200/70 dark:border-white/10">
            {siteConfig.navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    isActive
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-white dark:bg-white/10 shadow-sm border border-slate-200/70 dark:border-white/10"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileTap={{ scale: 0.9 }}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-cyan-300 border border-slate-200/80 dark:border-white/10 hover:border-cyan-400/60 transition-colors"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Sun className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Moon className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200/80 dark:border-white/10"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="md:hidden mt-2 rounded-2xl glass-panel p-2 overflow-hidden"
            >
              {siteConfig.navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    activeSection === link.href
                      ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
