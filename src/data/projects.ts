export type ProjectCategory = "Mobile App" | "Game" | "Web App" | "AI Tool";

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string;
  highlights: string[];
  tech: string[];
  link: string;
  gradient: string;
  accentHex: string;
  icon: string;
  visualTheme: "salah" | "blocks" | "default";
  downloadLink: string;
}

export const projects: ProjectItem[] = [
  {
    id: 1,
    slug: "salah-reminder",
    title: "Salah Reminder",
    category: "Mobile App",
    description:
      "A prayer time reminder app with accurate location-based prayer timings and customizable alerts for all 5 daily prayers.",
    highlights: [
      "Accurate GPS & location-based prayer schedule calculation via Adhan API",
      "Customizable reminder alerts across Fajr, Dhuhr, Asr, Maghrib, and Isha",
      "Smooth cross-platform experience built with React Native and Expo",
    ],
    tech: ["React Native", "Expo", "Adhan API"],
    link: "#",
    gradient: "from-cyan-400 to-blue-600",
    accentHex: "#22d3ee",
    icon: "🕌",
    visualTheme: "salah",
    downloadLink: "https://example.com/download/salah-reminder",
  },
  {
    id: 2,
    slug: "qi-block-blast",
    title: "Qi Block Blast",
    category: "Game",
    description:
      "An addictive block blast puzzle game with vibrant visuals, power-ups, and increasing difficulty levels.",
    highlights: [
      "Satisfying tactile block-matching loop with escalating challenge curves",
      "Dynamic power-ups and vibrant animated visual effects",
      "Engineered in Unity & C# for smooth mobile frame rates",
    ],
    tech: ["Unity", "C#", "Mobile"],
    link: "#",
    gradient: "from-purple-500 to-pink-500",
    accentHex: "#c084fc",
    icon: "🧩",
    visualTheme: "blocks",
    downloadLink: "https://example.com/download/qi-block-blast",
  },
];
