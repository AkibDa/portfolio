import { ORCA_NODES, ORCA_EDGES } from './orcaGraph';

export type ArchNodeKind =
  | 'input'
  | 'service'
  | 'store'
  | 'agent'
  | 'rule'
  | 'eval'
  | 'output';

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  kind: ArchNodeKind;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  source: string;
  description: string;
  inputs: string[];
  outputs: string[];
  note?: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface ArchStep {
  title: string;
  caption: string;
  activeNodes: string[];
  activeEdges: string[]; // "from->to"
}

export interface ArchGraphData {
  id: 'contrib' | 'orca';
  title: string;
  ariaLabel: string;
  viewBox: string;
  sourceNote: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  steps: ArchStep[];
  colLabels: { x: number; label: string }[];
}

export const CONTRIB_ARCH: ArchGraphData = {
  id: 'contrib',
  title: 'Contrib request & indexing pipeline',
  ariaLabel:
    'Interactive Contrib architecture diagram showing repository ingestion, SQLite FTS5 BM25 and dense indexing, issue parsing, hybrid retrieval, reranking, and cited output.',
  viewBox: '0 0 860 310',
  sourceNote:
    'Source: AkibDa/Contrib (backend/api.py, fts5_bm25.py, issue_parser.py, services.py, reranker.py, scripts/eval_retrieval.py)',
  colLabels: [
    { x: 88, label: 'INGEST / INPUT' },
    { x: 256, label: 'PARSE / INDEX' },
    { x: 432, label: 'RETRIEVE / STORE' },
    { x: 608, label: 'RANK / EVAL' },
    { x: 774, label: 'OUTPUT' },
  ],
  nodes: [
    {
      id: 'repo',
      label: 'GitHub Repo',
      sublabel: 'POST /api/load-repo',
      kind: 'input',
      col: 0,
      x: 20,
      y: 44,
      w: 136,
      h: 58,
      source: 'backend/api.py',
      description: 'Validates the GitHub URL, checks repo size, and runs a shallow git clone into a temporary directory.',
      inputs: ['Repository URL'],
      outputs: ['Cloned working tree + HEAD SHA'],
    },
    {
      id: 'ingest',
      label: 'gitingest',
      sublabel: 'summary + repo_cache',
      kind: 'service',
      col: 1,
      x: 188,
      y: 44,
      w: 136,
      h: 58,
      source: 'backend/api.py, backend/services.py',
      description: 'Converts the cloned repo into summary, file tree, and source contents, caching the bundle in memory.',
      inputs: ['Cloned repo files'],
      outputs: ['Source map for BM25 & dense index', 'Cached repo_cache entry'],
    },
    {
      id: 'fts5',
      label: 'SQLite FTS5 BM25',
      sublabel: 'code-aware tokens',
      kind: 'store',
      col: 2,
      x: 356,
      y: 34,
      w: 152,
      h: 46,
      source: 'backend/fts5_bm25.py',
      description: 'Tokenizes camelCase, PascalCase, and snake_case identifiers into subtokens and indexes them in SQLite FTS5 for BM25 scoring.',
      inputs: ['Filepath + source snippets'],
      outputs: ['Ranked (filepath, bm25_score) hits'],
    },
    {
      id: 'vector',
      label: 'Dense Vector Store',
      sublabel: 'Chroma / SQLite',
      kind: 'store',
      col: 2,
      x: 356,
      y: 90,
      w: 152,
      h: 46,
      source: 'backend/services.py, backend/sqlite_vec.py',
      description: 'Stores code chunk embeddings (BAAI/bge-* models) for semantic similarity retrieval alongside lexical BM25.',
      inputs: ['Chunked source documents'],
      outputs: ['Semantic candidate files'],
    },
    {
      id: 'eval',
      label: 'eval_retrieval.py',
      sublabel: 'Hit@5 · MRR',
      kind: 'eval',
      col: 3,
      x: 540,
      y: 44,
      w: 136,
      h: 58,
      source: 'scripts/eval_retrieval.py',
      description: 'Compares retrieval configurations offline against data/eval_cases.json and reports Hit@5 and MRR.',
      inputs: ['Indexed repo', 'data/eval_cases.json'],
      outputs: ['Hit@5 and MRR comparison report'],
    },
    {
      id: 'issue',
      label: 'Issue / Query',
      sublabel: 'GitHub issue or Q&A',
      kind: 'input',
      col: 0,
      x: 20,
      y: 196,
      w: 136,
      h: 58,
      source: 'frontend/src/App.jsx, Chatbox.jsx',
      description: 'Accepts a GitHub issue URL/body for localization or a natural-language repository question.',
      inputs: ['User query or issue text'],
      outputs: ['Raw query payload'],
    },
    {
      id: 'parser',
      label: 'issue_parser.py',
      sublabel: 'symbols + traces',
      kind: 'service',
      col: 1,
      x: 188,
      y: 196,
      w: 136,
      h: 58,
      source: 'backend/issue_parser.py',
      description: 'Extracts backticked identifiers, stack-trace frames, error types, and file paths with confidence heuristics.',
      inputs: ['Raw issue text'],
      outputs: ['Deduplicated IssueEntity list'],
    },
    {
      id: 'retrieve',
      label: 'Hybrid Retrieval',
      sublabel: 'BM25 + vector',
      kind: 'service',
      col: 2,
      x: 356,
      y: 196,
      w: 152,
      h: 58,
      source: 'backend/services.py',
      description: 'Queries SQLite FTS5 BM25 and the dense vector store to gather candidate source files for the issue or question.',
      inputs: ['Parsed entities', 'FTS5 & vector indices'],
      outputs: ['Candidate file list + scores'],
    },
    {
      id: 'rerank',
      label: 'reranker.py',
      sublabel: 'multi-factor score',
      kind: 'service',
      col: 3,
      x: 540,
      y: 196,
      w: 136,
      h: 58,
      source: 'backend/reranker.py',
      description: 'Computes a weighted composite score (retrieval 0.45, symbol 0.20, filepath 0.20, dependency 0.10, agreement 0.05) and assigns confidence tiers.',
      inputs: ['Candidate files', 'Extracted symbols & deps'],
      outputs: ['Tiered ranked_files list'],
    },
    {
      id: 'output',
      label: 'Cited Output',
      sublabel: 'files + optional patch',
      kind: 'output',
      col: 4,
      x: 706,
      y: 196,
      w: 134,
      h: 58,
      source: 'backend/services.py',
      description: 'Returns ranked source files with citations and, when configured, an LLM-generated explanation or suggested patch.',
      inputs: ['Ranked files + source context'],
      outputs: ['File citations', 'Optional Q&A / patch text'],
    },
  ],
  edges: [
    { from: 'repo', to: 'ingest' },
    { from: 'ingest', to: 'fts5' },
    { from: 'ingest', to: 'vector' },
    { from: 'fts5', to: 'eval', dashed: true },
    { from: 'vector', to: 'eval', dashed: true },
    { from: 'fts5', to: 'retrieve', dashed: true },
    { from: 'vector', to: 'retrieve', dashed: true },
    { from: 'issue', to: 'parser' },
    { from: 'parser', to: 'retrieve' },
    { from: 'retrieve', to: 'rerank' },
    { from: 'rerank', to: 'output' },
  ],
  steps: [
    {
      title: 'Step 1 · Clone repository',
      caption: 'POST /api/load-repo validates the URL and shallow-clones the GitHub repository.',
      activeNodes: ['repo'],
      activeEdges: [],
    },
    {
      title: 'Step 2 · Ingest & cache',
      caption: 'gitingest parses the codebase and caches summary, tree, and files in repo_cache.',
      activeNodes: ['repo', 'ingest'],
      activeEdges: ['repo->ingest'],
    },
    {
      title: 'Step 3 · Build dual index',
      caption: 'Files are tokenized into SQLite FTS5 BM25 and embedded into the dense vector store.',
      activeNodes: ['ingest', 'fts5', 'vector', 'eval'],
      activeEdges: ['ingest->fts5', 'ingest->vector', 'fts5->eval', 'vector->eval'],
    },
    {
      title: 'Step 4 · Parse issue / query',
      caption: 'issue_parser.py extracts symbols, stack traces, error types, and file paths.',
      activeNodes: ['issue', 'parser'],
      activeEdges: ['issue->parser'],
    },
    {
      title: 'Step 5 · Retrieve candidates',
      caption: 'services.py combines code-aware BM25 hits and dense vector matches.',
      activeNodes: ['parser', 'fts5', 'vector', 'retrieve'],
      activeEdges: ['parser->retrieve', 'fts5->retrieve', 'vector->retrieve'],
    },
    {
      title: 'Step 6 · Rerank & cite',
      caption: 'reranker.py scores candidates across 5 signals and outputs cited files with an optional patch.',
      activeNodes: ['retrieve', 'rerank', 'output'],
      activeEdges: ['retrieve->rerank', 'rerank->output'],
    },
  ],
};

