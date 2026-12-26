import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ArrowDown,
} from 'lucide-react';
import type { ArchGraphData, ArchNode, ArchNodeKind } from '../data/architectureGraphs';

interface InteractiveArchitectureProps {
  graph: ArchGraphData;
}

const KIND_LABELS: Record<ArchNodeKind, string> = {
  input: 'Input / Router',
  service: 'Service',
  store: 'Index / Store',
  agent: 'Domain agent',
  rule: 'Rule engine',
  eval: 'Evaluation',
  output: 'Output',
};

function computeConnectedPath(
  nodeId: string,
  edges: { from: string; to: string }[]
): { nodes: Set<string>; edges: Set<string> } {
  const nodes = new Set<string>([nodeId]);
  const activeEdges = new Set<string>();

  // Upstream BFS
  const upQueue = [nodeId];
  while (upQueue.length) {
    const curr = upQueue.shift()!;
    for (const e of edges) {
      if (e.to === curr) {
        activeEdges.add(`${e.from}->${e.to}`);
        if (!nodes.has(e.from)) {
          nodes.add(e.from);
          upQueue.push(e.from);
        }
      }
    }
  }

  // Downstream BFS
  const downQueue = [nodeId];
  while (downQueue.length) {
    const curr = downQueue.shift()!;
    for (const e of edges) {
      if (e.from === curr) {
        activeEdges.add(`${e.from}->${e.to}`);
        if (!nodes.has(e.to)) {
          nodes.add(e.to);
          downQueue.push(e.to);
        }
      }
    }
  }

  return { nodes, edges: activeEdges };
}

