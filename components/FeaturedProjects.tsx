import React from 'react';
import { ExternalLink } from 'lucide-react';
import { FEATURED_PROJECTS } from '../constants';
import { ContribDiagram, OrcaDiagram } from './ArchitectureDiagrams';

const FeaturedProjects: React.FC = () => {
  return (
    <section
      id="projects"
      className="py-20 px-6 lg:px-24 bg-white dark:bg-gray-950 transition-colors duration-300 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Featured Projects
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
            Two measured systems across code retrieval and multi-agent orchestration.
          </p>
        </div>

        <div className="space-y-10">
          {FEATURED_PROJECTS.map((project) => (
            <article
              key={project.id}
              className="p-6 md:p-8 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-8"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="text-base text-gray-600 dark:text-gray-400">
                    {project.subtitle}
                  </p>
                </div>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 text-sm font-semibold hover:border-indigo-500 transition-colors shrink-0 self-start"
                >
                  View repo <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>

              {/* Metrics with explicit qualifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.metrics.map((metric) => (
                  <div
                    key={`${project.id}-${metric.label}`}
                    className="p-4 rounded-xl bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-indigo-700 dark:text-indigo-400">
                        {metric.value}
                      </span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {metric.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {metric.qualifier}
                    </p>
                  </div>
                ))}
              </div>

              {/* Problem / Approach / Result */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Problem
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {project.problem}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Approach
                  </h4>
                  <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 list-disc pl-4 leading-relaxed">
                    {project.approach.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Result
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {project.result}
                  </p>
                </div>
              </div>

              {/* Architecture Diagram */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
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
                    className="px-3 py-1 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs font-semibold rounded-md border border-gray-200 dark:border-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjects;
