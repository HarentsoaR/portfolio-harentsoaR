'use client';

import { About } from '@/components/About';
import { Career } from '@/components/Career';
import { Contact } from '@/components/Contact';
import { CursorGlow } from '@/components/CursorGlow';
import { CosmicJourney } from '@/components/experience/CosmicJourney';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { ProjectsSection } from '@/components/ProjectsSection';
import { Skills } from '@/components/Skills';
import { StorySection } from '@/components/StorySection';

export default function Home() {
  return (
    <div className="relative bg-bg text-ink">
      {/* The cosmic core lives behind the narrative, from the hero until Skills. */}
      <CosmicJourney />
      <div className="relative z-10">
        <CursorGlow />
        <Header />
        <main>
          <Hero />
          <About />
          <StorySection />
          <Career />
          <Skills />
          <ProjectsSection />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  );
}
