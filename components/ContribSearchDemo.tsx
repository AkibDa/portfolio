import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import {
  CONTRIB_EXAMPLE_QUERIES,
  searchContribSample,
  type BM25Result,
} from '../data/contribSearch';
import { useWebGLSlot } from './WebGLManager';

const LazyContribRetrieval3D = React.lazy(() => import('./ContribRetrieval3D'));

function highlightSnippet(text: string, matchedTerms: string[]): React.ReactNode {
  if (!matchedTerms.length) return text;
  const escaped = matchedTerms
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const splitRegex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const matchRegex = new RegExp(`^(?:${escaped.join('|')})$`, 'i');
  const parts = text.split(splitRegex);
  return parts.map((part, i) =>
    matchRegex.test(part) ? (
      <mark
        key={`${part}-${i}`}
        className="bg-accent-soft text-accent px-0.5 rounded font-medium"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={`${part}-${i}`}>{part}</React.Fragment>
    )
  );
}

interface ContribSearchDemoProps {
  isDarkMode: boolean;
}

const ContribSearchDemo: React.FC<ContribSearchDemoProps> = ({ isDarkMode }) => {
  const [query, setQuery] = useState<string>(CONTRIB_EXAMPLE_QUERIES[0]);
  const slotRef = useRef<HTMLDivElement>(null);
  const { isActive, canUse3D, markFailed } = useWebGLSlot('contrib-retrieval', slotRef);

  const results: BM25Result[] = useMemo(
    () => searchContribSample(query),
    [query]
  );

  return (
    <div ref={slotRef} className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
          Try the search
        </h4>
        <span className="font-mono text-[11px] text-muted">
          Simplified browser demo, not the full engine
        </span>
      </div>

      <div className="p-4 md:p-5 rounded-xl border border-border bg-bg space-y-4">
        {/* Search input */}
        <div className="space-y-2">
          <label htmlFor="contrib-bm25-search" className="sr-only">
            Search sample Contrib repository files with BM25
          </label>
          <div className="relative">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
            <input
              id="contrib-bm25-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 8 sample files from AkibDa/Contrib..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-surface border border-border text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-muted uppercase tracking-wider">
              Examples:
            </span>
            {CONTRIB_EXAMPLE_QUERIES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuery(example)}
                className={`min-h-[44px] md:min-h-0 font-mono text-[11px] px-3 md:px-2.5 py-1.5 md:py-1 rounded-md border transition-colors ${
                  query === example
                    ? 'bg-accent-soft border-accent text-accent'
                    : 'bg-surface border-border text-muted hover:text-ink hover:border-accent'
                }`}
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* 3D ranked cards scene (desktop & mobile; static notice only for reduced motion or no WebGL) */}
        {canUse3D ? (
          isActive ? (
            <Suspense
              fallback={
                <div className="h-[700px] md:h-[360px] rounded-xl border border-border bg-surface flex items-center justify-center font-mono text-xs text-muted">
                  Loading 3D retrieval view…
                </div>
              }
            >
              <LazyContribRetrieval3D
                results={results}
                isDarkMode={isDarkMode}
                onWebGLFail={markFailed}
              />
            </Suspense>
          ) : (
            <div className="h-[700px] md:h-[360px] rounded-xl border border-border bg-surface px-4 py-3 font-mono text-[11px] text-muted flex flex-col items-center justify-center text-center gap-1">
              <span>BM25 over 8 real files from AkibDa/Contrib (top 5 ranked below)</span>
              <span>3D card view pauses while off screen or another canvas is active</span>
            </div>
          )
        ) : (
          <div className="rounded-lg border border-border bg-surface px-3 py-2 font-mono text-[11px] text-muted flex flex-wrap items-center justify-between gap-2">
            <span>BM25 over 8 real files from AkibDa/Contrib (top 5 ranked below)</span>
            <span>Static view (reduced motion or no WebGL)</span>
          </div>
        )}

        {/* Ranked results list */}
        <div className="space-y-2" aria-live="polite">
          {results.length === 0 ? (
            <p className="text-xs text-muted py-3">
              No matching terms in the 8-file sample. Try one of the example queries above.
            </p>
          ) : (
            results.map((item) => (
              <div
                key={item.file.id}
                className="p-3 rounded-lg bg-surface border border-border space-y-1 min-w-0 overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-accent-soft text-accent shrink-0">
                      #{item.rank}
                    </span>
                    <span className="font-mono text-xs font-semibold text-ink break-all min-w-0">
                      {item.file.path}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-muted shrink-0">
                    BM25 {item.score}
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed [overflow-wrap:anywhere]">
                  {highlightSnippet(item.file.snippet, item.matchedTerms)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ContribSearchDemo;
