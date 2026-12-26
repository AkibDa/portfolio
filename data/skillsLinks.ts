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
  LangGraph: [
    { id: 'codegenesis', label: 'CodeGenesis', href: '#other-projects', kind: 'Project' },
  ],
  LangChain: [],
  LlamaIndex: [
    { id: 'contrib', label: 'Contrib', href: '#project-contrib', kind: 'Featured' },
  ],
  CrewAI: [],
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
};
