import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Linkedin, Github } from 'lucide-react';
import { PERSONAL_INFO, FEATURED_PROJECTS } from '../constants';

const Hero: React.FC = () => {
  return (
    <section id="home" className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20">
      <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-10 lg:gap-12 items-start">
        {/* Left: Intro */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="space-y-5"
        >
          <p className="text-sm font-mono text-accent tracking-tight">
            {PERSONAL_INFO.status}
          </p>

          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-ink leading-[1.1] lg:whitespace-nowrap">
              {PERSONAL_INFO.name}
            </h1>
            <p className="text-xl md:text-2xl font-medium text-muted">
              {PERSONAL_INFO.role}
            </p>
          </div>

          <p className="text-base md:text-lg text-ink/90 leading-relaxed max-w-xl">
            {PERSONAL_INFO.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#projects"
              className="px-5 py-2.5 bg-accent text-accent-fg rounded-lg text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              View projects <ArrowRight size={16} aria-hidden="true" />
            </a>

            <a
              href={PERSONAL_INFO.resume}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-surface text-ink rounded-lg text-sm font-semibold inline-flex items-center gap-2 border border-border hover:border-accent transition-colors"
            >
              <FileText size={16} aria-hidden="true" />
              Resume
            </a>

            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="p-2.5 bg-surface text-ink rounded-lg border border-border hover:border-accent hover:text-accent transition-colors"
            >
              <Github size={18} aria-hidden="true" />
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="p-2.5 bg-surface text-ink rounded-lg border border-border hover:border-accent hover:text-accent transition-colors"
            >
              <Linkedin size={18} aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Right: Results Panel */}
        <motion.aside
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          aria-label="Measured project results"
          className="bg-surface border border-border rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-muted font-medium">
              Measured results
            </h2>
            <span className="text-xs font-mono text-muted">2 projects</span>
          </div>

          <div className="divide-y divide-border">
            {FEATURED_PROJECTS.map((project) => (
              <div key={project.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                <a
                  href={`#project-${project.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent transition-colors"
                >
                  {project.title}
                </a>
                <div className="grid grid-cols-2 gap-3">
                  {project.metrics.map((metric) => (
                    <div key={`${project.id}-${metric.label}`} className="space-y-0.5">
                      <p className="font-mono text-xl font-semibold text-accent leading-none">
                        {metric.value}
                      </p>
                      <p className="text-xs text-ink font-medium leading-snug pt-1">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[11px] text-muted leading-snug">
                  {project.id === 'contrib'
                    ? '18 queries · development set'
                    : 'vs serial · 30 req/config · synthetic agents'}
                </p>
              </div>
            ))}
          </div>
        </motion.aside>
      </div>
    </section>
  );
};

export default Hero;
