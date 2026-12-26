export interface SkillReference {
  id: string;
  label: string;
  href: string;
  kind: 'Featured' | 'Experience' | 'Project';
}

/**
 * Strict mapping verified only from this portfolio's content and inspected repos.
 * Skills with an empty array have no direct match listed and are rendered non-clickable.
 */
export const SKILL_LINKS: Record<string, SkillReference[]> = {
  // Languages
  Python: [
    { id: 'contrib', label: 'Contrib', href: '#project-contrib', kind: 'Featured' },
    { id: 'orca', label: 'ORCA', href: '#project-orca', kind: 'Featured' },
    { id: 'gdc', label: 'Global Dream Connect', href: '#experience', kind: 'Experience' },
    { id: 'codegenesis', label: 'CodeGenesis', href: '#other-projects', kind: 'Project' },
    { id: 'face-rec', label: 'Face Recognition Attendance System', href: '#other-projects', kind: 'Project' },
  ],
  Java: [],
  SQL: [
    { id: 'contrib', label: 'Contrib (SQLite FTS5)', href: '#project-contrib', kind: 'Featured' },
  ],
  C: [],

  // LLM and agents
  LangGraph: [
    { id: 'codegenesis', label: 'CodeGenesis', href: '#other-projects', kind: 'Project' },
  ],
  LangChain: [],
  LlamaIndex: [
    { id: 'contrib', label: 'Contrib', href: '#project-contrib', kind: 'Featured' },
  ],
  CrewAI: [],

  // LLM and inference
  Qwen: [
    { id: 'orca', label: 'ORCA', href: '#project-orca', kind: 'Featured' },
  ],
  MLX: [
    { id: 'orca', label: 'ORCA (KV/prefix caching)', href: '#project-orca', kind: 'Featured' },
  ],
  'KV/prefix caching': [
    { id: 'orca', label: 'ORCA', href: '#project-orca', kind: 'Featured' },
  ],

  // ML
  'scikit-learn': [],
  TensorFlow: [
    { id: 'orca', label: 'ORCA (Keras/LSTM productivity model)', href: '#project-orca', kind: 'Featured' },
  ],
  NumPy: [
    { id: 'contrib', label: 'Contrib (sqlite_vec.py)', href: '#project-contrib', kind: 'Featured' },
  ],
  Pandas: [],
  'model evaluation': [
    { id: 'contrib', label: 'Contrib (eval_retrieval.py)', href: '#project-contrib', kind: 'Featured' },
  ],
  'Feature engineering': [],
  'Neural networks': [
    { id: 'orca', label: 'ORCA (LSTM fish productivity model)', href: '#project-orca', kind: 'Featured' },
  ],
  'Data preprocessing': [],

  // Retrieval and data
  BM25: [
    { id: 'contrib', label: 'Contrib (fts5_bm25.py)', href: '#project-contrib', kind: 'Featured' },
  ],
  'Web scraping': [
    { id: 'gdc', label: 'Global Dream Connect', href: '#experience', kind: 'Experience' },
  ],
  'Entity extraction': [
    { id: 'gdc', label: 'Global Dream Connect', href: '#experience', kind: 'Experience' },
    { id: 'contrib', label: 'Contrib (issue_parser.py)', href: '#project-contrib', kind: 'Featured' },
  ],
  Deduplication: [
    { id: 'gdc', label: 'Global Dream Connect', href: '#experience', kind: 'Experience' },
  ],

  // Backend and tools
  FastAPI: [
    { id: 'contrib', label: 'Contrib', href: '#project-contrib', kind: 'Featured' },
    { id: 'orca', label: 'ORCA', href: '#project-orca', kind: 'Featured' },
    { id: 'greenplate', label: 'GreenPlate', href: '#other-projects', kind: 'Project' },
  ],
  Flask: [
    { id: 'face-rec', label: 'Face Recognition Attendance System', href: '#other-projects', kind: 'Project' },
  ],
  'SQLite FTS5': [
    { id: 'contrib', label: 'Contrib', href: '#project-contrib', kind: 'Featured' },
  ],
  Docker: [
    { id: 'greenplate', label: 'GreenPlate', href: '#other-projects', kind: 'Project' },
  ],
  Git: [
    { id: 'contrib', label: 'Contrib (git clone indexing)', href: '#project-contrib', kind: 'Featured' },
  ],
  GitHub: [
    { id: 'contrib', label: 'Contrib (GitHub repo/issue analysis)', href: '#project-contrib', kind: 'Featured' },
    { id: 'orca', label: 'ORCA', href: '#project-orca', kind: 'Featured' },
    { id: 'codegenesis', label: 'CodeGenesis', href: '#other-projects', kind: 'Project' },
    { id: 'greenplate', label: 'GreenPlate', href: '#other-projects', kind: 'Project' },
    { id: 'face-rec', label: 'Face Recognition Attendance System', href: '#other-projects', kind: 'Project' },
  ],
  'Jupyter Notebook': [],
  'Google Colab': [],
  'VS Code': [],
  PyCharm: [],
};
