import React from 'react';
import { Briefcase } from 'lucide-react';
import { EXPERIENCE } from '../constants';

const Experience: React.FC = () => {
  return (
    <section
      id="experience"
      className="py-20 px-6 lg:px-24 bg-gray-50/50 dark:bg-gray-950/50 transition-colors duration-300 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Experience
          </h2>
        </div>

        <div className="space-y-6">
          {EXPERIENCE.map((item) => (
            <article
              key={`${item.organization}-${item.period}`}
              className="p-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Briefcase size={18} aria-hidden="true" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {item.role}
                    </h3>
                  </div>
                  <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                    {item.organization}
                  </p>
                </div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 shrink-0">
                  {item.period}
                </p>
              </div>

              <ul className="space-y-2.5 text-gray-700 dark:text-gray-300 list-disc pl-5">
                {item.highlights.map((bullet) => (
                  <li key={bullet} className="leading-relaxed">
                    {bullet}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
