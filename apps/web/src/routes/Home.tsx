import { PageShell } from "../components/PageShell";
import { Hero } from "../components/Hero";
import { StatusBar } from "../components/StatusBar";
import { Professions } from "../components/Professions";
import { Portfolio } from "../components/Portfolio";
import { ContactSection } from "../components/ContactSection";

export function Home() {
  return (
    <PageShell>
      <Hero />
      <StatusBar />
      <Professions />
      <Portfolio />
      <ContactSection />
    </PageShell>
  );
}
