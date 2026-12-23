import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { FEATURED_PROJECTS } from '../constants';
import { ContribDiagram, OrcaDiagram } from './ArchitectureDiagrams';

const FeaturedProjects: React.FC = () => {
  return (
    <section
      id="projects"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-10">
        <div className="space-y-2 text-left">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">
            Featured projects
          </h2>
          <p className="text-muted max-w-2xl">
            Two measured systems across code retrieval and multi-agent orchestration.
          </p>
        </div>

        <div className="space-y-8">
          {FEATURED_PROJECTS.map((project) => (
            <motion.article
              key={project.id}
              id={`project-${project.id}`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35 }}
              className="p-6 md:p-8 bg-surface rounded-xl border border-border space-y-7 scroll-mt-24"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight text-ink">
                    {project.title}
                  </h3>
                  <p className="text-sm md:text-base text-muted">
                    {project.subtitle}
                  </p>
                </div>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-bg text-ink border border-border text-sm font-medium hover:border-accent hover:text-accent transition-colors shrink-0 self-start"
                >
                  View repo <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>

              {/* Metrics with explicit qualifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.metrics.map((metric) => (
                  <div
                    key={`${project.id}-${metric.label}`}
                    className="p-4 rounded-xl bg-bg border border-border"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-2xl md:text-3xl font-semibold text-accent">
                        {metric.value}
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {metric.label}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-muted mt-1.5">
                      {metric.qualifier}
                    </p>
                  </div>
                ))}
              </div>

              {/* Problem / Approach / Result */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                    Problem
                  </h4>
                  <p className="text-sm text-ink/90 leading-relaxed">
                    {project.problem}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                    Approach
                  </h4>
                  <ul className="space-y-1.5 text-sm text-ink/90 list-disc pl-4 leading-relaxed">
                    {project.approach.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                    Result
                  </h4>
                  <p className="text-sm text-ink/90 leading-relaxed">
                    {project.result}
                  </p>
                </div>
              </div>

              {/* Architecture Diagram */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                  Architecture
                </h4>
                {project.id === 'contrib' ? (
                  <ContribDiagram alt={project.diagramAlt} />
                ) : (
                  <OrcaDiagram alt={project.diagramAlt} />
                )}
              </div>

              {/* Stack */}
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono px-2.5 py-1 bg-bg text-muted text-xs font-medium rounded-md border border-border"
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

export default FeaturedProjects;
