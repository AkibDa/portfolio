import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { Play } from 'lucide-react';
import {
  ORCA_NODES,
  ORCA_NODE_MAP,
  ORCA_EDGES,
  ORCA_DOMAIN_AGENT_COUNT,
  ORCA_RULE_STEP_COUNT,
  type OrcaNode,
} from '../data/orcaGraph';

interface OrcaGraph3DProps {
  isDarkMode: boolean;
  onWebGLFail?: () => void;
}

const TIER_STEP_SECONDS = 0.68;
const TOTAL_RUN_SECONDS = TIER_STEP_SECONDS * 5 + 0.5;
const AUTO_YAW_MAX = 0.13; // ~7.5° gentle sway, preserving left-to-right labels without clipping

interface SceneColors {
  accent: string;
  accentBright: string;
  agent: string;
  agentEmissive: string;
  rule: string;
  ruleEmissive: string;
  edgeIdle: string;
  edgeActive: string;
  labelText: string;
}

function getColors(isDark: boolean): SceneColors {
  return isDark
    ? {
        accent: '#8B93FF',
        accentBright: '#B8BEFF',
        agent: '#7B85A8',
        agentEmissive: '#4C56A8',
        rule: '#8B93FF',
        ruleEmissive: '#6D76F0',
        edgeIdle: '#5B6480',
        edgeActive: '#B8BEFF',
        labelText: '#E8EAF0',
      }
    : {
        accent: '#4338CA',
        accentBright: '#6366F1',
        agent: '#64748B',
        agentEmissive: '#4338CA',
        rule: '#4F46E5',
        ruleEmissive: '#4338CA',
        edgeIdle: '#94A3B8',
        edgeActive: '#4338CA',
        labelText: '#14161C',
      };
}

interface NodeMeshProps {
  node: OrcaNode;
  position: [number, number, number];
  colors: SceneColors;
  isSelected: boolean;
  isConnected: boolean;
  activeTierRef: React.MutableRefObject<number | null>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const NodeMesh: React.FC<NodeMeshProps> = ({
  node,
  position,
  colors,
  isSelected,
  isConnected,
  activeTierRef,
  onSelect,
  onHover,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const isRule = node.kind === 'rule';

  useFrame(() => {
    const isFiring = activeTierRef.current === node.tier;
    const targetScale = isFiring ? 1.28 : isSelected ? 1.16 : 1.0;

    if (meshRef.current) {
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.18
      );
      if (isRule) {
        meshRef.current.rotation.y += isFiring ? 0.032 : 0.009;
      }
    }

    if (glowRef.current) {
      const gScale = isFiring ? 1.55 : isSelected ? 1.32 : 1.05;
      glowRef.current.scale.lerp(
        new THREE.Vector3(gScale, gScale, gScale),
        0.16
      );
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= isFiring ? 0.028 : 0.007;
    }

    if (matRef.current) {
      const targetEmissive = isFiring
        ? 1.25
        : isSelected
          ? 0.85
          : isConnected
            ? 0.62
            : isRule
              ? 0.52
              : 0.36;
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        0.18
      );
    }

    if (glowMatRef.current) {
      const targetOpacity = isFiring
        ? 0.36
        : isSelected
          ? 0.28
          : isConnected
            ? 0.18
            : isRule
              ? 0.16
              : 0.1;
      glowMatRef.current.opacity = THREE.MathUtils.lerp(
        glowMatRef.current.opacity,
        targetOpacity,
        0.16
      );
    }
  });

  const highlighted = isSelected || isConnected;
  const baseColor = isSelected
    ? colors.accentBright
    : isConnected
      ? colors.accent
      : isRule
        ? colors.rule
        : colors.agent;

  const emissiveColor = highlighted
    ? colors.accent
    : isRule
      ? colors.ruleEmissive
      : colors.agentEmissive;

