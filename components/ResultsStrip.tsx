import React from 'react';
import { FEATURED_PROJECTS } from '../constants';
import CountUpMetric from './CountUpMetric';

const ResultsStrip: React.FC = () => {
  return (
    <section
      aria-label="Measured project results"
      className="py-8 px-6 bg-surface border-b border-border"
    >
      <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 lg:divide-x divide-border">
        {FEATURED_PROJECTS.map((project, idx) => (
          <div
            key={project.id}
            className={`space-y-2.5 ${idx > 0 ? 'lg:pl-8' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <a
                href={`#project-${project.id}`}
                className="text-sm font-semibold text-ink hover:text-accent transition-colors"
              >
                {project.title}
              </a>
              <span className="font-mono text-[11px] text-muted">
                {project.id === 'contrib'
                  ? '18 queries · development set'
                  : 'vs serial · 30 req/config · synthetic agents'}
              </span>
            </div>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:gap-4">
              {project.metrics.map((metric) => (
                <div
                  key={`${project.id}-${metric.label}`}
                  className="flex items-baseline gap-2"
                >
                  <CountUpMetric
                    value={metric.value}
                    className="font-mono text-xl sm:text-2xl font-semibold text-accent leading-none"
                  />
                  <span className="text-xs text-muted font-medium leading-tight">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ResultsStrip;
