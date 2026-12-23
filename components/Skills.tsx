import React from 'react';
import { SKILL_CATEGORIES } from '../constants';

const Skills: React.FC = () => {
  return (
    <section
      id="skills"
      className="py-20 px-6 lg:px-24 bg-gray-50/50 dark:bg-gray-950/50 transition-colors duration-300 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.title}
              className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-2"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {category.title}
              </h3>
              <p className="text-base text-gray-800 dark:text-gray-200 leading-relaxed">
                {category.skills.join(', ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
