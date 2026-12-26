import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE } from '../constants';
import BorderFill from './BorderFill';

const Experience: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [litCount, setLitCount] = useState(0);

  // Light up steps 01–04 sequentially within 0.8s once the section enters view (not scroll-linked)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntered(true);
      setLitCount(4);
      return;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      setLitCount(4);
      return;
    }

    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        setEntered(true);
        [1, 2, 3, 4].forEach((step, i) => {
          timers.push(window.setTimeout(() => setLitCount(step), i * 185));
        });
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <section
      id="experience"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div ref={sectionRef} className="max-w-site mx-auto space-y-8">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink text-left">
          Experience
        </h2>

        <div className="relative pl-6 sm:pl-8 space-y-6">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-px bg-border"
          />
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: entered ? 1 : 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            style={{ transformOrigin: 'top' }}
            className="absolute left-0 top-0 bottom-0 w-[2px] -ml-[0.5px] bg-accent motion-reduce:hidden"
          />

          {EXPERIENCE.map((item) => (
            <motion.div
              key={`${item.organization}-${item.period}`}
              initial={{ opacity: 0.25, y: 12 }}
              animate={entered ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.35 }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[30px] sm:-left-[38px] top-8 h-3 w-3 rounded-full bg-accent ring-4 ring-bg"
              />

              <BorderFill
                as="article"
                radius={12}
                className="p-6 md:p-8 bg-surface rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200 space-y-4"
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

                <ol className="space-y-2.5 text-sm md:text-base leading-relaxed">
                  {item.highlights.map((bullet, idx) => {
                    const isLit = idx < litCount;
                    return (
                      <li
                        key={bullet}
                        className={`flex items-start gap-3 transition-colors duration-200 ${
                          isLit ? 'text-ink' : 'text-muted/70'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`font-mono text-[10px] font-semibold mt-1 px-1.5 py-0.5 rounded border shrink-0 transition-colors duration-200 ${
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
              </BorderFill>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
