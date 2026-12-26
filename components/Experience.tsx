import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EXPERIENCE } from '../constants';

const Experience: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 55%'],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [litCount, setLitCount] = useState<number>(4);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLitCount(4);
      return;
    }
    return scrollYProgress.on('change', (v) => {
      const next = Math.max(1, Math.min(4, Math.ceil(v * 4.4)));
      setLitCount(next);
    });
  }, [scrollYProgress]);

  return (
    <section
      id="experience"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div ref={sectionRef} className="max-w-site mx-auto space-y-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-left">
          Experience
        </h2>

        {/* Vertical timeline rail that fills as you scroll */}
        <div className="relative pl-6 sm:pl-8 space-y-6">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-px bg-border"
          />
          <motion.div
            aria-hidden="true"
            style={{ scaleY, transformOrigin: 'top' }}
            className="absolute left-0 top-0 bottom-0 w-[2px] -ml-[0.5px] bg-accent motion-reduce:hidden"
          />

          {EXPERIENCE.map((item) => (
            <motion.article
              key={`${item.organization}-${item.period}`}
              initial={{ opacity: 0.25, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35 }}
              className="relative p-6 md:p-8 bg-surface rounded-xl border border-border hover:border-accent hover:-translate-y-0.5 transition-all duration-200 space-y-4"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[30px] sm:-left-[38px] top-8 h-3 w-3 rounded-full bg-accent ring-4 ring-bg"
              />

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

              <ol className="space-y-2.5 text-sm md:text-base leading-relaxed">
                {item.highlights.map((bullet, idx) => {
                  const isLit = idx < litCount;
                  return (
                    <li
                      key={bullet}
                      className={`flex items-start gap-3 transition-colors duration-300 ${
                        isLit ? 'text-ink' : 'text-muted/75'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`font-mono text-[10px] font-semibold mt-1 px-1.5 py-0.5 rounded border shrink-0 transition-colors duration-300 ${
                          isLit
                            ? 'bg-accent-soft border-accent text-accent'
                            : 'bg-bg border-border text-muted'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span>{bullet}</span>
                    </li>
                  );
                })}
              </ol>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
