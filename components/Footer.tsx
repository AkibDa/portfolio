import React from 'react';
import { Mail, Linkedin, Github, ExternalLink } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-950 text-white py-16 px-6 lg:px-24">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-12">
        <div className="space-y-4 max-w-md">
          <h2 className="text-2xl font-bold">{PERSONAL_INFO.name}</h2>
          <p className="text-gray-400">
            AI Engineer focused on multi-agent systems, code search, and measurable evaluation in Python.
          </p>
          <div className="flex gap-3">
            <a
              href={`mailto:${PERSONAL_INFO.email}`}
              aria-label="Send email"
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gray-300 hover:text-white"
            >
              <Mail size={18} aria-hidden="true" />
            </a>
            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gray-300 hover:text-white"
            >
              <Linkedin size={18} aria-hidden="true" />
            </a>
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gray-300 hover:text-white"
            >
              <Github size={18} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 md:gap-20">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#home" className="text-gray-300 hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#projects" className="text-gray-300 hover:text-white transition-colors">
                  Projects
                </a>
              </li>
              <li>
                <a href="#experience" className="text-gray-300 hover:text-white transition-colors">
                  Experience
                </a>
              </li>
              <li>
                <a href="#skills" className="text-gray-300 hover:text-white transition-colors">
                  Skills
                </a>
              </li>
              <li>
                <a href="#contact" className="text-gray-300 hover:text-white transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={PERSONAL_INFO.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  Resume <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto pt-12 mt-12 border-t border-white/10 text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} {PERSONAL_INFO.name}.
      </div>
    </footer>
  );
};

export default Footer;
