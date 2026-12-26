import React, { Suspense, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SKILL_CATEGORIES } from '../constants';
import { SKILL_LINKS } from '../data/skillsLinks';
import { useWebGLSlot } from './WebGLManager';

const LazySkillsCluster3D = React.lazy(() => import('./SkillsCluster3D'));

interface SkillsProps {
  isDarkMode: boolean;
}

const Skills: React.FC<SkillsProps> = ({ isDarkMode }) => {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const { isActive, canUse3D, markFailed } = useWebGLSlot('skills-cluster', slotRef);

  const flatSkills = useMemo(
    () =>
      SKILL_CATEGORIES.flatMap((cat) =>
        cat.skills.map((name) => ({
          name,
          hasMatch: (SKILL_LINKS[name]?.length ?? 0) > 0,
        }))
      ),
    []
  );

  const matches = selectedSkill ? SKILL_LINKS[selectedSkill] ?? [] : [];

  const handleToggle = (skill: string) => {
    if (!(SKILL_LINKS[skill]?.length)) return;
    setSelectedSkill((prev) => (prev === skill ? null : skill));
  };

  return (
    <section
      id="skills"
      className="py-14 md:py-20 px-6 border-b border-border scroll-mt-20"
    >
      <div className="max-w-site mx-auto space-y-8">
        <div className="space-y-2 text-left">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">
            Skills
          </h2>
          <p className="text-sm text-muted">
            Click a highlighted skill to see where it is used. Unlinked skills have no listed project match.
          </p>
        </div>

        {/* Rotatable 3D cluster (only renders when visible active WebGL slot on desktop) */}
        <div
          ref={slotRef}
          className={canUse3D ? 'hidden md:block min-h-[290px]' : 'hidden'}
        >
          {isActive ? (
            <Suspense
              fallback={
                <div className="h-[290px] rounded-xl border border-border bg-surface flex items-center justify-center font-mono text-xs text-muted">
                  Loading 3D skill cluster…
                </div>
              }
            >
              <LazySkillsCluster3D
                skills={flatSkills}
                selectedSkill={selectedSkill}
                onSelect={handleToggle}
                isDarkMode={isDarkMode}
                onWebGLFail={markFailed}
              />
            </Suspense>
          ) : (
            <div className="h-[290px] rounded-xl border border-border bg-surface flex items-center justify-center font-mono text-xs text-muted">
              3D skill cluster pauses while another canvas is active
            </div>
          )}
        </div>

        {/* Selected skill match banner */}
        {selectedSkill && matches.length > 0 && (
          <div
            aria-live="polite"
            className="p-4 rounded-xl bg-accent-soft border border-accent flex flex-wrap items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-accent">
                {selectedSkill} — used in:
              </p>
              <div className="flex flex-wrap gap-2">
                {matches.map((ref) => (
                  <a
                    key={`${selectedSkill}-${ref.id}`}
                    href={ref.href}
                    className="font-mono text-xs px-2.5 py-1 rounded-md bg-surface border border-border text-ink hover:border-accent hover:text-accent transition-colors"
                  >
                    {ref.label}
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSkill(null)}
              className="font-mono text-xs text-muted hover:text-ink underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Plain grouped list — always visible */}
        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.title}
              className="p-5 bg-surface rounded-xl border border-border hover:border-accent transition-colors duration-200 space-y-2.5"
            >
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => {
                  const hasMatch = (SKILL_LINKS[skill]?.length ?? 0) > 0;
                  const isSelected = selectedSkill === skill;
                  if (!hasMatch) {
                    return (
                      <span
                        key={skill}
                        className="text-sm px-2.5 py-1 rounded-md bg-bg text-muted border border-border cursor-default"
                      >
                        {skill}
                      </span>
                    );
                  }
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleToggle(skill)}
                      aria-pressed={isSelected}
                      className={`text-sm px-2.5 py-1 rounded-md border font-medium transition-colors ${
                        isSelected
                          ? 'bg-accent text-accent-fg border-accent'
                          : 'bg-surface text-ink border-accent/45 hover:border-accent hover:bg-accent-soft'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
