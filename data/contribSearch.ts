/**
 * Real file paths and excerpts taken verbatim from the public repository:
 * https://github.com/AkibDa/Contrib
 *
 * Used strictly for a simplified client-side BM25 browser demo.
 */

export interface ContribSampleFile {
  id: string;
  path: string;
  role: string;
  snippet: string;
}

export const CONTRIB_EXAMPLE_QUERIES: string[] = [
  'camelCase snake_case tokenizer BM25',
  'rate limit Authorization x-api-key',
  'extract issue entities stack trace',
];

export const CONTRIB_SAMPLE_FILES: ContribSampleFile[] = [
  {
    id: 'fts5',
    path: 'backend/fts5_bm25.py',
    role: 'Code-aware BM25 search',
    snippet:
      'Persisted BM25 search using SQLite FTS5 with code-aware tokenization. Splits camelCase, PascalCase, snake_case, and dotted identifiers into constituent subtokens via tokenize_code(text).',
  },
  {
    id: 'parser',
    path: 'backend/issue_parser.py',
    role: 'Issue entity extraction',
    snippet:
      'extract_issue_entities(issue_text): extracts backticked identifiers, JS/Python stack trace frames, Error/Exception types, and CamelCase/snake_case symbols with confidence heuristics.',
  },
  {
    id: 'reranker',
    path: 'backend/reranker.py',
    role: 'Multi-factor reranking',
    snippet:
      'Weighted composite score: _W_RETRIEVAL=0.45, _W_SYMBOL=0.20, _W_FILEPATH=0.20, _W_DEP=0.10, _W_AGREEMENT=0.05. Assigns TIER_HIGH, TIER_MEDIUM, TIER_LOW, or TIER_PENALISED with path penalties.',
  },
  {
    id: 'api',
    path: 'backend/api.py',
    role: 'Repository loader API',
    snippet:
      '@router.post("/load-repo") with @limiter.limit("5/minute"). Validates GitHub URL, checks repo size (max_mb=300), returns cached repo_cache entry or streams clone, ingest, and indexing events.',
  },
  {
    id: 'limiter',
    path: 'backend/limiter.py',
    role: 'Request rate limiting',
    snippet:
      'rate_limit_key(request): generates a rate limiting key using Authorization or x-api-key SHA-256 hash when available, otherwise falls back to x-forwarded-for or client IP address.',
  },
  {
    id: 'vec',
    path: 'backend/sqlite_vec.py',
    role: 'SQLite + NumPy vector store',
    snippet:
      'SQLiteNumPyVectorStore stores text chunk metadata and raw float32 vector blobs in SQLite. Executes exact cosine similarity via vectorized NumPy dot-products with zero external vector DB deps.',
  },
  {
    id: 'issues',
    path: 'backend/github_issues.py',
    role: 'GitHub issue fetcher',
    snippet:
      'fetch_open_issues(repo_url, max_issues=200): normalizes URL, uses parse_owner_repo, and caches open issues with etag, rate_limit metadata, and expiration timestamps.',
  },
  {
    id: 'eval',
    path: 'scripts/eval_retrieval.py',
    role: 'Retrieval benchmark script',
    snippet:
      'Benchmark retrieval quality (Hit@5, Hit@10, MRR, latency) across evaluation datasets. Records embedding model, reranker status, retrieval mode, and chunk configuration.',
  },
];

/**
 * Mirrors Contrib's backend/fts5_bm25.py tokenize_code():
 * preserves original identifier plus snake_case & camelCase subtokens.
 */
export function tokenizeCode(text: string): string[] {
  const rawTokens = text.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
  const result: string[] = [];

  for (const tok of rawTokens) {
    result.push(tok.toLowerCase());

    const parts = tok.split('_');
    if (parts.length > 1) {
      for (const p of parts) {
        if (p.length >= 2) result.push(p.toLowerCase());
      }
    }

    const subparts =
      tok.match(/[A-Z]?[a-z]+|[A-Z]+(?=[A-Z][a-z]|\b|\d)|[0-9]+/g) ?? [];
    if (subparts.length > 1) {
      for (const sp of subparts) {
        if (sp.length >= 2) result.push(sp.toLowerCase());
      }
    }
  }

  return result;
}

export interface BM25Result {
  file: ContribSampleFile;
  score: number;
  matchedTerms: string[];
  rank: number;
}

// Precompute tokenized corpus
const CORPUS_TOKENS = CONTRIB_SAMPLE_FILES.map((file) =>
  tokenizeCode(`${file.path} ${file.role} ${file.snippet}`)
);
const AVG_DOC_LEN =
  CORPUS_TOKENS.reduce((acc, t) => acc + t.length, 0) / CORPUS_TOKENS.length;
const N_DOCS = CORPUS_TOKENS.length;

/**
 * Standard Okapi BM25 scoring (k1 = 1.5, b = 0.75) over the fixed 8-file sample.
 */
export function searchContribSample(query: string): BM25Result[] {
  const rawTerms = tokenizeCode(query).filter((t) => t.length >= 2);
  const queryTerms = Array.from(new Set(rawTerms));
  if (!queryTerms.length) return [];

  const k1 = 1.5;
  const b = 0.75;

  const docFreq: Record<string, number> = {};
  for (const term of queryTerms) {
    docFreq[term] = CORPUS_TOKENS.filter((tokens) => tokens.includes(term)).length;
  }

  const scored: BM25Result[] = CONTRIB_SAMPLE_FILES.map((file, idx) => {
    const tokens = CORPUS_TOKENS[idx];
    const dl = tokens.length;
    const freqMap: Record<string, number> = {};
    for (const t of tokens) {
      freqMap[t] = (freqMap[t] ?? 0) + 1;
    }

    let score = 0;
    const matchedTerms: string[] = [];

    for (const term of queryTerms) {
      const tf = freqMap[term] ?? 0;
      if (tf === 0) continue;
      matchedTerms.push(term);
      const df = docFreq[term] ?? 0;
      const idf = Math.log(1 + (N_DOCS - df + 0.5) / (df + 0.5));
      const num = tf * (k1 + 1);
      const den = tf + k1 * (1 - b + (b * dl) / AVG_DOC_LEN);
      score += idf * (num / den);
    }

    return {
      file,
      score: Number(score.toFixed(3)),
      matchedTerms,
      rank: 0,
    };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item, i) => ({ ...item, rank: i + 1 }));

  return scored;
}