const ORCA_NODE_POSITIONS: Record<string, { col: number; x: number; y: number; w: number; h: number }> = {
  weather: { col: 1, x: 176, y: 36, w: 122, h: 42 },
  ocean: { col: 1, x: 176, y: 88, w: 122, h: 42 },
  ocean_state: { col: 1, x: 176, y: 140, w: 122, h: 42 },
  tide: { col: 1, x: 176, y: 192, w: 122, h: 42 },
  geospatial: { col: 1, x: 176, y: 244, w: 122, h: 42 },
  pfz: { col: 2, x: 342, y: 76, w: 122, h: 44 },
  productivity: { col: 2, x: 342, y: 140, w: 122, h: 44 },
  marine_safety: { col: 2, x: 342, y: 204, w: 122, h: 44 },
  risk: { col: 3, x: 512, y: 84, w: 124, h: 52 },
  safety_rules: { col: 3, x: 512, y: 184, w: 124, h: 54 },
  recommendation: { col: 4, x: 682, y: 126, w: 158, h: 68 },
};

const orcaArchNodes: ArchNode[] = [
  {
    id: 'router',
    label: 'Router',
    sublabel: 'Qwen + Gazetteer',
    kind: 'input',
    col: 0,
    x: 16,
    y: 124,
    w: 118,
    h: 68,
    source: 'conversation/router.py',
    description: 'Translates natural-language marine queries into a structured QueryPlan and resolves coastal locations.',
    inputs: ['Raw user text query'],
    outputs: ['Structured QueryPlan'],
  },
  ...ORCA_NODES.map((n): ArchNode => {
    const pos = ORCA_NODE_POSITIONS[n.id];
    const outgoing = ORCA_EDGES.filter((e) => e.from === n.id).map((e) => e.to);
    return {
      id: n.id,
      label: n.label,
      sublabel: n.kind === 'rule' ? `Tier ${n.tier} · rule engine` : `Tier ${n.tier} · agent`,
      kind: n.kind,
      col: pos.col,
      x: pos.x,
      y: pos.y,
      w: pos.w,
      h: pos.h,
      source: n.source,
      description: n.description,
      inputs: n.dependsOn.length ? n.dependsOn : ['QueryPlan'],
      outputs: outgoing.length ? outgoing : ['Final advisory & rationale'],
      note: n.note,
    };
  }),
];

