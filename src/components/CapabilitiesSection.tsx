"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, Code2, Gamepad2, Smartphone } from "lucide-react";
import { capabilities, techMarqueeItems } from "@/config/site";

const iconById = {
  "ai-tool": BrainCircuit,
  "mobile-app": Smartphone,
  game: Gamepad2,
  "web-api": Code2,
};

function SpotlightCapabilityCard({
  item,
  index,
}: {
  item: (typeof capabilities)[number];
  index: number;
}) {
  const [spotlight, setSpotlight] = useState({ posX: 0, posY: 0, visible: false });
  const CardIcon = iconById[item.id as keyof typeof iconById] ?? Code2;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setSpotlight({
      posX: event.clientX - rect.left,
      posY: event.clientY - rect.top,
      visible: true,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.55,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, visible: false }))}
      className="group relative rounded-2xl glass-panel p-6 overflow-hidden transition-colors hover:border-cyan-400/40"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.posX}px ${spotlight.posY}px, rgba(34, 211, 238, 0.16), transparent 72%)`,
        }}
      />

      <div className="relative z-10">
        <div
          className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
        >
          <CardIcon className="h-6 w-6" />
        </div>

        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2.5">
          {item.title}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
          {item.summary}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/10"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function CapabilitiesSection() {
  const repeatedItems = [...techMarqueeItems, ...techMarqueeItems];

  return (
    <section id="capabilities" className="py-20 px-4 relative">
      <div className="mx-auto max-w-6xl">
        <div className="relative mb-20 overflow-hidden rounded-2xl glass-panel py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max gap-4 animate-marquee hover:[animation-play-state:paused]">
            {repeatedItems.map((label, index) => (
              <span
                key={`${label}-${index}`}
                className="inline-flex items-center gap-2 rounded-full bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 px-4 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            What I Build
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-2 mb-4 text-slate-900 dark:text-white">
            Engineered With{" "}
            <span className="gradient-text">AI-Powered Precision</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            From mobile utilities and interactive games to custom AI tools and
            APIs—built end to end with speed and craft.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {capabilities.map((item, index) => (
            <SpotlightCapabilityCard
              key={item.id}
              item={item}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
