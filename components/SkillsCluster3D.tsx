import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import SkillIcon from './SkillIcon';

interface ClusterItem {
  name: string;
  hasMatch: boolean;
  position: [number, number, number];
}

interface SkillsCluster3DProps {
  skills: { name: string; hasMatch: boolean }[];
  selectedSkill: string | null;
  onSelect: (skill: string) => void;
  isDarkMode: boolean;
  onWebGLFail?: () => void;
}

/**
 * Distributes skill pills evenly in 3D:
 * - Desktop: wide ellipsoid for horizontal breathing room.
 * - Mobile: tall staggered 3-column cylinder (12 rows) so 11px labels spread
 *   vertically and horizontally with zero clipping and clean front readability.
 */
function layoutSkills(count: number, isMobile: boolean): [number, number, number][] {
  const pts: [number, number, number][] = [];
  if (isMobile) {
    const cols = 3;
    const rows = Math.ceil(count / cols);
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const yNorm = rows === 1 ? 0 : 1 - (row / (rows - 1)) * 2;
      // Stagger alternate rows by 60deg so neighboring rows sit in open gaps
      const angleOffset = row % 2 === 0 ? 0 : Math.PI / cols;
      const theta = (col / cols) * Math.PI * 2 + angleOffset;
      const rx = 1.48;
      const rz = 1.35;
      pts.push([Math.cos(theta) * rx, yNorm * 4.0, Math.sin(theta) * rz]);
    }
    return pts;
  }

  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const yNorm = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0.2, 1 - yNorm * yNorm * 0.7));
    const theta = golden * i;
    pts.push([
      Math.cos(theta) * r * 4.45,
      yNorm * 2.25,
      Math.sin(theta) * r * 1.5,
    ]);
  }
  return pts;
}

