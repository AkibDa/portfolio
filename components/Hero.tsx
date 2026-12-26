import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Linkedin, Github } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';
import OrcaGraphPanel from './OrcaGraphPanel';

interface HeroProps {
  isDarkMode: boolean;
}

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const fadeItem = {
  hidden: { opacity: 0.15, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

const Hero: React.FC<HeroProps> = ({ isDarkMode }) => {
  return (
    <section
      id="home"
      className="hero-bg py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr] gap-10 items-center">
        {/* Left: Staggered intro */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="space-y-5"
        >
          <motion.p
            variants={fadeItem}
            className="text-sm font-mono text-accent tracking-tight"
          >
            {PERSONAL_INFO.status}
          </motion.p>

          <motion.div variants={fadeItem} className="space-y-2">
            <h1 className="text-4xl sm:text-5xl lg:text-[2.95rem] xl:text-[3.15rem] font-bold tracking-tight text-ink leading-[1.1] lg:whitespace-nowrap">
              {PERSONAL_INFO.name}
            </h1>
            <p className="text-xl md:text-2xl font-medium text-muted">
              {PERSONAL_INFO.role}
            </p>
          </motion.div>

          <motion.p
            variants={fadeItem}
            className="text-base md:text-lg text-ink/90 leading-relaxed max-w-lg"
          >
            {PERSONAL_INFO.tagline}
          </motion.p>

          <motion.div
            variants={fadeItem}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <a
              href="#projects"
              className="px-5 py-2.5 bg-accent text-accent-fg rounded-lg text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              View projects <ArrowRight size={16} aria-hidden="true" />
            </a>

            <a
              href={PERSONAL_INFO.resume}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-surface text-ink rounded-lg text-sm font-semibold inline-flex items-center gap-2 border border-border hover:border-accent transition-colors"
            >
              <FileText size={16} aria-hidden="true" />
              Resume
            </a>

            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="p-2.5 bg-surface text-ink rounded-lg border border-border hover:border-accent hover:text-accent transition-colors"
            >
              <Github size={18} aria-hidden="true" />
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="p-2.5 bg-surface text-ink rounded-lg border border-border hover:border-accent hover:text-accent transition-colors"
            >
              <Linkedin size={18} aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        {/* Right: Interactive 3D ORCA agent graph (static SVG fallback on mobile / reduced motion / no WebGL) */}
        <motion.div
          initial={{ opacity: 0.2, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className="w-full"
        >
          <OrcaGraphPanel isDarkMode={isDarkMode} />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
