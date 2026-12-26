import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ORCA_NODES } from '../data/orcaGraph';

type Mode = 'parallel' | 'serial';

const TOTAL_SERIAL_SLOTS = ORCA_NODES.length; // 11 sequential steps
const TOTAL_PARALLEL_SLOTS = 5; // 5 dependency tiers

const OrcaScheduleCompare: React.FC = () => {
  const [mode, setMode] = useState<Mode>('parallel');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Serial vs parallel scheduling
          </h4>
          <p className="font-mono text-[11px] text-muted">
            Illustration, not benchmark data · unitless tier slots (no ms values)
          </p>
        </div>

        <div
          role="group"
          aria-label="Scheduling mode"
          className="inline-flex rounded-lg border border-border bg-bg p-0.5"
        >
          {(['serial', 'parallel'] as Mode[]).map((option) => {
            const active = mode === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                aria-pressed={active}
                className={`min-h-[44px] md:min-h-0 px-3.5 md:px-3 py-1 rounded-md font-mono text-xs font-medium capitalize transition-colors ${
                  active
                    ? 'bg-accent text-accent-fg'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-xl border border-border bg-bg space-y-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted pb-1 border-b border-border">
          <span>
            {mode === 'parallel'
              ? 'Parallel tiers (5 sequential tier barriers)'
              : 'Serial execution (11 sequential slots)'}
          </span>
          <span>
            {mode === 'parallel' ? '5 slots' : '11 slots'}
          </span>
        </div>

        <div className="space-y-1.5 pt-1">
          {ORCA_NODES.map((node, index) => {
            const totalSlots =
              mode === 'parallel' ? TOTAL_PARALLEL_SLOTS : TOTAL_SERIAL_SLOTS;
            const startSlot = mode === 'parallel' ? node.tier - 1 : index;
            const leftPct = (startSlot / totalSlots) * 100;
            const widthPct = (1 / totalSlots) * 100;
            const isRule = node.kind === 'rule';

            return (
              <div
                key={node.id}
                className="grid grid-cols-[96px_1fr] sm:grid-cols-[124px_1fr] items-center gap-2 sm:gap-3"
              >
                <span className="font-mono text-[11px] text-ink truncate">
                  {node.label}
                  {isRule ? '*' : ''}
                </span>
                <div className="relative h-5 rounded bg-surface border border-border overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{
                      left: `${leftPct}%`,
                      width: `${Math.max(widthPct, 8)}%`,
                    }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className={`absolute top-0.5 bottom-0.5 rounded-sm ${
                      isRule
                        ? 'bg-accent-soft border border-dashed border-accent'
                        : 'bg-accent'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="font-mono text-[11px] text-muted pt-2">
          * Rule-engine steps (agents/rules/). Actual benchmark measured 52.54% lower median and 53.69% lower p95 latency on synthetic agents (30 requests/config).
        </p>
      </div>
    </div>
  );
};

export default OrcaScheduleCompare;
