import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { FEATURED_PROJECTS } from '../constants';
import { CONTRIB_ARCH, ORCA_ARCH } from '../data/architectureGraphs';
import InteractiveArchitecture from './InteractiveArchitecture';
import ContribSearchDemo from './ContribSearchDemo';
import OrcaScheduleCompare from './OrcaScheduleCompare';
import CountUpMetric from './CountUpMetric';
import BorderFill from './BorderFill';

interface FeaturedProjectsProps {
  isDarkMode: boolean;
}

const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ isDarkMode }) => {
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
            <motion.div
              key={project.id}
              initial={{ opacity: 0.2, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.35 }}
            >
              <BorderFill
                as="article"
                id={`project-${project.id}`}
                radius={12}
                className="p-6 md:p-8 bg-surface rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200 space-y-7 scroll-mt-24"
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
                  <BorderFill
                    radius={8}
                    className="rounded-lg bg-bg border border-border inline-flex shrink-0 self-start"
                  >
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2 px-4 py-2 text-ink text-sm font-medium hover:text-accent transition-colors rounded-lg"
                    >
                      View repo <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </BorderFill>
                </div>

                {/* Metrics with explicit qualifiers + count-up */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.metrics.map((metric) => (
                    <BorderFill
                      key={`${project.id}-${metric.label}`}
                      radius={12}
                      className="p-4 rounded-xl bg-bg border border-border"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <CountUpMetric
                          value={metric.value}
                          className="font-mono text-2xl md:text-3xl font-semibold text-accent"
                        />
                        <span className="text-sm font-semibold text-ink">
                          {metric.label}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-muted mt-1.5">
                        {metric.qualifier}
                      </p>
                    </BorderFill>
                  ))}
                </div>

                {/* Problem / Approach */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.45fr] gap-6">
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
                </div>

                {/* Interactive Architecture Diagram */}
                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                    Architecture
                  </h4>
                  <InteractiveArchitecture
                    graph={project.id === 'contrib' ? CONTRIB_ARCH : ORCA_ARCH}
                  />
                </div>

                {/* Project-specific interactive demos */}
                {project.id === 'contrib' ? (
                  <ContribSearchDemo isDarkMode={isDarkMode} />
                ) : (
                  <OrcaScheduleCompare />
                )}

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
              </BorderFill>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjects;