  return (
    <group position={position}>
      <mesh ref={glowRef} raycast={() => null}>
        <sphereGeometry args={[isRule ? 0.42 : 0.34, 16, 16]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color={colors.accent}
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>

      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(node.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = '';
        }}
      >
        {isRule ? (
          <octahedronGeometry args={[0.26, 0]} />
        ) : (
          <sphereGeometry args={[0.19, 24, 24]} />
        )}
        <meshStandardMaterial
          ref={matRef}
          color={baseColor}
          emissive={emissiveColor}
          emissiveIntensity={isRule ? 0.52 : 0.36}
          roughness={isRule ? 0.28 : 0.38}
          metalness={isRule ? 0.4 : 0.22}
        />
      </mesh>

      {isRule && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <torusGeometry args={[0.38, 0.016, 8, 32]} />
          <meshBasicMaterial color={colors.accentBright} transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
};

interface GraphSceneProps {
  isMobile: boolean;
  colors: SceneColors;
  selectedId: string;
  hoveredId: string | null;
  runNonce: number;
  isInteracting: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onRunEnd: () => void;
  onInteractionChange: (active: boolean) => void;
}

const GraphScene: React.FC<GraphSceneProps> = ({
  isMobile,
  colors,
  selectedId,
  hoveredId,
  runNonce,
  isInteracting,
  labelRefs,
  onSelect,
  onHover,
  onRunEnd,
  onInteractionChange,
}) => {
  const { camera, size } = useThree();
  const focusId = hoveredId ?? selectedId;
  const rootRef = useRef<THREE.Group>(null);
  const activeTierRef = useRef<number | null>(null);
  const runStartRef = useRef<number | null>(null);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastRunRef = useRef<number>(0);
  const swayTimeRef = useRef<number>(0);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const connectedSet = useMemo(() => {
    const s = new Set<string>();
    const node = ORCA_NODE_MAP[focusId];
    if (!node) return s;
    node.dependsOn.forEach((d) => s.add(d));
    ORCA_EDGES.forEach((e) => {
      if (e.from === focusId) s.add(e.to);
    });
    return s;
  }, [focusId]);

  useEffect(() => {
    if (runNonce > 0 && runNonce !== lastRunRef.current) {
      lastRunRef.current = runNonce;
      runStartRef.current = performance.now();
    }
  }, [runNonce]);

  useFrame((_, delta) => {
    // Gentle limited-angle auto-rotation; pauses while visitor drags or hovers
    if (rootRef.current && !isInteracting && !hoveredId) {
      swayTimeRef.current += Math.min(delta, 0.05);
      rootRef.current.rotation.y = Math.sin(swayTimeRef.current * 0.45) * AUTO_YAW_MAX;
    }

    // Project 3D node positions to native DOM overlay labels (zero drei <Html> portals)
    if (rootRef.current) {
      rootRef.current.updateMatrixWorld();
      const w = size.width;
      const h = size.height;
      for (let i = 0; i < ORCA_NODES.length; i++) {
        const node = ORCA_NODES[i];
        const el = labelRefs.current[node.id];
        if (!el) continue;
        const pos = isMobile ? node.mobilePosition : node.position;
        const isRule = node.kind === 'rule';
        const yOffset = isMobile
          ? isRule
            ? -0.42
            : -0.34
          : isRule
            ? -0.45
            : -0.33;
        tempVec.set(pos[0], pos[1] + yOffset, pos[2]);
        tempVec.applyMatrix4(rootRef.current.matrixWorld);
        tempVec.project(camera);

        if (tempVec.z > 1) {
          el.style.visibility = 'hidden';
          continue;
        }
        const sx = (tempVec.x * 0.5 + 0.5) * w;
        const sy = (-tempVec.y * 0.5 + 0.5) * h;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.zIndex = String(Math.round((1 - tempVec.z) * 100));
      }
    }

    // Run query pulse animation
    if (runStartRef.current === null) {
      activeTierRef.current = null;
      pulseRefs.current.forEach((m) => {
        if (m) m.visible = false;
      });
      return;
    }

    const elapsed = (performance.now() - runStartRef.current) / 1000;
    if (elapsed >= TOTAL_RUN_SECONDS) {
      runStartRef.current = null;
      activeTierRef.current = null;
      pulseRefs.current.forEach((m) => {
        if (m) m.visible = false;
      });
      onRunEnd();
      return;
    }

    const tier = Math.min(5, Math.floor(elapsed / TIER_STEP_SECONDS) + 1);
    activeTierRef.current = tier;

    ORCA_EDGES.forEach((edge, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const toTier = ORCA_NODE_MAP[edge.to].tier;
      const edgeStart = (toTier - 2) * TIER_STEP_SECONDS + TIER_STEP_SECONDS * 0.2;
      const progress = (elapsed - edgeStart) / (TIER_STEP_SECONDS * 0.8);

      if (progress >= 0 && progress <= 1) {
        const fromNode = ORCA_NODE_MAP[edge.from];
        const toNode = ORCA_NODE_MAP[edge.to];
        const from = isMobile ? fromNode.mobilePosition : fromNode.position;
        const to = isMobile ? toNode.mobilePosition : toNode.position;
        mesh.position.set(
          from[0] + (to[0] - from[0]) * progress,
          from[1] + (to[1] - from[1]) * progress,
          from[2] + (to[2] - from[2]) * progress
        );
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    });
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[5, 6, 7]} intensity={1.35} />
      <directionalLight position={[-5, -2, 4]} intensity={0.6} color={colors.accent} />

      <group ref={rootRef}>
        {ORCA_EDGES.map((edge) => {
          const fromNode = ORCA_NODE_MAP[edge.from];
          const toNode = ORCA_NODE_MAP[edge.to];
          const from = isMobile ? fromNode.mobilePosition : fromNode.position;
          const to = isMobile ? toNode.mobilePosition : toNode.position;
          const isHighlighted = edge.from === focusId || edge.to === focusId;
          return (
            <Line
              key={`${edge.from}-${edge.to}`}
              points={[from, to]}
              color={isHighlighted ? colors.edgeActive : colors.edgeIdle}
              lineWidth={isHighlighted ? 2.2 : 1.3}
              transparent
              opacity={isHighlighted ? 1 : 0.68}
            />
          );
        })}

        {ORCA_EDGES.map((edge, idx) => (
          <mesh
            key={`pulse-${edge.from}-${edge.to}`}
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshBasicMaterial color={colors.accentBright} />
          </mesh>
        ))}

        {ORCA_NODES.map((node) => (
          <NodeMesh
            key={node.id}
            node={node}
            position={isMobile ? node.mobilePosition : node.position}
            colors={colors}
            isSelected={focusId === node.id}
            isConnected={connectedSet.has(node.id)}
            activeTierRef={activeTierRef}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.72}
        minAzimuthAngle={-Math.PI * 0.35}
        maxAzimuthAngle={Math.PI * 0.35}
        onStart={() => onInteractionChange(true)}
        onEnd={() => onInteractionChange(false)}
      />
    </>
  );
};

const OrcaGraph3D: React.FC<OrcaGraph3DProps> = ({ isDarkMode, onWebGLFail }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLElement | null>>({});
  const autoPlayedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  const [selectedId, setSelectedId] = useState<string>('safety_rules');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [runNonce, setRunNonce] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const colors = useMemo(() => getColors(isDarkMode), [isDarkMode]);
  const focusId = hoveredId ?? selectedId;
  const activeNode = ORCA_NODE_MAP[focusId] ?? ORCA_NODES[0];

  const connectedSet = useMemo(() => {
    const s = new Set<string>();
    const node = ORCA_NODE_MAP[focusId];
    if (!node) return s;
    node.dependsOn.forEach((d) => s.add(d));
    ORCA_EDGES.forEach((e) => {
      if (e.from === focusId) s.add(e.to);
    });
    return s;
  }, [focusId]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsVisible(entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (autoPlayedRef.current || !isVisible) return;
    const t = window.setTimeout(() => {
      autoPlayedRef.current = true;
      setIsRunning(true);
      setRunNonce((n) => n + 1);
    }, 450);
    return () => window.clearTimeout(t);
  }, [isVisible]);

  const handleRunQuery = () => {
    if (isRunning) return;
    setIsRunning(true);
    setRunNonce((n) => n + 1);
  };

  return (
    <div
      ref={containerRef}
      className="bg-surface border border-border rounded-xl p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted font-medium">
            ORCA execution graph
          </h2>
          <p className="font-mono text-[11px] text-muted">
            {ORCA_DOMAIN_AGENT_COUNT} agents · {ORCA_RULE_STEP_COUNT} rule steps · drag to rotate
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunQuery}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 md:px-3 py-2 md:py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity shrink-0"
        >
          <Play size={12} aria-hidden="true" />
          {isRunning ? 'Running…' : 'Run query'}
        </button>
      </div>

      {/* 3D Canvas — top-to-bottom on mobile (h-[440px]), left-to-right on desktop (h-[350px]) */}
      <div
        className="w-full h-[440px] md:h-[350px] rounded-lg border border-border bg-bg overflow-hidden relative cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      >
        {/* Desktop left-to-right tier strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex absolute top-2 inset-x-0 z-20 items-center font-mono text-[11px] font-semibold tracking-wider text-muted px-2"
        >
          <span className="absolute left-[14%] -translate-x-1/2">T1</span>
          <span className="absolute left-[36%] -translate-x-1/2">T2</span>
          <span className="absolute left-[54%] -translate-x-1/2">T3</span>
          <span className="absolute left-[68%] -translate-x-1/2">T4</span>
          <span className="absolute left-[84%] -translate-x-1/2">T5</span>
        </div>

        {/* Mobile top-to-bottom tier markers */}
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute left-2 inset-y-0 z-20 font-mono text-[11px] font-semibold text-muted"
        >
          <span className="absolute top-[6%]">T1</span>
          <span className="absolute top-[37%]">T2</span>
          <span className="absolute top-[65%]">T3/4</span>
          <span className="absolute top-[83%]">T5</span>
        </div>

        <Canvas
          key={isMobile ? 'orca-mobile' : 'orca-desktop'}
          frameloop={isVisible ? 'always' : 'demand'}
          dpr={[1, 1.5]}
          camera={{
            position: isMobile ? [0, 0.05, 10.8] : [0, 0.05, 11.3],
            fov: isMobile ? 42 : 36,
          }}
          gl={{ antialias: true, alpha: true }}
          style={{ touchAction: 'pan-y' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.style.touchAction = 'pan-y';
            const onLost = (e: Event) => {
              if (!containerRef.current || !canvas.isConnected) return;
              e.preventDefault();
              onWebGLFail?.();
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
          }}
        >
          <GraphScene
            isMobile={isMobile}
            colors={colors}
            selectedId={selectedId}
            hoveredId={hoveredId}
            runNonce={runNonce}
            isInteracting={isInteracting}
            labelRefs={labelRefs}
            onSelect={setSelectedId}
            onHover={setHoveredId}
            onRunEnd={() => setIsRunning(false)}
            onInteractionChange={setIsInteracting}
          />
        </Canvas>

        {/* Native DOM overlay labels projected from 3D (completely eliminates drei <Html> removeChild bug) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {ORCA_NODES.map((node) => {
            const isSelected = focusId === node.id;
            const isConnected = connectedSet.has(node.id);
            const isRule = node.kind === 'rule';
            const highlighted = isSelected || isConnected;

            return (
              <button
                key={node.id}
                ref={(el) => {
                  labelRefs.current[node.id] = el;
                }}
                type="button"
                onClick={() => setSelectedId(node.id)}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="pointer-events-auto absolute top-0 left-0 whitespace-nowrap px-1.5 py-[2px] rounded font-mono text-[11px] md:text-[10px] leading-tight border transition-colors cursor-pointer select-none shadow-sm will-change-transform"
                style={{
                  visibility: 'hidden',
                  backgroundColor: isSelected ? colors.accent : 'var(--surface)',
                  color: isSelected
                    ? 'var(--accent-fg)'
                    : isConnected
                      ? colors.accent
                      : colors.labelText,
                  borderColor: highlighted
                    ? colors.accent
                    : isRule
                      ? colors.accent
                      : 'var(--border)',
                }}
              >
                {node.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inspected node card */}
      <div
        data-robot-avoid="true"
        className="p-3 rounded-lg bg-bg border border-border text-xs space-y-1"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono font-semibold text-ink">
            {activeNode.label}
          </span>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-border bg-surface text-muted">
            {activeNode.kind === 'rule' ? 'Rule engine' : 'Domain agent'} · Tier{' '}
            {activeNode.tier}
          </span>
        </div>
        <p className="text-muted leading-relaxed">{activeNode.description}</p>
        <p className="font-mono text-[11px] text-muted">
          Depends on:{' '}
          <span className="text-ink">
            {activeNode.dependsOn.length
              ? activeNode.dependsOn.join(', ')
              : 'none'}
          </span>
        </p>
        {activeNode.note && (
          <p className="font-mono text-[11px] text-accent">{activeNode.note}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
        <span>Sphere: agent · Diamond + ring: rule engine</span>
        <span>Illustration, not benchmark data</span>
      </div>
    </div>
  );
};

export default OrcaGraph3D;
