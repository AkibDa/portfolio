export type OrcaNodeKind = 'agent' | 'rule';

export interface OrcaNode {
  id: string;
  label: string;
  kind: OrcaNodeKind;
  tier: number;
  source: string;
  description: string;
  dependsOn: string[];
  note?: string;
  /** Layout coordinates for the 3D scene (x: strict left-to-right tiers, y: vertical spread, z: gentle depth) */
  position: [number, number, number];
}

export interface OrcaEdge {
  from: string;
  to: string;
}

/**
 * Nodes and dependencies taken directly from:
 * - ORCA-Codenewbies/agent-orchestration/orchestrator/engine.py (AGENT_DEPENDENCIES)
 * - ORCA-Codenewbies/agent-orchestration/chat.py (registry)
 *
 * 9 domain agents (agents/<name>/agent.py) + 2 rule-engine steps (agents/rules/).
 */
export const ORCA_NODES: OrcaNode[] = [
  // Tier 1 — parallel domain agents (left column)
  {
    id: 'weather',
    label: 'weather',
    kind: 'agent',
    tier: 1,
    source: 'agents/weather/agent.py',
    description: 'Fetches marine weather forecasts and active warnings for the resolved location and time.',
    dependsOn: [],
    position: [-3.0, 1.64, -0.28],
  },
  {
    id: 'ocean',
    label: 'ocean',
    kind: 'agent',
    tier: 1,
    source: 'agents/ocean/agent.py',
    description: 'Predicts ocean conditions used by downstream safety, PFZ, and productivity agents.',
    dependsOn: [],
    position: [-3.0, 0.82, 0.34],
  },
  {
    id: 'ocean_state',
    label: 'ocean_state',
    kind: 'agent',
    tier: 1,
    source: 'agents/ocean_state/agent.py',
    description: 'Retrieves ocean-state signals such as wave height and sea-surface conditions.',
    dependsOn: [],
    position: [-3.0, 0.0, -0.34],
  },
  {
    id: 'tide',
    label: 'tide',
    kind: 'agent',
    tier: 1,
    source: 'agents/tide/agent.py',
    description: 'Provides tidal information for the target coastal location and time window.',
    dependsOn: [],
    position: [-3.0, -0.82, 0.3],
  },
  {
    id: 'geospatial',
    label: 'geospatial',
    kind: 'agent',
    tier: 1,
    source: 'agents/geospatial/agent.py',
    description: 'Runs algorithmic coastline, distance, grid, and restriction checks.',
    dependsOn: [],
    position: [-3.0, -1.64, -0.24],
  },

  // Tier 2 — parallel domain agents
  {
    id: 'pfz',
    label: 'pfz',
    kind: 'agent',
    tier: 2,
    source: 'agents/pfz/agent.py',
    description: 'Scores Potential Fishing Zones from ocean conditions.',
    dependsOn: ['ocean'],
    position: [-1.05, 1.05, -0.28],
  },
  {
    id: 'productivity',
    label: 'productivity',
    kind: 'agent',
    tier: 2,
    source: 'agents/productivity/agent.py',
    description: 'Estimates fish productivity using an LSTM model fed by ocean data.',
    dependsOn: ['ocean'],
    position: [-1.05, 0.0, 0.36],
  },
  {
    id: 'marine_safety',
    label: 'marine_safety',
    kind: 'agent',
    tier: 2,
    source: 'agents/marine_safety/agent.py',
    description: 'Checks cyclone, lightning, and marine hazard safety indicators.',
    dependsOn: ['weather', 'ocean'],
    position: [-1.05, -1.05, -0.22],
  },

  // Tier 3 — domain agent
  {
    id: 'risk',
    label: 'risk',
    kind: 'agent',
    tier: 3,
    source: 'agents/risk/agent.py',
    description: 'Provides a supplementary ML risk signal.',
    note: 'Marked deprecated in source docstring.',
    dependsOn: ['weather', 'ocean', 'geospatial'],
    position: [0.85, 0.8, 0.28],
  },

  // Tier 4 — rule engine (not a domain agent)
  {
    id: 'safety_rules',
    label: 'safety_rules',
    kind: 'rule',
    tier: 4,
    source: 'agents/rules/safety_agent.py',
    description: 'Rule-engine step that checks strict marine safety rules and clearance.',
    dependsOn: ['weather', 'ocean', 'geospatial', 'marine_safety'],
    position: [1.35, -0.82, -0.24],
  },

  // Tier 5 — rule engine synthesis
  {
    id: 'recommendation',
    label: 'recommendation',
    kind: 'rule',
    tier: 5,
    source: 'agents/rules/recommendation_agent.py',
    description: 'Rule-engine step that synthesises the final advisory and rationale.',
    dependsOn: [
      'weather',
      'ocean',
      'pfz',
      'productivity',
      'geospatial',
      'tide',
      'risk',
      'safety_rules',
    ],
    position: [3.0, 0.0, 0.0],
  },
];

export const ORCA_NODE_MAP: Record<string, OrcaNode> = Object.fromEntries(
  ORCA_NODES.map((node) => [node.id, node])
);

export const ORCA_EDGES: OrcaEdge[] = ORCA_NODES.flatMap((node) =>
  node.dependsOn.map((dep) => ({ from: dep, to: node.id }))
);

export const ORCA_DOMAIN_AGENT_COUNT = ORCA_NODES.filter((n) => n.kind === 'agent').length;
export const ORCA_RULE_STEP_COUNT = ORCA_NODES.filter((n) => n.kind === 'rule').length;
