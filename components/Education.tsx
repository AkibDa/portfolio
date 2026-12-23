import React from 'react';
import { GraduationCap, Award } from 'lucide-react';
import { EDUCATION, CERTIFICATIONS } from '../constants';

const Education: React.FC = () => {
  return (
    <section
      id="education"
      className="py-20 px-6 lg:px-24 bg-white dark:bg-gray-950 transition-colors duration-300 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Education &amp; Certifications
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-3">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <GraduationCap size={18} aria-hidden="true" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Education</h3>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white leading-snug">
              {EDUCATION.degree}
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              {EDUCATION.institution}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {EDUCATION.location} · Expected {EDUCATION.expected}
            </p>
          </div>

          <div className="lg:col-span-3 p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Award size={18} aria-hidden="true" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Certifications</h3>
            </div>
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={`${cert.issuer}-${cert.title}`}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                >
                  <p className="text-gray-800 dark:text-gray-200">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {cert.issuer}:
                    </span>{' '}
                    {cert.title}
                    {cert.platform ? `, ${cert.platform}` : ''}
                  </p>
                  <span className="text-sm text-gray-600 dark:text-gray-400 shrink-0">
                    {cert.date}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