const ClusterScene: React.FC<{
  items: ClusterItem[];
  isMobile: boolean;
  isInteracting: boolean;
  selectedSkill: string | null;
  labelRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  onInteractionChange: (active: boolean) => void;
}> = ({
  items,
  isMobile,
  isInteracting,
  selectedSkill,
  labelRefs,
  onInteractionChange,
}) => {
  const { camera, size, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  // Re-assert touch-action: pan-y AFTER OrbitControls initializes so vertical page scroll always works
  useEffect(() => {
    const apply = () => {
      gl.domElement.style.touchAction = 'pan-y';
    };
    apply();
    const raf = requestAnimationFrame(apply);
    const t = window.setTimeout(apply, 120);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [gl, isMobile]);

  useFrame((_, delta) => {
    if (groupRef.current && !isInteracting) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * (isMobile ? 0.14 : 0.1);
    }

    if (groupRef.current) {
      groupRef.current.updateMatrixWorld();
      const w = size.width;
      const h = size.height;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const el = labelRefs.current[item.name];
        if (!el) continue;

        tempVec
          .set(item.position[0], item.position[1], item.position[2])
          .applyMatrix4(groupRef.current.matrixWorld);

        const worldZ = tempVec.z;
        tempVec.project(camera);

        if (tempVec.z > 1) {
          el.style.visibility = 'hidden';
          continue;
        }

        const halfW = el.offsetWidth / 2 || 40;
        const halfH = el.offsetHeight / 2 || 13;
        const rawX = (tempVec.x * 0.5 + 0.5) * w;
        const rawY = (-tempVec.y * 0.5 + 0.5) * h;

        // Keep labels strictly inside container edges so nothing clips on narrow phones
        const sx = Math.max(halfW + 6, Math.min(w - halfW - 6, rawX));
        const sy = Math.max(halfH + 6, Math.min(h - halfH - 6, rawY));

        // Normalized depth: 1 = closest to viewer, 0 = furthest back
        const maxR = isMobile ? 1.5 : 4.5;
        const zNorm = THREE.MathUtils.clamp((worldZ + maxR) / (maxR * 2), 0, 1);

        const isSelected = selectedSkill === item.name;
        // Linked skills stay clearly bright even on the back; unlinked skills stay dim
        let opacity: number;
        if (isSelected) {
          opacity = 1;
        } else if (item.hasMatch) {
          opacity = 0.8 + zNorm * 0.2;
        } else {
          opacity = 0.24 + zNorm * 0.24;
        }

        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(
          isSelected ? 400 : (item.hasMatch ? 150 : 0) + Math.round(zNorm * 100)
        );
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 5, 6]} intensity={1.0} />
      <group ref={groupRef} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={isMobile ? Math.PI * 0.49 : Math.PI * 0.25}
        maxPolarAngle={isMobile ? Math.PI * 0.51 : Math.PI * 0.75}
        onStart={() => onInteractionChange(true)}
        onEnd={() => onInteractionChange(false)}
      />
    </>
  );
};

const SkillsCluster3D: React.FC<SkillsCluster3DProps> = ({
  skills,
  selectedSkill,
  onSelect,
  isDarkMode,
  onWebGLFail,
}) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const labelRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const accent = isDarkMode ? '#8B93FF' : '#4338CA';
  const linkedBorder = isDarkMode
    ? 'rgba(139, 147, 255, 0.78)'
    : 'rgba(67, 56, 202, 0.62)';
  const linkedBg = isDarkMode ? '#181D2B' : '#FFFFFF';
  const linkedGlow = isDarkMode
    ? '0 0 0 1px rgba(139, 147, 255, 0.24), 0 4px 12px rgba(0, 0, 0, 0.3)'
    : '0 0 0 1px rgba(67, 56, 202, 0.14), 0 3px 10px rgba(15, 23, 42, 0.08)';
  const selectedGlow = isDarkMode
    ? '0 0 0 2px rgba(139, 147, 255, 0.45), 0 6px 18px rgba(139, 147, 255, 0.25)'
    : '0 0 0 2px rgba(67, 56, 202, 0.3), 0 6px 16px rgba(67, 56, 202, 0.2)';

  const items = useMemo<ClusterItem[]>(() => {
    const positions = layoutSkills(skills.length, isMobile);
    return skills.map((s, i) => ({ ...s, position: positions[i] }));
  }, [skills, isMobile]);

  return (
    <div
      data-robot-avoid="true"
      className="w-full rounded-xl border border-border bg-bg overflow-hidden"
    >
      {/* Dedicated caption bar above canvas so rotated pills never collide with helper text */}
      <div className="px-3 py-2 border-b border-border bg-surface/70 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
        <span className="md:hidden">Swipe sideways to rotate · tap highlighted skills</span>
        <span className="hidden md:inline">Drag to rotate · bright pills link to projects</span>
        <span className="text-[11px] text-muted/80">Linked: bright · Unlinked: dim</span>
      </div>

      {/* 3D stage */}
      <div
        data-skills-stage="true"
        className="relative w-full h-[610px] md:h-[400px] overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      >
        <Canvas
          key={isMobile ? 'skills-mobile' : 'skills-desktop'}
          frameloop={tabHidden ? 'demand' : 'always'}
          dpr={[1, 1.5]}
          camera={{
            position: isMobile ? [0, 0, 12.1] : [0, 0.1, 9.7],
            fov: isMobile ? 42 : 40,
          }}
          gl={{ antialias: true, alpha: true }}
          style={{ touchAction: 'pan-y' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.style.touchAction = 'pan-y';
            const onLost = (e: Event) => {
              if (!canvas.isConnected) return;
              e.preventDefault();
              onWebGLFail?.();
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
          }}
        >
          <ClusterScene
            items={items}
            isMobile={isMobile}
            isInteracting={isInteracting}
            selectedSkill={selectedSkill}
            labelRefs={labelRefs}
            onInteractionChange={setIsInteracting}
          />
        </Canvas>

        {/* Native DOM skill pills projected from 3D (linked bright, unlinked dim) */}
        <div
          data-skills-overlay="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {items.map((item) => {
            const isSelected = selectedSkill === item.name;
            if (item.hasMatch) {
              return (
                <button
                  key={item.name}
                  ref={(el) => {
                    labelRefs.current[item.name] = el;
                  }}
                  type="button"
                  data-robot-avoid="true"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(item.name)}
                  className="pointer-events-auto absolute top-0 left-0 whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold leading-none px-2 py-1 rounded-md border transition-colors cursor-pointer will-change-transform"
                  style={{
                    visibility: 'hidden',
                    backgroundColor: isSelected ? accent : linkedBg,
                    color: isSelected ? 'var(--accent-fg)' : 'var(--text)',
                    borderColor: isSelected ? accent : linkedBorder,
                    boxShadow: isSelected ? selectedGlow : linkedGlow,
                  }}
                >
                  <SkillIcon name={item.name} size={12} />
                  <span>{item.name}</span>
                </button>
              );
            }

            return (
              <span
                key={item.name}
                ref={(el) => {
                  labelRefs.current[item.name] = el;
                }}
                className="absolute top-0 left-0 whitespace-nowrap inline-flex items-center gap-1 font-mono text-[11px] font-normal leading-none px-1.5 py-0.5 rounded border select-none will-change-transform"
                style={{
                  visibility: 'hidden',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--muted)',
                  borderColor: 'var(--border)',
                }}
              >
                <SkillIcon name={item.name} size={11} />
                <span>{item.name}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SkillsCluster3D;
