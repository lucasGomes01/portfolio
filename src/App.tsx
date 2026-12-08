import { useEffect } from "react";
import AOS from 'aos';
import { Header } from "./components/Header";
import { About } from "./sections/About/About";
import { Home } from "./sections/home/Home";
import { Projects } from "./sections/Projects/Projects";
import { Skills } from "./sections/skills/Skills";
import { Contact } from "./sections/Contact/Contact";
import { Footer } from "./components/Footer";
import { CookieBanner } from "./components/CookieBanner";
import i18n from "./i18n";
import { initOutboundTracking, initScrollTracking, trackLanguage } from "./lib/analytics";

import 'aos/dist/aos.css';

function App() {
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });
  }, []);

  useEffect(() => initScrollTracking(["home", "about", "projects", "skills", "contact"]), []);
  useEffect(() => initOutboundTracking(), []);
  useEffect(() => trackLanguage(i18n.language), []);

  return (
    <div style={{ background: "var(--color-dark-bg)", minHeight: "100vh" }}>
      <Header />
      <Home />
      <About />
      <Projects />
      <Skills />
      <Contact />
      <Footer />
      <CookieBanner />
    </div>
  );
}

export default App;