function getEdgePath(from: ArchNode, to: ArchNode): string {
  // Same vertical column (e.g. vertical flow)
  if (from.x === to.x) {
    const sx = from.x + from.w / 2;
    const sy = from.y + from.h;
    const ex = to.x + to.w / 2;
    const ey = to.y;
    return `M ${sx} ${sy} L ${ex} ${ey}`;
  }

  // Backward or downward cross-layer edge (e.g. Contrib fts5/vector -> retrieve)
  if (to.x < from.x + from.w && to.y > from.y + from.h) {
    const sx = from.x + from.w / 2;
    const sy = from.y + from.h;
    const ex = to.x + to.w / 2;
    const ey = to.y;
    const midY = (sy + ey) / 2;
    return `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
  }

  const sx = from.x + from.w;
  const sy = from.y + from.h / 2;
  const ex = to.x;
  const ey = to.y + to.h / 2;
  const dx = Math.max(24, (ex - sx) * 0.45);
  return `M ${sx} ${sy} C ${sx + dx} ${sy}, ${ex - dx} ${ey}, ${ex} ${ey}`;
}

const InteractiveArchitecture: React.FC<InteractiveArchitectureProps> = ({
  graph,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const nodeMap = useMemo(
    () => Object.fromEntries(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes]
  );

  const columns = useMemo(() => {
    const maxCol = Math.max(...graph.nodes.map((n) => n.col));
    return Array.from({ length: maxCol + 1 }, (_, i) => ({
      index: i,
      label: graph.colLabels[i]?.label ?? `STEP ${i + 1}`,
      nodes: graph.nodes.filter((n) => n.col === i),
    })).filter((c) => c.nodes.length > 0);
  }, [graph.nodes, graph.colLabels]);

  // Auto-advance walkthrough when playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev === null) return 0;
        if (prev >= graph.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, graph.steps.length]);

  const highlighted = useMemo(() => {
    if (selectedId) {
      return computeConnectedPath(selectedId, graph.edges);
    }
    if (stepIdx !== null && graph.steps[stepIdx]) {
      return {
        nodes: new Set(graph.steps[stepIdx].activeNodes),
        edges: new Set(graph.steps[stepIdx].activeEdges),
      };
    }
    return null;
  }, [selectedId, stepIdx, graph.edges, graph.steps]);

  const activeNode = selectedId
    ? nodeMap[selectedId]
    : stepIdx !== null && graph.steps[stepIdx]?.activeNodes.length
      ? nodeMap[
          graph.steps[stepIdx].activeNodes[
            graph.steps[stepIdx].activeNodes.length - 1
          ]
        ]
      : null;

  const handleSelectNode = (id: string) => {
    setIsPlaying(false);
    setStepIdx(null);
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handlePlayToggle = () => {
    setSelectedId(null);
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setStepIdx((prev) =>
      prev === null || prev >= graph.steps.length - 1 ? 0 : prev
    );
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setSelectedId(null);
    setIsPlaying(false);
    setStepIdx((prev) => (prev === null ? 0 : Math.max(0, prev - 1)));
  };

  const handleNext = () => {
    setSelectedId(null);
    setIsPlaying(false);
    setStepIdx((prev) =>
      prev === null ? 0 : Math.min(graph.steps.length - 1, prev + 1)
    );
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(null);
    setSelectedId(null);
  };

  const currentStep = stepIdx !== null ? graph.steps[stepIdx] : null;
  const arrowId = `${graph.id}-arch-arrow`;

  return (
    <div className="space-y-3">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayToggle}
            className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            {isPlaying ? (
              <>
                <Pause size={12} aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play size={12} aria-hidden="true" /> Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous step in ${graph.title}`}
            className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-bg text-ink border border-border text-xs font-medium hover:border-accent transition-colors"
          >
            <ChevronLeft size={14} aria-hidden="true" /> Prev
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next step in ${graph.title}`}
            className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-bg text-ink border border-border text-xs font-medium hover:border-accent transition-colors"
          >
            Next <ChevronRight size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label={`Reset ${graph.title}`}
            className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-bg text-muted border border-border text-xs font-medium hover:text-ink hover:border-accent transition-colors"
          >
            <RotateCcw size={12} aria-hidden="true" /> Reset
          </button>
        </div>

        <span className="font-mono text-[11px] text-muted">
          Click any node · Illustration, not benchmark data
        </span>
      </div>

      {/* Main layout: diagram + detail side panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_270px] gap-4 items-start">
        {/* Desktop / tablet interactive SVG diagram */}
        <figure className="hidden md:block w-full rounded-xl border border-border bg-bg p-3 overflow-x-auto">
          <svg
            viewBox={graph.viewBox}
            role="img"
            aria-label={graph.ariaLabel}
            className="w-full min-w-[660px] h-auto"
            style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
          >
            <defs>
              <marker
                id={arrowId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" style={{ fill: 'var(--accent)' }} />
              </marker>
            </defs>

            {/* Column labels */}
            {graph.colLabels.map((col) => (
              <text
                key={col.label}
                x={col.x}
                y={18}
                textAnchor="middle"
                fontSize="8.8"
                fontWeight="600"
                style={{ fill: 'var(--muted)' }}
              >
                {col.label}
              </text>
            ))}

            {/* Edges + animated moving dot on active walkthrough/path arrows */}
            {graph.edges.map((edge) => {
              const from = nodeMap[edge.from];
              const to = nodeMap[edge.to];
              if (!from || !to) return null;
              const key = `${edge.from}->${edge.to}`;
              const d = getEdgePath(from, to);
              const isEdgeActive = highlighted ? highlighted.edges.has(key) : false;
              const isDimmed = highlighted ? !isEdgeActive : false;

              return (
                <g key={key}>
                  <motion.path
                    d={d}
                    fill="none"
                    initial={{ pathLength: 0.15 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    strokeWidth={isEdgeActive ? 2 : 1.15}
                    strokeDasharray={edge.dashed ? '4 3' : undefined}
                    markerEnd={`url(#${arrowId})`}
                    style={{
                      stroke: isEdgeActive ? 'var(--accent)' : 'var(--border)',
                      opacity: isDimmed ? 0.22 : isEdgeActive ? 1 : 0.85,
                      transition: 'opacity 180ms ease, stroke 180ms ease',
                    }}
                  />
                  {isEdgeActive && (
                    <circle
                      r="3.6"
                      className="motion-reduce:hidden"
                      style={{ fill: 'var(--accent)' }}
                    >
                      <animateMotion dur="1.35s" repeatCount="indefinite" path={d} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {graph.nodes.map((node) => {
              const isSelected = selectedId === node.id;
              const isHighlighted = highlighted ? highlighted.nodes.has(node.id) : false;
              const isDimmed = highlighted ? !isHighlighted : false;
              const isRule = node.kind === 'rule';

              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${node.label} (${KIND_LABELS[node.kind]}). ${node.description}`}
                  onClick={() => handleSelectNode(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectNode(node.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                  style={{
                    opacity: isDimmed ? 0.25 : 1,
                    transition: 'opacity 180ms ease',
                  }}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx={isRule ? 4 : 8}
                    strokeDasharray={isRule ? '4 2.5' : undefined}
                    strokeWidth={isSelected ? 2.2 : isHighlighted ? 1.8 : 1.2}
                    style={{
                      fill:
                        isSelected || isHighlighted
                          ? 'var(--accent-soft)'
                          : 'var(--surface)',
                      stroke:
                        isSelected || isHighlighted || isRule
                          ? 'var(--accent)'
                          : 'var(--border)',
                    }}
                  />
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 - 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    style={{
                      fill:
                        isSelected || isHighlighted
                          ? 'var(--accent)'
                          : 'var(--text)',
                    }}
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 + 10}
                    textAnchor="middle"
                    fontSize="8.2"
                    style={{ fill: 'var(--muted)' }}
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="font-mono text-[11px] text-muted pt-2">
            {graph.sourceNote}
          </figcaption>
        </figure>

        {/* Mobile vertical stacked flow */}
        <div className="md:hidden rounded-xl border border-border bg-bg p-3 space-y-2.5">
          {columns.map((col, colIndex) => (
            <div key={col.index} className="space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                {col.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {col.nodes.map((node) => {
                  const isSelected = selectedId === node.id;
                  const isHighlighted = highlighted
                    ? highlighted.nodes.has(node.id)
                    : false;
                  const isDimmed = highlighted ? !isHighlighted : false;
                  const isRule = node.kind === 'rule';

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleSelectNode(node.id)}
                      aria-pressed={isSelected}
                      className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition-all ${
                        isRule ? 'border-dashed' : 'border-solid'
                      } ${
                        isSelected || isHighlighted
                          ? 'bg-accent-soft border-accent text-accent'
                          : 'bg-surface border-border text-ink'
                      } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
                    >
                      <span className="block font-mono text-[11px] font-semibold leading-tight">
                        {node.label}
                      </span>
                      <span className="block font-mono text-[11px] text-muted leading-tight mt-0.5">
                        {node.sublabel}
                      </span>
                    </button>
                  );
                })}
              </div>
              {colIndex < columns.length - 1 && (
                <div className="flex justify-center pt-0.5" aria-hidden="true">
                  <ArrowDown size={14} className="text-muted" />
                </div>
              )}
            </div>
          ))}
          <p className="font-mono text-[11px] text-muted pt-1">{graph.sourceNote}</p>
        </div>

        {/* Side detail panel */}
        <aside
          aria-live="polite"
          className="rounded-xl border border-border bg-bg p-4 space-y-3 min-h-[210px]"
        >
          {currentStep && !selectedId && (
            <div className="pb-2.5 border-b border-border space-y-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                {currentStep.title} ({stepIdx! + 1}/{graph.steps.length})
              </p>
              <p className="text-xs text-ink leading-relaxed">
                {currentStep.caption}
              </p>
            </div>
          )}

          {activeNode ? (
            <div className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="font-mono text-sm font-semibold text-ink">
                    {activeNode.label}
                  </h5>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-surface text-muted">
                    {KIND_LABELS[activeNode.kind]}
                  </span>
                </div>
                <p className="text-muted leading-relaxed">
                  {activeNode.description}
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Inputs
                </p>
                <p className="font-mono text-[11px] text-ink">
                  {activeNode.inputs.join(', ')}
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Outputs
                </p>
                <p className="font-mono text-[11px] text-ink">
                  {activeNode.outputs.join(', ')}
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Source file
                </p>
                <p className="font-mono text-[11px] text-accent break-all">
                  {activeNode.source}
                </p>
              </div>

              {activeNode.note && (
                <p className="font-mono text-[10px] text-accent pt-1">
                  {activeNode.note}
                </p>
              )}
            </div>
          ) : (
            <div className="text-xs text-muted space-y-2">
              <p className="font-semibold text-ink">Inspect this architecture</p>
              <p className="leading-relaxed">
                Click any node to highlight its full upstream and downstream path and inspect its inputs, outputs, and source file.
              </p>
              <p className="leading-relaxed">
                Or click <span className="font-semibold text-ink">Play</span> to walk a request through step by step.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default InteractiveArchitecture;
