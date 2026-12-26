import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';
import BorderFill from './BorderFill';

interface NavbarProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const navLinks = [
  { name: 'Projects', href: '#projects', id: 'projects' },
  { name: 'Experience', href: '#experience', id: 'experience' },
  { name: 'Skills', href: '#skills', id: 'skills' },
  { name: 'Contact', href: '#contact', id: 'contact' },
];

const Navbar: React.FC<NavbarProps> = ({ isDarkMode, toggleDarkMode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const sections = ['home', 'projects', 'experience', 'skills', 'contact'];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.05,
      }
    );

    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-[60] bg-bg/95 backdrop-blur border-b border-border">
      <nav
        aria-label="Primary navigation"
        className="max-w-site mx-auto px-6 h-16 flex items-center justify-between gap-4"
      >
        <a
          href="#home"
          aria-label={`${PERSONAL_INFO.name} — Home`}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center sm:justify-start gap-2.5 text-ink hover:text-accent transition-colors shrink-0 rounded-lg"
        >
          <picture className="shrink-0">
            <source srcSet="/headshot.webp" type="image/webp" />
            <img
              src="/headshot.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover border border-border"
            />
          </picture>
          <span className="text-sm font-semibold tracking-tight hidden sm:inline">
            {PERSONAL_INFO.name}
          </span>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive ? 'text-accent' : 'text-muted hover:text-ink'
                }`}
              >
                {link.name}
              </a>
            );
          })}

          <div className="h-4 w-px bg-border" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface border border-transparent hover:border-border transition-colors"
          >
            {isDarkMode ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
          </button>

          <a
            href={PERSONAL_INFO.resume}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-accent text-accent-fg rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Resume
          </a>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <BorderFill radius={8} className="rounded-lg border border-border bg-surface inline-flex">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[44px] min-h-[44px] p-2 rounded-lg text-muted hover:text-ink transition-colors inline-flex items-center justify-center"
            >
              {isDarkMode ? (
                <Sun size={18} aria-hidden="true" />
              ) : (
                <Moon size={18} aria-hidden="true" />
              )}
            </button>
          </BorderFill>

          <BorderFill radius={8} className="rounded-lg border border-border bg-surface inline-flex">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              className="min-w-[44px] min-h-[44px] p-2 rounded-lg text-muted hover:text-ink transition-colors inline-flex items-center justify-center"
            >
              {mobileMenuOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
            </button>
          </BorderFill>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="md:hidden border-t border-border bg-surface px-6 py-4"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`min-h-[44px] flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-ink hover:bg-bg'
                    }`}
                  >
                    {link.name}
                  </a>
                );
              })}

              <a
                href={PERSONAL_INFO.resume}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 min-h-[44px] flex items-center justify-center px-4 py-2.5 bg-accent text-accent-fg rounded-lg text-sm font-semibold text-center hover:opacity-90 transition-opacity"
              >
                Resume
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
