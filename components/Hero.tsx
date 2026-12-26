import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Linkedin, Github } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';
import OrcaGraphPanel from './OrcaGraphPanel';
import BorderFill from './BorderFill';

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
          data-robot-avoid="true"
          className="space-y-5"
        >
          <motion.p
            variants={fadeItem}
            className="text-sm font-mono text-accent tracking-tight text-balance"
          >
            Open to AI Engineer internships · B.Tech CSE,{' '}
            <span className="whitespace-nowrap">expected July 2028</span>
          </motion.p>

          <motion.div variants={fadeItem} className="space-y-2">
            <h1 className="text-[2rem] sm:text-5xl lg:text-[2.95rem] xl:text-[3.15rem] font-bold tracking-tight text-ink leading-[1.1] lg:whitespace-nowrap">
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

          {/* All 4 hero buttons fit cleanly on one row at 360px+, wrap as 2+2 at 320px */}
          <motion.div
            variants={fadeItem}
            className="flex flex-wrap min-[360px]:flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-3 pt-2"
          >
            <a
              href="#projects"
              className="min-h-[44px] md:min-h-0 px-2.5 min-[390px]:px-3.5 sm:px-5 py-2.5 bg-accent text-accent-fg rounded-lg text-[13px] sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              View projects <ArrowRight size={15} aria-hidden="true" />
            </a>

            <BorderFill radius={8} className="rounded-lg border border-border bg-surface inline-flex shrink-0">
              <a
                href={PERSONAL_INFO.resume}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] md:min-h-0 px-2.5 min-[390px]:px-3.5 sm:px-5 py-2.5 text-ink text-[13px] sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-lg"
              >
                <FileText size={15} aria-hidden="true" />
                Resume
              </a>
            </BorderFill>

            <BorderFill radius={8} className="rounded-lg border border-border bg-surface inline-flex shrink-0">
              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-2.5 text-ink hover:text-accent transition-colors rounded-lg inline-flex items-center justify-center"
              >
                <Github size={17} aria-hidden="true" />
              </a>
            </BorderFill>

            <BorderFill radius={8} className="rounded-lg border border-border bg-surface inline-flex shrink-0">
              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 p-2.5 text-ink hover:text-accent transition-colors rounded-lg inline-flex items-center justify-center"
              >
                <Linkedin size={17} aria-hidden="true" />
              </a>
            </BorderFill>
          </motion.div>
        </motion.div>

        {/* Right: Interactive 3D ORCA agent graph (now active on mobile too!) */}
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
