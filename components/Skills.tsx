import React from 'react';
import { motion } from 'framer-motion';
import { SKILL_CATEGORIES } from '../constants';

const Skills: React.FC = () => {
  return (
    <section
      id="skills"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-left">
          Skills
        </h2>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.title}
              className="p-5 bg-surface rounded-xl border border-border space-y-1.5"
            >
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                {category.title}
              </h3>
              <p className="text-sm md:text-base text-ink leading-relaxed">
                {category.skills.join(', ')}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
