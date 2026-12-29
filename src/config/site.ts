export const siteConfig = {
  brandName: "ContinuumLabs",
  metaTitle: "ContinuumLabs — AI Application Developer",
  metaDescription:
    "Turning ideas into reality. I build intelligent apps, games, and tools that make a difference.",
  availabilityLabel: "Available for new projects",
  roleTag: "Solo Dev • AI-Assisted Engineering",
  hero: {
    lineOne: "Turning Ideas",
    lineTwo: "Into Reality",
    subtitle:
      "I build intelligent apps, games, and tools that make a difference.",
    rotatingSpecialties: [
      "Intelligent Apps",
      "Mobile Games",
      "AI & ML Tools",
      "APIs & Backends",
    ],
    primaryCta: { label: "View Projects", href: "#projects" },
    secondaryCta: { label: "Get In Touch", href: "#contact" },
  },
  navLinks: [
    { label: "Home", href: "#home" },
    { label: "Capabilities", href: "#capabilities" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  socials: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    github: process.env.NEXT_PUBLIC_GITHUB_URL || "",
    x: process.env.NEXT_PUBLIC_X_URL || "",
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  },
};

export const capabilities = [
  {
    id: "ai-tool",
    title: "AI / ML Tools",
    summary:
      "Workflow-accelerating assistants, smart automations, and AI-native utilities engineered for speed.",
    tags: ["LLMs", "Automation", "Intelligent UX"],
    accent: "from-cyan-400 to-sky-500",
  },
  {
    id: "mobile-app",
    title: "Mobile Apps",
    summary:
      "Cross-platform iOS & Android experiences with responsive interfaces, location services, and timely alerts.",
    tags: ["React Native", "Expo", "Cross-Platform"],
    accent: "from-blue-400 to-indigo-500",
  },
  {
    id: "game",
    title: "Games & Interactive",
    summary:
      "Vibrant, tactile mobile puzzle and arcade games built with crisp mechanics, power-ups, and polish.",
    tags: ["Unity", "C#", "Mobile Gaming"],
    accent: "from-purple-400 to-pink-500",
  },
  {
    id: "web-api",
    title: "Web Apps & APIs",
    summary:
      "Modern full-stack web applications and reliable backend APIs deployed cleanly on cloud edge networks.",
    tags: ["Next.js", "TypeScript", "REST APIs"],
    accent: "from-emerald-400 to-cyan-500",
  },
];

export const techMarqueeItems = [
  "React Native",
  "Expo",
  "Unity",
  "C#",
  "Next.js",
  "TypeScript",
  "AI / ML Tools",
  "Adhan API",
  "Mobile Apps",
  "REST APIs",
  "Tailwind CSS",
  "Vercel Edge",
];

export const contactOptions = {
  projectTypes: [
    { value: "web-app", label: "Web Application" },
    { value: "mobile-app", label: "Mobile App" },
    { value: "ai-tool", label: "AI / ML Tool" },
    { value: "game", label: "Game" },
    { value: "api", label: "API / Backend" },
    { value: "other", label: "Other" },
  ],
  budgets: [
    { value: "<500", label: "< $500" },
    { value: "500-2000", label: "$500 – $2,000" },
    { value: "2000-5000", label: "$2,000 – $5,000" },
    { value: "5000+", label: "$5,000+" },
  ],
  timelines: [
    { value: "1-2 weeks", label: "1 – 2 weeks" },
    { value: "1 month", label: "1 month" },
    { value: "2-3 months", label: "2 – 3 months" },
    { value: "flexible", label: "Flexible / Not sure" },
  ],
};
