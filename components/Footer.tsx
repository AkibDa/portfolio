import React from 'react';
import { Mail, Linkedin, Github, ExternalLink } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';
import BorderFill from './BorderFill';

const Footer: React.FC = () => {
  return (
    <footer className="bg-bg text-ink py-12 px-6">
      <div className="max-w-site mx-auto flex flex-col md:flex-row justify-between gap-10">
        <div className="space-y-3 max-w-md">
          <h2 className="text-base font-bold text-ink">{PERSONAL_INFO.name}</h2>
          <p className="text-sm text-muted">
            AI Engineer focused on multi-agent systems, code search, and measurable evaluation in Python.
          </p>
          <div className="flex gap-2 pt-1">
            <BorderFill radius={8} className="rounded-lg bg-surface border border-border inline-flex">
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                aria-label="Send email"
                className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-2 hover:text-accent rounded-lg transition-colors text-muted inline-flex items-center justify-center"
              >
                <Mail size={16} aria-hidden="true" />
              </a>
            </BorderFill>
            <BorderFill radius={8} className="rounded-lg bg-surface border border-border inline-flex">
              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-2 hover:text-accent rounded-lg transition-colors text-muted inline-flex items-center justify-center"
              >
                <Linkedin size={16} aria-hidden="true" />
              </a>
            </BorderFill>
            <BorderFill radius={8} className="rounded-lg bg-surface border border-border inline-flex">
              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-2 hover:text-accent rounded-lg transition-colors text-muted inline-flex items-center justify-center"
              >
                <Github size={16} aria-hidden="true" />
              </a>
            </BorderFill>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 md:gap-16">
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-muted">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#home" className="text-muted hover:text-ink transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#projects" className="text-muted hover:text-ink transition-colors">
                  Projects
                </a>
              </li>
              <li>
                <a href="#experience" className="text-muted hover:text-ink transition-colors">
                  Experience
                </a>
              </li>
              <li>
                <a href="#skills" className="text-muted hover:text-ink transition-colors">
                  Skills
                </a>
              </li>
              <li>
                <a href="#contact" className="text-muted hover:text-ink transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-muted">
              Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={PERSONAL_INFO.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted hover:text-ink transition-colors inline-flex items-center gap-1.5"
                >
                  Resume <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted hover:text-ink transition-colors"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted hover:text-ink transition-colors"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-site mx-auto pt-8 mt-10 border-t border-border text-muted text-xs font-mono">
        &copy; {new Date().getFullYear()} {PERSONAL_INFO.name}
      </div>
    </footer>
  );
};

export default Footer;
