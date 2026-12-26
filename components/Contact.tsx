import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Copy, Check, Linkedin, Github } from 'lucide-react';
import { PERSONAL_INFO } from '../constants';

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
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35 }}
        className="max-w-site mx-auto"
      >
        <div className="p-6 md:p-10 bg-surface border border-border hover:border-accent transition-colors duration-200 rounded-xl space-y-6">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-accent-fg rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Mail size={16} aria-hidden="true" />
              {PERSONAL_INFO.email}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-bg text-ink border border-border rounded-lg text-sm font-medium hover:border-accent hover:text-accent transition-colors"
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

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-bg text-ink border border-border rounded-lg text-sm font-medium hover:border-accent hover:text-accent transition-colors"
            >
              <Linkedin size={16} aria-hidden="true" />
              LinkedIn
            </a>

            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-bg text-ink border border-border rounded-lg text-sm font-medium hover:border-accent hover:text-accent transition-colors"
            >
              <Github size={16} aria-hidden="true" />
              GitHub
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Contact;