const orcaArchEdges: ArchEdge[] = [
  ...['weather', 'ocean', 'ocean_state', 'tide', 'geospatial'].map((to) => ({
    from: 'router',
    to,
  })),
  ...ORCA_EDGES.map((e) => ({ from: e.from, to: e.to })),
];

export const ORCA_ARCH: ArchGraphData = {
  id: 'orca',
  title: 'ORCA parallel execution DAG',
  ariaLabel:
    'Interactive ORCA architecture diagram showing the router, 9 domain agents across tiers 1 to 3, and 2 rule-engine steps in tiers 4 and 5.',
  viewBox: '0 0 860 310',
  sourceNote:
    'Solid: 9 domain agents (agents/*/agent.py) · Dashed: 2 rule-engine steps (agents/rules/) · Source: orchestrator/engine.py',
  colLabels: [
    { x: 75, label: 'ROUTER' },
    { x: 237, label: 'TIER 1 (PARALLEL)' },
    { x: 403, label: 'TIER 2 (PARALLEL)' },
    { x: 574, label: 'TIER 3 / 4' },
    { x: 761, label: 'TIER 5 · ARBITER' },
  ],
  nodes: orcaArchNodes,
  edges: orcaArchEdges,
  steps: [
    {
      title: 'Step 1 · Parse QueryPlan',
      caption: 'conversation/router.py extracts intent, time window, and coastal location using Qwen and the Gazetteer.',
      activeNodes: ['router'],
      activeEdges: [],
    },
    {
      title: 'Step 2 · Tier 1 (parallel)',
      caption: 'weather, ocean, ocean_state, tide, and geospatial run concurrently via ThreadPoolExecutor.',
      activeNodes: ['router', 'weather', 'ocean', 'ocean_state', 'tide', 'geospatial'],
      activeEdges: [
        'router->weather',
        'router->ocean',
        'router->ocean_state',
        'router->tide',
        'router->geospatial',
      ],
    },
    {
      title: 'Step 3 · Tier 2 (parallel)',
      caption: 'pfz, productivity, and marine_safety run together once Tier 1 dependencies finish.',
      activeNodes: ['weather', 'ocean', 'pfz', 'productivity', 'marine_safety'],
      activeEdges: [
        'ocean->pfz',
        'ocean->productivity',
        'weather->marine_safety',
        'ocean->marine_safety',
      ],
    },
    {
      title: 'Step 4 · Tier 3 (risk)',
      caption: 'risk computes a supplementary ML signal (marked deprecated in source docstring).',
      activeNodes: ['weather', 'ocean', 'geospatial', 'risk'],
      activeEdges: ['weather->risk', 'ocean->risk', 'geospatial->risk'],
    },
    {
      title: 'Step 5 · Tier 4 (rule engine)',
      caption: 'safety_rules checks hard marine safety rules and clearance constraints.',
      activeNodes: ['weather', 'ocean', 'geospatial', 'marine_safety', 'safety_rules'],
      activeEdges: [
        'weather->safety_rules',
        'ocean->safety_rules',
        'geospatial->safety_rules',
        'marine_safety->safety_rules',
      ],
    },
    {
      title: 'Step 6 · Tier 5 (recommendation)',
      caption: 'recommendation applies constraints and synthesises the final advisory with per-agent tracing.',
      activeNodes: ['recommendation', 'safety_rules', 'risk', 'pfz', 'productivity'],
      activeEdges: [
        'weather->recommendation',
        'ocean->recommendation',
        'pfz->recommendation',
        'productivity->recommendation',
        'geospatial->recommendation',
        'risk->recommendation',
        'safety_rules->recommendation',
      ],
    },
  ],
};
