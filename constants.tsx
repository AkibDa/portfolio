import {
  FeaturedProject,
  Project,
  SkillCategory,
  ExperienceItem,
  EducationItem,
  CertificationItem,
} from './types';

export const PERSONAL_INFO = {
  name: 'Sk Akib Ahammed',
  role: 'AI Engineer',
  status: 'Open to AI Engineer internships · B.Tech CSE, expected July 2028',
  tagline:
    'I build multi-agent systems and code search tools in Python, and measure how they perform.',
  location: 'Kolkata, India',
  email: 'ahammedskakib@gmail.com',
  linkedin: 'https://www.linkedin.com/in/skakibahammed',
  github: 'https://github.com/AkibDa',
  resume: '/Sk_Akib_Ahammed_Resume_Public.pdf',
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'contrib',
    title: 'Contrib',
    subtitle: 'Open-source for open-source',
    problem:
      'Open-source contributors spend significant time locating the right source files behind a GitHub issue before they can write a fix.',
    approach: [
      'Code-aware BM25 search engine built on SQLite FTS5',
      'Repository indexing and caching for code search and Q&A with file citations',
      'Backend for issue analysis with optional LLM-generated patch recommendations',
      'Custom evaluation tooling to compare search configurations',
    ],
    result:
      '77.8% Hit@5 and 0.631 MRR across 18 issue-to-file queries on the development set.',
    metrics: [
      { value: '77.8%', label: 'Hit@5', qualifier: '18 queries · development set' },
      { value: '0.631', label: 'MRR', qualifier: '18 queries · development set' },
    ],
    tags: ['Python', 'SQLite FTS5', 'FastAPI', 'BM25', 'LlamaIndex', 'ChromaDB'],
    link: 'https://github.com/AkibDa/Contrib',
    diagramAlt:
      'Contrib architecture diagram showing GitHub repository ingestion into SQLite FTS5 BM25 and vector indices, issue parsing, candidate retrieval, multi-factor reranking, and optional LLM reasoning with file citations.',
  },
  {
    id: 'orca',
    title: 'ORCA',
    subtitle: 'Marine ecosystem reasoning with collaborative agents',
    problem:
      'Multi-agent pipelines that run specialised agents serially accumulate high latency, limiting responsiveness for complex marine ecosystem queries.',
    approach: [
      'Dependency-driven orchestration of 9 specialised agents with parallel tiers and per-agent tracing',
      'FastAPI server with Qwen-powered query routing and response generation',
      'MLX KV/prefix caching to reuse system-prompt states',
    ],
    result:
      '52.54% lower median latency and 53.69% lower p95 latency than serial scheduling (30 requests per configuration, synthetic agents).',
    metrics: [
      {
        value: '52.54%',
        label: 'lower median latency',
        qualifier: 'vs serial · 30 requests/config · synthetic agents',
      },
      {
        value: '53.69%',
        label: 'lower p95 latency',
        qualifier: 'vs serial · 30 requests/config · synthetic agents',
      },
    ],
    tags: ['Python', 'FastAPI', 'Qwen', 'MLX', 'Multi-Agent Systems'],
    link: 'https://github.com/ORCA-Codenewbies/agent-orchestration',
    diagramAlt:
      'ORCA architecture diagram illustrating FastAPI query routing across dependency-driven parallel tiers of 9 specialised marine agents with MLX KV/prefix caching and per-agent tracing.',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    organization: 'Global Dream Connect (GDC)',
    role: 'Associate, AI Development Department',
    period: 'June 2026 to September 2026',
    highlights: [
      'Built a Python web scraper with intent-driven link prioritisation and page classification',
      'Designed pipelines for entity extraction, source attribution and deduplication',
      'Added error handling with caching and browser-based fallbacks',
      'Validated scraping logic against local test fixtures and fixed link-discovery issues',
    ],
  },
];

export const OTHER_PROJECTS: Project[] = [
  {
    title: 'CodeGenesis',
    description:
      'Autonomous multi-agent software development system powered by LangGraph orchestration.',
    tags: ['Python', 'LangGraph', 'OpenAI', 'Anthropic'],
    achievements: [
      'Graph-based agent orchestration simulating full SDLC lifecycle',
      'Self-correcting debug-test-fix agent loops',
      'Dynamic LLM routing across agent stages',
    ],
    link: 'https://github.com/AkibDa/Code_Genesis',
  },
  {
    title: 'GreenPlate',
    description:
      'AI-assisted food management backend built with FastAPI and Gemini.',
    tags: ['FastAPI', 'Firebase', 'Google Gemini', 'Docker'],
    achievements: [
      'Role-based access control for multi-stall operations',
      'LLM-powered menu data extraction using Gemini',
      'Dockerized backend architecture',
    ],
    link: 'https://github.com/GreenPlateByCodeNewbies/backend',
  },
  {
    title: 'Face Recognition Attendance System',
    description:
      'Computer vision-based attendance automation backend with real-time processing.',
    tags: ['Flask', 'OpenCV', 'MongoDB', 'Python'],
    achievements: [
      'Face embedding and similarity matching pipeline',
      'RESTful APIs for real-time image inference',
      'Optimized backend handling concurrent image uploads',
    ],
    link: 'https://github.com/sup-vision/Recognition',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Languages',
    skills: ['Python', 'Java', 'SQL', 'C'],
  },
  {
    title: 'LLM and agents',
    skills: ['LangGraph', 'LangChain', 'LlamaIndex', 'CrewAI'],
  },
  {
    title: 'LLM and inference',
    skills: ['Qwen', 'MLX', 'KV/prefix caching'],
  },
  {
    title: 'ML',
    skills: [
      'scikit-learn',
      'TensorFlow',
      'NumPy',
      'Pandas',
      'model evaluation',
      'Feature engineering',
      'Neural networks',
      'Data preprocessing',
    ],
  },
  {
    title: 'Retrieval and data',
    skills: ['BM25', 'Web scraping', 'Entity extraction', 'Deduplication'],
  },
  {
    title: 'Backend and tools',
    skills: [
      'FastAPI',
      'Flask',
      'SQLite FTS5',
      'Docker',
      'Git',
      'GitHub',
      'Jupyter Notebook',
      'Google Colab',
      'VS Code',
      'PyCharm',
    ],
  },
];

export const EDUCATION: EducationItem = {
  degree: 'B.Tech in Computer Science and Engineering',
  institution: 'Techno International Newtown (MAKAUT)',
  location: 'Kolkata',
  expected: 'July 2028',
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    issuer: 'IBM',
    title: 'Generative AI Fundamentals Specialization',
    platform: 'Coursera',
    date: 'December 2025',
  },
  {
    issuer: 'Kaggle × Google',
    title: '5-Day AI Agents Intensive Course',
    date: 'December 2025',
  },
  {
    issuer: 'AWS',
    title: 'Essentials of Prompt Engineering',
    date: 'July 2025',
  },
  {
    issuer: 'Microsoft',
    title: 'AI and Machine Learning Algorithms and Techniques',
    date: 'July 2025',
  },
  {
    issuer: 'Microsoft',
    title: 'Foundations of AI and Machine Learning',
    date: 'May 2025',
  },
];
