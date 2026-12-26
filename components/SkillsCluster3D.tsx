import React, { useMemo, useRef, useState } from 'react';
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
 * Distributes skill pills cleanly across a wide ellipsoid ring so labels
 * stay readable with minimal/no overlap in both light and dark themes.
 */
function layoutSkillsEllipsoid(count: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const yNorm = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0.14, 1 - yNorm * yNorm * 0.78));
    const theta = golden * i;
    pts.push([
      Math.cos(theta) * r * 4.25,
      yNorm * 2.15,
      Math.sin(theta) * r * 1.4,
    ]);
  }
  return pts;
}

const ClusterScene: React.FC<{
  items: ClusterItem[];
  isInteracting: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
}> = ({ items, isInteracting, labelRefs }) => {
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (groupRef.current && !isInteracting) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.1;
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
          .applyMatrix4(groupRef.current.matrixWorld)
          .project(camera);

        if (tempVec.z > 1) {
          el.style.visibility = 'hidden';
          continue;
        }
        const sx = (tempVec.x * 0.5 + 0.5) * w;
        const sy = (-tempVec.y * 0.5 + 0.5) * h;
        const depth = THREE.MathUtils.clamp((1 - tempVec.z) * 1.5, 0.65, 1.0);
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = depth.toFixed(2);
        el.style.zIndex = String(Math.round((1 - tempVec.z) * 100));
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 5, 6]} intensity={1.0} />
      <group ref={groupRef} />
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
  const labelRefs = useRef<Record<string, HTMLElement | null>>({});
  const accent = isDarkMode ? '#8B93FF' : '#4338CA';

  const items = useMemo<ClusterItem[]>(() => {
    const positions = layoutSkillsEllipsoid(skills.length);
    return skills.map((s, i) => ({ ...s, position: positions[i] }));
  }, [skills]);

  return (
    <div
      data-robot-avoid="true"
      className="relative w-full h-[390px] rounded-xl border border-border bg-bg overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 9.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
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
          isInteracting={isInteracting}
          labelRefs={labelRefs}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          onStart={() => setIsInteracting(true)}
          onEnd={() => setIsInteracting(false)}
        />
      </Canvas>

      {/* Native DOM skill pills projected from 3D (zero drei <Html> portals) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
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
                onClick={() => onSelect(item.name)}
                className="pointer-events-auto absolute top-0 left-0 whitespace-nowrap inline-flex items-center gap-1.5 font-mono text-[10px] leading-none px-2 py-1 rounded-md border shadow-sm transition-colors cursor-pointer will-change-transform"
                style={{
                  visibility: 'hidden',
                  backgroundColor: isSelected ? accent : 'var(--surface)',
                  color: isSelected ? 'var(--accent-fg)' : 'var(--text)',
                  borderColor: isSelected ? accent : 'var(--border)',
                }}
              >
                <SkillIcon name={item.name} size={11} />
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
              className="absolute top-0 left-0 whitespace-nowrap inline-flex items-center gap-1 font-mono text-[9.5px] leading-none px-1.5 py-0.5 rounded border select-none will-change-transform"
              style={{
                visibility: 'hidden',
                backgroundColor: 'var(--bg)',
                color: 'var(--muted)',
                borderColor: 'var(--border)',
              }}
            >
              <SkillIcon name={item.name} size={10} />
              <span>{item.name}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default SkillsCluster3D;
