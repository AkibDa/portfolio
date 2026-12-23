import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { OTHER_PROJECTS } from '../constants';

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
            <motion.article
              key={project.title}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col p-6 bg-surface rounded-xl border border-border space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-ink leading-snug">
                  {project.title}
                </h3>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${project.title} repository on GitHub`}
                  className="p-1.5 text-muted hover:text-accent bg-bg rounded-lg border border-border hover:border-accent transition-colors shrink-0"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>

              <p className="text-sm text-muted leading-relaxed">
                {project.description}
              </p>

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
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OtherProjects;
