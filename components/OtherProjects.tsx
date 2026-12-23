import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OTHER_PROJECTS } from '../constants';

const OtherProjects: React.FC = () => {
  return (
    <section
      id="other-projects"
      className="py-20 px-6 lg:px-24 bg-white dark:bg-gray-950 transition-colors duration-300 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Other Projects
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
            Earlier work across multi-agent workflows, AI-assisted backends, and computer vision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {OTHER_PROJECTS.map((project) => (
            <article
              key={project.title}
              className="flex flex-col p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {project.title}
                </h3>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${project.title} repository on GitHub`}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {project.description}
              </p>

              <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 list-disc pl-4 flex-grow">
                {project.achievements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-md border border-gray-200 dark:border-gray-700"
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

export default OtherProjects;
