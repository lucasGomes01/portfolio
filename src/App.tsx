import { lazy, Suspense, useEffect } from "react";
import { Header } from "./components/Header";
import { About } from "./sections/About/About";
import { Home } from "./sections/home/Home";
import { CookieBanner } from "./components/CookieBanner";
import i18n from "./i18n";
import { initOutboundTracking, initScrollTracking, trackLanguage } from "./lib/analytics";
import { initReveal } from "./lib/reveal";

// Below-the-fold sections live in their own chunks, so the first screen
// only downloads and runs the code it needs.
const Projects = lazy(() => import("./sections/Projects/Projects").then((m) => ({ default: m.Projects })));
const Skills = lazy(() => import("./sections/skills/Skills").then((m) => ({ default: m.Skills })));
const Contact = lazy(() => import("./sections/Contact/Contact").then((m) => ({ default: m.Contact })));
const Footer = lazy(() => import("./components/Footer").then((m) => ({ default: m.Footer })));

const SECTION_IDS = ["home", "about", "projects", "skills", "contact"];

/**
 * Shown while the lazy sections download (usually a few ms). Keeps the
 * section ids in the page so header links can already scroll to them.
 */
function SectionsFallback() {
  return (
    <>
      <section id="projects" style={{ minHeight: "100vh" }} />
      <section id="skills" style={{ minHeight: "100vh" }} />
      <section id="contact" style={{ minHeight: "100vh" }} />
    </>
  );
}

/** Rendered after the lazy sections, so every tracked section is in the DOM. */
function ScrollTracking() {
  useEffect(() => initScrollTracking(SECTION_IDS), []);
  return null;
}

function App() {
  useEffect(() => initReveal(), []);
  useEffect(() => initOutboundTracking(), []);
  useEffect(() => trackLanguage(i18n.language), []);

  return (
    <div style={{ background: "var(--color-dark-bg)", minHeight: "100vh" }}>
      <Header />
      <Home />
      <About />
      <Suspense fallback={<SectionsFallback />}>
        <Projects />
        <Skills />
        <Contact />
        <Footer />
        <ScrollTracking />
      </Suspense>
      <CookieBanner />
    </div>
  );
}

export default App;
