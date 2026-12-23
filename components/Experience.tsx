import React from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE } from '../constants';

const Experience: React.FC = () => {
  return (
    <section
      id="experience"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-left">
          Experience
        </h2>

        <div className="space-y-6">
          {EXPERIENCE.map((item) => (
            <motion.article
              key={`${item.organization}-${item.period}`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35 }}
              className="p-6 md:p-8 bg-surface rounded-xl border border-border space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <div className="space-y-0.5">
                  <h3 className="text-lg md:text-xl font-bold text-ink">
                    {item.role}
                  </h3>
                  <p className="text-sm md:text-base font-medium text-muted">
                    {item.organization}
                  </p>
                </div>
                <p className="font-mono text-xs text-muted shrink-0">
                  {item.period}
                </p>
              </div>

              <ul className="space-y-2 text-sm md:text-base text-ink/90 list-disc pl-5 leading-relaxed">
                {item.highlights.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
