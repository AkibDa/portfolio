import React, { useState } from 'react';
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
      className="py-24 px-6 lg:px-24 bg-indigo-600 dark:bg-indigo-700 scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
          Get in touch
        </h2>
        <p className="text-indigo-100 text-lg max-w-2xl">
          Open to AI Engineer internships and engineering conversations about retrieval, evaluation, and multi-agent systems.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={`mailto:${PERSONAL_INFO.email}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-indigo-700 rounded-full font-semibold hover:bg-indigo-50 transition-colors"
          >
            <Mail size={18} aria-hidden="true" />
            {PERSONAL_INFO.email}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copied ? 'Email address copied' : 'Copy email address'}
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-indigo-950 text-white rounded-full font-semibold hover:bg-black transition-colors"
          >
            {copied ? (
              <>
                <Check size={18} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy size={18} aria-hidden="true" />
                Copy email
              </>
            )}
          </button>

          <a
            href={PERSONAL_INFO.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-indigo-950 text-white rounded-full font-semibold hover:bg-black transition-colors"
          >
            <Linkedin size={18} aria-hidden="true" />
            LinkedIn
          </a>

          <a
            href={PERSONAL_INFO.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-indigo-950 text-white rounded-full font-semibold hover:bg-black transition-colors"
          >
            <Github size={18} aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
