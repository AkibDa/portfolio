import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Copy, Check, Linkedin, Github } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';
import BorderFill from './BorderFill';

const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0.25, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.35 }}
        className="max-w-site mx-auto"
      >
        <BorderFill
          radius={12}
          className="p-6 md:p-10 bg-surface border border-border rounded-xl space-y-6"
        >
          <div className="space-y-2 text-left">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">
              Get in touch
            </h2>
            <p className="text-muted max-w-2xl">
              Open to AI Engineer internships and engineering conversations about retrieval, evaluation, and multi-agent systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PERSONAL_INFO.email}`}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 sm:px-5 py-2.5 bg-accent text-accent-fg rounded-lg text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity break-all sm:break-normal"
            >
              <Mail size={16} aria-hidden="true" className="shrink-0" />
              {PERSONAL_INFO.email}
            </a>

            <BorderFill radius={8} className="rounded-lg bg-bg border border-border inline-flex">
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copied ? 'Email address copied' : 'Copy email address'}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-ink rounded-lg text-sm font-medium hover:text-accent transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    Copy email
                  </>
                )}
              </button>
            </BorderFill>

            <BorderFill radius={8} className="rounded-lg bg-bg border border-border inline-flex">
              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-ink rounded-lg text-sm font-medium hover:text-accent transition-colors"
              >
                <Linkedin size={16} aria-hidden="true" />
                LinkedIn
              </a>
            </BorderFill>

            <BorderFill radius={8} className="rounded-lg bg-bg border border-border inline-flex">
              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-ink rounded-lg text-sm font-medium hover:text-accent transition-colors"
              >
                <Github size={16} aria-hidden="true" />
                GitHub
              </a>
            </BorderFill>
          </div>
        </BorderFill>
      </motion.div>
    </section>
  );
};

export default Contact;
