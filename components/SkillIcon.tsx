import React from 'react';
import {
  siPython,
  siOpenjdk,
  siC,
  siLangchain,
  siLanggraph,
  siCrewai,
  siQwen,
  siScikitlearn,
  siTensorflow,
  siNumpy,
  siPandas,
  siFastapi,
  siFlask,
  siSqlite,
  siDocker,
  siGit,
  siGithub,
  siJupyter,
  siGooglecolab,
  siPycharm,
  type SimpleIcon,
} from 'simple-icons';
import {
  BarChart3,
  Brain,
  Code2,
  Cpu,
  Database,
  Filter,
  Globe,
  Layers,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';

/**
 * Maps skill names to official brand icons from `simple-icons`.
 * Never draws or invents logos — concepts/tools without a simple-icons glyph
 * use a neutral Lucide icon.
 */
const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  Python: siPython,
  Java: siOpenjdk,
  C: siC,
  LangChain: siLangchain,
  LangGraph: siLanggraph,
  CrewAI: siCrewai,
  Qwen: siQwen,
  'scikit-learn': siScikitlearn,
  TensorFlow: siTensorflow,
  NumPy: siNumpy,
  Pandas: siPandas,
  FastAPI: siFastapi,
  Flask: siFlask,
  'SQLite FTS5': siSqlite,
  Docker: siDocker,
  Git: siGit,
  GitHub: siGithub,
  'Jupyter Notebook': siJupyter,
  'Google Colab': siGooglecolab,
  PyCharm: siPycharm,
};

const NEUTRAL_ICON_MAP: Record<string, React.FC<{ size?: number; className?: string; 'aria-hidden'?: boolean }>> = {
  SQL: Database,
  LlamaIndex: Layers,
  MLX: Cpu,
  'KV/prefix caching': ZapIconFallback,
  'model evaluation': BarChart3,
  'Feature engineering': SlidersHorizontal,
  'Neural networks': Brain,
  'Data preprocessing': Sparkles,
  BM25: Search,
  'Web scraping': Globe,
  'Entity extraction': Tag,
  Deduplication: Filter,
  'VS Code': Code2,
};

function ZapIconFallback({
  size = 14,
  className,
}: {
  size?: number;
  className?: string;
  'aria-hidden'?: boolean;
}) {
  return <Cpu size={size} className={className} aria-hidden={true} />;
}

interface SkillIconProps {
  name: string;
  size?: number;
  className?: string;
}

const SkillIcon: React.FC<SkillIconProps> = ({
  name,
  size = 14,
  className = '',
}) => {
  const brand = SIMPLE_ICON_MAP[name];
  if (brand) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        role="img"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path d={brand.path} />
      </svg>
    );
  }

  const Neutral = NEUTRAL_ICON_MAP[name] ?? Code2;
  return <Neutral size={size} className={`shrink-0 ${className}`} aria-hidden={true} />;
};

export default SkillIcon;
