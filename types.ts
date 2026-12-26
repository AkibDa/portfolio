export interface FeaturedMetric {
  value: string;
  label: string;
  qualifier: string;
}

export interface FeaturedProject {
  id: 'contrib' | 'orca';
  title: string;
  subtitle: string;
  problem: string;
  approach: string[];
  result: string;
  metrics: FeaturedMetric[];
  tags: string[];
  link: string;
  diagramAlt: string;
}

export interface Project {
  title: string;
  description: string;
  tags: string[];
  link: string;
  achievements: string[];
}

export interface ExperienceItem {
  organization: string;
  role: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  expected: string;
}

export interface CertificationItem {
  issuer: string;
  title: string;
  platform?: string;
  date: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}
