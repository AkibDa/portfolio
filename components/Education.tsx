import React from 'react';
import { motion } from 'framer-motion';
import { EDUCATION, CERTIFICATIONS } from '../constants';
import BorderFill from './BorderFill';

const Education: React.FC = () => {
  return (
    <section
      id="education"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-left">
          Education &amp; certifications
        </h2>

        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 lg:grid-cols-5 gap-6"
        >
          <BorderFill
            radius={12}
            className="lg:col-span-2 p-6 bg-surface rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200 space-y-2.5"
          >
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Education
            </h3>
            <p className="text-base md:text-lg font-bold text-ink leading-snug">
              {EDUCATION.degree}
            </p>
            <p className="text-sm text-ink/90">{EDUCATION.institution}</p>
            <p className="font-mono text-xs text-muted pt-1">
              {EDUCATION.location} · Expected {EDUCATION.expected}
            </p>
          </BorderFill>

          <BorderFill
            radius={12}
            className="lg:col-span-3 p-6 bg-surface rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200 space-y-3"
          >
            <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Certifications
            </h3>
            <ul className="divide-y divide-border">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={`${cert.issuer}-${cert.title}`}
                  className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                >
                  <p className="text-sm text-ink/90">
                    <span className="font-semibold text-ink">{cert.issuer}:</span>{' '}
                    {cert.title}
                    {cert.platform ? `, ${cert.platform}` : ''}
                  </p>
                  <span className="font-mono text-xs text-muted shrink-0">
                    {cert.date}
                  </span>
                </li>
              ))}
            </ul>
          </BorderFill>
        </motion.div>
      </div>
    </section>
  );
};

export default Education;
