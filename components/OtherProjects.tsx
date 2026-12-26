import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { OTHER_PROJECTS } from '../constants';
import type { Project } from '../types';
import BorderFill from './BorderFill';

const TiltCard: React.FC<{ project: Project }> = ({ project }) => {
  const [transform, setTransform] = useState<string>('');

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 6).toFixed(2);
    const ry = (px * 6).toFixed(2);
    setTransform(`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`);
  };

  const handleMouseLeave = () => setTransform('');

  return (
    <motion.div
      initial={{ opacity: 0.2, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35 }}
      className="h-full"
    >
      <BorderFill
        as="article"
        radius={12}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: transform || undefined,
          transition: transform ? 'transform 80ms ease-out' : 'transform 220ms ease-out',
          willChange: transform ? 'transform' : undefined,
        }}
        className="flex flex-col h-full p-6 bg-surface rounded-xl border border-border space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-ink leading-snug">
            {project.title}
          </h3>
          <BorderFill radius={8} className="rounded-lg bg-bg border border-border inline-flex shrink-0">
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              aria-label={`View ${project.title} repository on GitHub`}
              className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-1.5 text-muted hover:text-accent transition-colors rounded-lg inline-flex items-center justify-center"
            >
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </BorderFill>
        </div>

        <p className="text-sm text-muted leading-relaxed">{project.description}</p>

        <ul className="space-y-1.5 text-sm text-ink/90 list-disc pl-4 flex-grow">
          {project.achievements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-1.5 pt-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono px-2 py-0.5 bg-bg text-muted text-[11px] font-medium rounded border border-border"
            >
              {tag}
            </span>
          ))}
        </div>
      </BorderFill>
    </motion.div>
  );
};

const OtherProjects: React.FC = () => {
  return (
    <section
      id="other-projects"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-8">
        <div className="space-y-2 text-left">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">
            Other projects
          </h2>
          <p className="text-muted max-w-2xl">
            Earlier work across multi-agent workflows, AI-assisted backends, and computer vision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {OTHER_PROJECTS.map((project) => (
            <TiltCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default OtherProjects;
