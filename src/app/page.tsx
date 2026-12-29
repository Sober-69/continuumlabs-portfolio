import { AnimatedBackground } from "@/components/AnimatedBackground";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { ProjectsSection } from "@/components/ProjectsSection";
import { getPortfolioData } from "@/lib/contentStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { projects, settings } = await getPortfolioData();

  return (
    <>
      <AnimatedBackground />
      <Navbar brandName={settings.brandName} />
      <main>
        <HeroSection settings={settings} />
        <CapabilitiesSection />
        <ProjectsSection items={projects} />
        <ContactSection />
      </main>
      <Footer settings={settings} />
    </>
  );
}
