import React, { useState } from 'react';
import { Play } from 'lucide-react';
import {
  ORCA_NODES,
  ORCA_NODE_MAP,
  ORCA_EDGES,
  ORCA_DOMAIN_AGENT_COUNT,
  ORCA_RULE_STEP_COUNT,
  type OrcaNode,
} from '../data/orcaGraph';

const NODE_COORDS: Record<string, { x: number; y: number }> = {
  weather: { x: 64, y: 40 },
  ocean: { x: 64, y: 88 },
  ocean_state: { x: 64, y: 136 },
  tide: { x: 64, y: 184 },
  geospatial: { x: 64, y: 232 },
  pfz: { x: 196, y: 82 },
  productivity: { x: 196, y: 136 },
  marine_safety: { x: 196, y: 190 },
  risk: { x: 314, y: 98 },
  safety_rules: { x: 314, y: 182 },
  recommendation: { x: 432, y: 136 },
};

const OrcaGraphStatic: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('safety_rules');
  const [activeTier, setActiveTier] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const selected: OrcaNode = ORCA_NODE_MAP[selectedId] ?? ORCA_NODES[0];

  const handleRunQuery = () => {
    if (isRunning) return;
    setIsRunning(true);
    let tier = 1;
    setActiveTier(tier);

    const timer = window.setInterval(() => {
      tier += 1;
      if (tier > 5) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          setActiveTier(null);
          setIsRunning(false);
        }, 450);
      } else {
        setActiveTier(tier);
      }
    }, 520);
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted font-medium">
            ORCA execution graph
          </h2>
          <p className="font-mono text-[11px] text-muted">
            {ORCA_DOMAIN_AGENT_COUNT} agents · {ORCA_RULE_STEP_COUNT} rule steps
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunQuery}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity shrink-0"
        >
          <Play size={12} aria-hidden="true" />
          {isRunning ? 'Running…' : 'Run query'}
        </button>
      </div>

      <svg
        viewBox="0 0 500 272"
        role="img"
        aria-label="ORCA dependency graph showing 9 domain agents and 2 rule-engine steps across 5 execution tiers"
        className="w-full h-auto rounded-lg border border-border bg-bg"
        style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
      >
        {/* Edges */}
        {ORCA_EDGES.map((edge) => {
          const from = NODE_COORDS[edge.from];
          const to = NODE_COORDS[edge.to];
          const isConnected =
            selectedId === edge.from || selectedId === edge.to;
          const isPulse =
            activeTier !== null && ORCA_NODE_MAP[edge.to]?.tier === activeTier;
          return (
            <line
              key={`${edge.from}-${edge.to}`}
              x1={from.x + 42}
              y1={from.y}
              x2={to.x - 42}
              y2={to.y}
              strokeWidth={isPulse || isConnected ? 1.8 : 0.9}
              style={{
                stroke:
                  isPulse || isConnected ? 'var(--accent)' : 'var(--border)',
                opacity: isPulse || isConnected ? 1 : 0.7,
              }}
            />
          );
        })}

        {/* Nodes */}
        {ORCA_NODES.map((node) => {
          const pos = NODE_COORDS[node.id];
          const isSelected = node.id === selectedId;
          const isFiring = activeTier === node.tier;
          const isRule = node.kind === 'rule';
          return (
            <g
              key={node.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              role="button"
              tabIndex={0}
              aria-label={`${node.label} (${isRule ? 'rule engine' : 'domain agent'}), tier ${node.tier}`}
              onClick={() => setSelectedId(node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedId(node.id);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={-44}
                y={-15}
                width={88}
                height={30}
                rx={isRule ? 3 : 7}
                strokeDasharray={isRule ? '4 2' : undefined}
                strokeWidth={isSelected || isFiring ? 1.8 : 1.1}
                style={{
                  fill:
                    isFiring || isSelected
                      ? 'var(--accent-soft)'
                      : 'var(--surface)',
                  stroke:
                    isFiring || isSelected ? 'var(--accent)' : 'var(--border)',
                }}
              />
              <text
                x={0}
                y={3.5}
                textAnchor="middle"
                fontSize="8.2"
                fontWeight={isSelected || isFiring ? 700 : 500}
                style={{
                  fill:
                    isFiring || isSelected ? 'var(--accent)' : 'var(--text)',
                }}
              >
                {node.label}
              </text>
            </g>
          );
        })}

        {/* Tier captions */}
        {[
          { x: 64, label: 'T1' },
          { x: 196, label: 'T2' },
          { x: 314, label: 'T3 / T4' },
          { x: 432, label: 'T5' },
        ].map((t) => (
          <text
            key={t.label}
            x={t.x}
            y={262}
            textAnchor="middle"
            fontSize="8.5"
            style={{ fill: 'var(--muted)' }}
          >
            {t.label}
          </text>
        ))}
      </svg>

      {/* Selected node details */}
      <div className="p-3 rounded-lg bg-bg border border-border text-xs space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono font-semibold text-ink">
            {selected.label}
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-surface text-muted">
            {selected.kind === 'rule' ? 'Rule engine' : 'Domain agent'} · Tier{' '}
            {selected.tier}
          </span>
        </div>
        <p className="text-muted leading-relaxed">{selected.description}</p>
        <p className="font-mono text-[11px] text-muted">
          Depends on:{' '}
          <span className="text-ink">
            {selected.dependsOn.length ? selected.dependsOn.join(', ') : 'none'}
          </span>
        </p>
        {selected.note && (
          <p className="font-mono text-[10px] text-accent">{selected.note}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted">
        <span>Solid: agent · Dashed: rule engine</span>
        <span>Illustration, not benchmark data</span>
      </div>
    </div>
  );
};

export default OrcaGraphStatic;
