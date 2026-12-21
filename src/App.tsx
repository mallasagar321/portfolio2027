import { useCallback, useRef, useState } from "react";
import About from "./components/About";
import AltitudePredictor from "./components/AltitudePredictor";
import NowBuilding from "./components/NowBuilding";
import Blog from "./components/Blog";
import Beyond from "./components/Beyond";
import CommandPalette from "./components/CommandPalette";
import Contact from "./components/Contact";
import Education from "./components/Education";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import PwaStatus from "./components/PwaStatus";
import Navbar from "./components/Navbar";
import Projects from "./components/Projects";
import ScrollControls from "./components/ScrollControls";
import Skills from "./components/Skills";
import Technology from "./components/Technology";
import { useReveal } from "./hooks/useReveal";
import { useTheme } from "./hooks/useTheme";
import VoiceTour from "./VoiceTour";
import type { VoiceTourHandle } from "./VoiceTour";
import type { Category } from "./portfolio";

// App only wires the sections together. Page content comes from portfolio.ts.
export default function App() {
  const voiceTour = useRef<VoiceTourHandle>(null);
  const [filter, setFilter] = useState<Category>("All projects");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useReveal();
  const { theme, toggle: toggleTheme } = useTheme();

  return (
    <div className="site">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollControls />
      <Navbar onOpenPalette={openPalette} theme={theme} onToggleTheme={toggleTheme} />
      <main id="main">
        <Hero onStartTour={(button) => voiceTour.current?.start(button)} />
        <About />
        <NowBuilding />
        <Skills />
        <Projects filter={filter} onFilterChange={setFilter} />
        <Technology onShowAiProjects={() => setFilter("AI & IoT")} />
        <AltitudePredictor />
        <Education />
        <Beyond />
        <Experience />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <PwaStatus />
      <VoiceTour ref={voiceTour} />
      <CommandPalette
        open={paletteOpen}
        onOpen={openPalette}
        onClose={closePalette}
        onStartTour={(origin) => voiceTour.current?.start(origin)}
      />
    </div>
  );
}
