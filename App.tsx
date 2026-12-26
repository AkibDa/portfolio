import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { WebGLProvider } from './components/WebGLManager';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ResultsStrip from './components/ResultsStrip';
import FeaturedProjects from './components/FeaturedProjects';
import Experience from './components/Experience';
import OtherProjects from './components/OtherProjects';
import Skills from './components/Skills';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import RobotController from './components/RobotController';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore storage errors
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem('theme')) {
          setIsDarkMode(event.matches);
        }
      } catch {
        setIsDarkMode(event.matches);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <WebGLProvider>
        <div className="min-h-screen bg-bg text-ink selection:bg-accent-soft selection:text-accent transition-colors duration-200">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[130] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-accent-fg focus:text-sm focus:font-semibold"
          >
            Skip to main content
          </a>
          <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
          <main id="main-content" tabIndex={-1} className="focus:outline-none">
            <Hero isDarkMode={isDarkMode} />
            <ResultsStrip />
            <FeaturedProjects isDarkMode={isDarkMode} />
            <Experience />
            <OtherProjects />
            <Skills isDarkMode={isDarkMode} />
            <Education />
            <Contact />
          </main>
          <Footer />

          {/* 3D robot fly-in intro + full-screen chase (falls back to SVG robot / "Next section" button) */}
          <RobotController isDarkMode={isDarkMode} />
        </div>
      </WebGLProvider>
    </MotionConfig>
  );
};

export default App;
