import React from 'react';

interface DiagramProps {
  alt: string;
}

export const ContribDiagram: React.FC<DiagramProps> = ({ alt }) => {
  return (
    <figure className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4 overflow-x-auto">
      <svg
        viewBox="0 0 820 260"
        role="img"
        aria-label={alt}
        className="w-full min-w-[640px] h-auto text-gray-800 dark:text-gray-200"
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
            <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" className="text-indigo-500" />
          </marker>
        </defs>

        {/* Row labels */}
        <text x="16" y="24" fontSize="11" fontWeight="600" className="fill-gray-500 dark:fill-gray-400">
          INDEXING (POST /api/load-repo)
        </text>
        <text x="16" y="138" fontSize="11" fontWeight="600" className="fill-gray-500 dark:fill-gray-400">
          ISSUE &amp; Q&amp;A PIPELINE
        </text>

        {/* Top Row: Ingestion & Indexing */}
        <rect x="16" y="36" width="142" height="62" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="87" y="61" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">GitHub Repo</text>
        <text x="87" y="79" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">git clone --depth=1</text>

        <line x1="158" y1="67" x2="188" y2="67" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="192" y="36" width="136" height="62" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="260" y="61" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">gitingest</text>
        <text x="260" y="79" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">parse + repo_cache</text>

        <line x1="328" y1="54" x2="364" y2="54" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />
        <line x1="328" y1="80" x2="364" y2="80" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="368" y="34" width="212" height="30" rx="6" className="fill-indigo-50 dark:fill-indigo-950/60 stroke-indigo-300 dark:stroke-indigo-700" strokeWidth="1.3" />
        <text x="474" y="53" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-indigo-800 dark:fill-indigo-200">SQLite FTS5 BM25 (fts5_bm25.py)</text>

        <rect x="368" y="70" width="212" height="30" rx="6" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="474" y="89" textAnchor="middle" fontSize="11" fontWeight="500" fill="currentColor">Dense Index (Chroma / SQLite)</text>

        {/* Connector from Index to Retrieval */}
        <path d="M 474 100 L 474 120 L 420 120 L 420 148" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 3" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        {/* Eval side box */}
        <rect x="612" y="36" width="192" height="62" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="708" y="61" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">eval_retrieval.py</text>
        <text x="708" y="79" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">Hit@5 · MRR (eval_cases.json)</text>
        <line x1="580" y1="67" x2="608" y2="67" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" className="text-gray-400" markerEnd="url(#contrib-arrow)" />

        {/* Bottom Row: Query / Issue Pipeline */}
        <rect x="16" y="152" width="134" height="68" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="83" y="180" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">GitHub Issue</text>
        <text x="83" y="198" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">or repo Q&amp;A query</text>

        <line x1="150" y1="186" x2="178" y2="186" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="182" y="152" width="144" height="68" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="254" y="178" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">issue_parser.py</text>
        <text x="254" y="195" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">symbols, traces,</text>
        <text x="254" y="208" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">paths, errors</text>

        <line x1="326" y1="186" x2="354" y2="186" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="358" y="152" width="136" height="68" rx="8" className="fill-indigo-50 dark:fill-indigo-950/60 stroke-indigo-300 dark:stroke-indigo-700" strokeWidth="1.3" />
        <text x="426" y="178" textAnchor="middle" fontSize="12" fontWeight="600" className="fill-indigo-800 dark:fill-indigo-200">services.py</text>
        <text x="426" y="195" textAnchor="middle" fontSize="10" className="fill-indigo-700 dark:fill-indigo-300">code-aware BM25</text>
        <text x="426" y="208" textAnchor="middle" fontSize="10" className="fill-indigo-700 dark:fill-indigo-300">+ vector candidates</text>

        <line x1="494" y1="186" x2="522" y2="186" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="526" y="152" width="134" height="68" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="593" y="178" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">reranker.py</text>
        <text x="593" y="195" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">retrieval · symbol</text>
        <text x="593" y="208" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">path · deps · agree</text>

        <line x1="660" y1="186" x2="686" y2="186" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#contrib-arrow)" />

        <rect x="690" y="152" width="114" height="68" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="747" y="178" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Output</text>
        <text x="747" y="195" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">cited files +</text>
        <text x="747" y="208" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">optional patch</text>

        <text x="16" y="246" fontSize="10" className="fill-gray-500 dark:fill-gray-400">
          Drawn from AkibDa/Contrib: api.py, fts5_bm25.py, issue_parser.py, services.py, reranker.py, scripts/eval_retrieval.py
        </text>
      </svg>
    </figure>
  );
};

export const OrcaDiagram: React.FC<DiagramProps> = ({ alt }) => {
  return (
    <figure className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4 overflow-x-auto">
      <svg
        viewBox="0 0 820 270"
        role="img"
        aria-label={alt}
        className="w-full min-w-[640px] h-auto text-gray-800 dark:text-gray-200"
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
            <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" className="text-indigo-500" />
          </marker>
        </defs>

        <text x="16" y="22" fontSize="11" fontWeight="600" className="fill-gray-500 dark:fill-gray-400">
          DEPENDENCY-DRIVEN PARALLEL DAG (orchestrator/engine.py)
        </text>

        {/* Router */}
        <rect x="16" y="72" width="128" height="92" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="80" y="102" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Router</text>
        <text x="80" y="120" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">conversation/router.py</text>
        <text x="80" y="135" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">Qwen + Gazetteer</text>
        <text x="80" y="150" textAnchor="middle" fontSize="10" className="fill-indigo-600 dark:fill-indigo-400">→ QueryPlan</text>

        <line x1="144" y1="118" x2="168" y2="118" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#orca-arrow)" />

        {/* Tier 1 container */}
        <rect x="172" y="34" width="132" height="190" rx="8" className="fill-indigo-50/70 dark:fill-indigo-950/40 stroke-indigo-300 dark:stroke-indigo-700" strokeWidth="1.2" />
        <text x="238" y="52" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-indigo-700 dark:fill-indigo-300">TIER 1 (PARALLEL)</text>
        {['weather', 'ocean', 'ocean_state', 'tide', 'geospatial'].map((name, i) => (
          <g key={name}>
            <rect x="184" y={62 + i * 31} width="108" height="24" rx="5" className="fill-white dark:fill-gray-900 stroke-indigo-200 dark:stroke-indigo-800" strokeWidth="1" />
            <text x="238" y={78 + i * 31} textAnchor="middle" fontSize="11" fontWeight="500" fill="currentColor">{name}</text>
          </g>
        ))}

        <line x1="304" y1="118" x2="328" y2="118" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#orca-arrow)" />

        {/* Tier 2 container */}
        <rect x="332" y="52" width="132" height="136" rx="8" className="fill-indigo-50/70 dark:fill-indigo-950/40 stroke-indigo-300 dark:stroke-indigo-700" strokeWidth="1.2" />
        <text x="398" y="70" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-indigo-700 dark:fill-indigo-300">TIER 2 (PARALLEL)</text>
        {['pfz', 'productivity', 'marine_safety'].map((name, i) => (
          <g key={name}>
            <rect x="344" y={84 + i * 32} width="108" height="25" rx="5" className="fill-white dark:fill-gray-900 stroke-indigo-200 dark:stroke-indigo-800" strokeWidth="1" />
            <text x="398" y={101 + i * 32} textAnchor="middle" fontSize="11" fontWeight="500" fill="currentColor">{name}</text>
          </g>
        ))}

        <line x1="464" y1="118" x2="488" y2="118" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#orca-arrow)" />

        {/* Tier 3 & 4 */}
        <rect x="492" y="62" width="112" height="50" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="548" y="81" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-gray-500 dark:fill-gray-400">TIER 3</text>
        <text x="548" y="99" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">risk</text>

        <line x1="548" y1="112" x2="548" y2="132" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#orca-arrow)" />

        <rect x="492" y="136" width="112" height="52" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="548" y="155" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-gray-500 dark:fill-gray-400">TIER 4</text>
        <text x="548" y="173" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">safety_rules</text>

        <line x1="604" y1="118" x2="628" y2="118" stroke="currentColor" strokeWidth="1.4" className="text-indigo-500" markerEnd="url(#orca-arrow)" />

        {/* Recommendation & Arbiter */}
        <rect x="632" y="68" width="172" height="100" rx="8" className="fill-gray-50 dark:fill-gray-900 stroke-gray-300 dark:stroke-gray-700" strokeWidth="1.2" />
        <text x="718" y="98" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Recommendation</text>
        <text x="718" y="116" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">apply_constraints()</text>
        <text x="718" y="132" textAnchor="middle" fontSize="10" className="fill-gray-500 dark:fill-gray-400">per-agent tracing</text>
        <text x="718" y="148" textAnchor="middle" fontSize="10" className="fill-indigo-600 dark:fill-indigo-400">→ Final response</text>

        <text x="16" y="252" fontSize="10" className="fill-gray-500 dark:fill-gray-400">
          Drawn from ORCA-Codenewbies/agent-orchestration: conversation/router.py, orchestrator/engine.py (ThreadPoolExecutor tiers)
        </text>
      </svg>
    </figure>
  );
};
