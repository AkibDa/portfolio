import React from 'react';

interface DiagramProps {
  alt: string;
}

export const ContribDiagram: React.FC<DiagramProps> = ({ alt }) => {
  return (
    <figure className="w-full rounded-xl border border-border bg-bg p-4 overflow-x-auto">
      <svg
        viewBox="0 0 820 258"
        role="img"
        aria-label={alt}
        className="w-full min-w-[640px] h-auto"
        style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
      >
        <defs>
          <marker
            id="contrib-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" style={{ fill: 'var(--accent)' }} />
          </marker>
        </defs>

        <text x="16" y="22" fontSize="10" fontWeight="600" style={{ fill: 'var(--muted)' }}>
          INDEXING (POST /api/load-repo)
        </text>
        <text x="16" y="136" fontSize="10" fontWeight="600" style={{ fill: 'var(--muted)' }}>
          ISSUE &amp; Q&amp;A PIPELINE
        </text>

        {/* Top Row: Ingestion & Indexing */}
        <rect x="16" y="34" width="142" height="62" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="87" y="59" textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: 'var(--text)' }}>GitHub Repo</text>
        <text x="87" y="77" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>git clone --depth=1</text>

        <line x1="158" y1="65" x2="188" y2="65" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="192" y="34" width="136" height="62" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="260" y="59" textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: 'var(--text)' }}>gitingest</text>
        <text x="260" y="77" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>parse + repo_cache</text>

        <line x1="328" y1="52" x2="364" y2="52" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />
        <line x1="328" y1="78" x2="364" y2="78" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="368" y="32" width="212" height="30" rx="6" strokeWidth="1.3" style={{ fill: 'var(--accent-soft)', stroke: 'var(--accent)' }} />
        <text x="474" y="51" textAnchor="middle" fontSize="10" fontWeight="600" style={{ fill: 'var(--accent)' }}>SQLite FTS5 BM25</text>

        <rect x="368" y="68" width="212" height="30" rx="6" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="474" y="87" textAnchor="middle" fontSize="10" fontWeight="500" style={{ fill: 'var(--text)' }}>Dense Index (Chroma / SQLite)</text>

        <path d="M 474 98 L 474 118 L 426 118 L 426 146" fill="none" strokeWidth="1.3" strokeDasharray="4 3" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        {/* Eval side box */}
        <rect x="612" y="34" width="192" height="62" rx="8" strokeWidth="1.2" strokeDasharray="4 3" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="708" y="59" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text)' }}>eval_retrieval.py</text>
        <text x="708" y="77" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>Hit@5 · MRR</text>
        <line x1="580" y1="65" x2="608" y2="65" strokeWidth="1.2" strokeDasharray="4 3" style={{ stroke: 'var(--muted)' }} markerEnd="url(#contrib-arrow)" />

        {/* Bottom Row: Query / Issue Pipeline */}
        <rect x="16" y="150" width="134" height="68" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="83" y="179" textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: 'var(--text)' }}>GitHub Issue</text>
        <text x="83" y="197" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>or Q&amp;A query</text>

        <line x1="150" y1="184" x2="178" y2="184" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="182" y="150" width="144" height="68" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="254" y="177" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text)' }}>issue_parser.py</text>
        <text x="254" y="194" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>symbols, traces,</text>
        <text x="254" y="207" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>paths, errors</text>

        <line x1="326" y1="184" x2="354" y2="184" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="358" y="150" width="136" height="68" rx="8" strokeWidth="1.3" style={{ fill: 'var(--accent-soft)', stroke: 'var(--accent)' }} />
        <text x="426" y="177" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--accent)' }}>services.py</text>
        <text x="426" y="194" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--text)' }}>code-aware BM25</text>
        <text x="426" y="207" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--text)' }}>+ vector search</text>

        <line x1="494" y1="184" x2="522" y2="184" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="526" y="150" width="134" height="68" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="593" y="177" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text)' }}>reranker.py</text>
        <text x="593" y="194" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>retrieval · symbol</text>
        <text x="593" y="207" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>path · deps · agree</text>

        <line x1="660" y1="184" x2="686" y2="184" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#contrib-arrow)" />

        <rect x="690" y="150" width="114" height="68" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="747" y="177" textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: 'var(--text)' }}>Output</text>
        <text x="747" y="194" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>cited files +</text>
        <text x="747" y="207" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>optional patch</text>

        <text x="16" y="244" fontSize="9.5" style={{ fill: 'var(--muted)' }}>
          Source: AkibDa/Contrib (api.py, fts5_bm25.py, issue_parser.py, services.py, reranker.py, scripts/eval_retrieval.py)
        </text>
      </svg>
    </figure>
  );
};

export const OrcaDiagram: React.FC<DiagramProps> = ({ alt }) => {
  return (
    <figure className="w-full rounded-xl border border-border bg-bg p-4 overflow-x-auto">
      <svg
        viewBox="0 0 820 266"
        role="img"
        aria-label={alt}
        className="w-full min-w-[640px] h-auto"
        style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
      >
        <defs>
          <marker
            id="orca-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" style={{ fill: 'var(--accent)' }} />
          </marker>
        </defs>

        <text x="16" y="22" fontSize="10" fontWeight="600" style={{ fill: 'var(--muted)' }}>
          DEPENDENCY-DRIVEN PARALLEL DAG (orchestrator/engine.py)
        </text>

        {/* Router */}
        <rect x="16" y="72" width="128" height="92" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="80" y="102" textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: 'var(--text)' }}>Router</text>
        <text x="80" y="120" textAnchor="middle" fontSize="9.2" style={{ fill: 'var(--muted)' }}>router.py</text>
        <text x="80" y="135" textAnchor="middle" fontSize="9.2" style={{ fill: 'var(--muted)' }}>Qwen + Gazetteer</text>
        <text x="80" y="150" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--accent)' }}>→ QueryPlan</text>

        <line x1="144" y1="118" x2="168" y2="118" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#orca-arrow)" />

        {/* Tier 1 container */}
        <rect x="172" y="34" width="132" height="190" rx="8" strokeWidth="1.2" style={{ fill: 'var(--accent-soft)', stroke: 'var(--accent)' }} />
        <text x="238" y="52" textAnchor="middle" fontSize="9.5" fontWeight="700" style={{ fill: 'var(--accent)' }}>TIER 1 (PARALLEL)</text>
        {['weather', 'ocean', 'ocean_state', 'tide', 'geospatial'].map((name, i) => (
          <g key={name}>
            <rect x="184" y={62 + i * 31} width="108" height="24" rx="5" strokeWidth="1" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
            <text x="238" y={78 + i * 31} textAnchor="middle" fontSize="10" fontWeight="500" style={{ fill: 'var(--text)' }}>{name}</text>
          </g>
        ))}

        <line x1="304" y1="118" x2="328" y2="118" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#orca-arrow)" />

        {/* Tier 2 container */}
        <rect x="332" y="52" width="132" height="136" rx="8" strokeWidth="1.2" style={{ fill: 'var(--accent-soft)', stroke: 'var(--accent)' }} />
        <text x="398" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" style={{ fill: 'var(--accent)' }}>TIER 2 (PARALLEL)</text>
        {['pfz', 'productivity', 'marine_safety'].map((name, i) => (
          <g key={name}>
            <rect x="344" y={84 + i * 32} width="108" height="25" rx="5" strokeWidth="1" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
            <text x="398" y={101 + i * 32} textAnchor="middle" fontSize="10" fontWeight="500" style={{ fill: 'var(--text)' }}>{name}</text>
          </g>
        ))}

        <line x1="464" y1="118" x2="488" y2="118" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#orca-arrow)" />

        {/* Tier 3 & 4 */}
        <rect x="492" y="62" width="112" height="50" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="548" y="81" textAnchor="middle" fontSize="9.5" fontWeight="700" style={{ fill: 'var(--muted)' }}>TIER 3</text>
        <text x="548" y="99" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text)' }}>risk</text>

        <line x1="548" y1="112" x2="548" y2="132" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#orca-arrow)" />

        <rect x="492" y="136" width="112" height="52" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="548" y="155" textAnchor="middle" fontSize="9.5" fontWeight="700" style={{ fill: 'var(--muted)' }}>TIER 4</text>
        <text x="548" y="173" textAnchor="middle" fontSize="10.5" fontWeight="600" style={{ fill: 'var(--text)' }}>safety_rules</text>

        <line x1="604" y1="118" x2="628" y2="118" strokeWidth="1.4" style={{ stroke: 'var(--accent)' }} markerEnd="url(#orca-arrow)" />

        {/* Recommendation & Arbiter */}
        <rect x="632" y="68" width="172" height="100" rx="8" strokeWidth="1.2" style={{ fill: 'var(--surface)', stroke: 'var(--border)' }} />
        <text x="718" y="98" textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text)' }}>Recommendation</text>
        <text x="718" y="116" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>apply_constraints()</text>
        <text x="718" y="132" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--muted)' }}>per-agent tracing</text>
        <text x="718" y="148" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--accent)' }}>→ Final response</text>

        <text x="16" y="250" fontSize="9.5" style={{ fill: 'var(--muted)' }}>
          Source: ORCA-Codenewbies/agent-orchestration (conversation/router.py, orchestrator/engine.py ThreadPoolExecutor tiers)
        </text>
      </svg>
    </figure>
  );
};
