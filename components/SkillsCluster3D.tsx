import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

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

function fibonacciSphere(count: number, radius: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push([
      Math.cos(theta) * r * radius,
      y * radius * 0.78,
      Math.sin(theta) * r * radius,
    ]);
  }
  return pts;
}

const ClusterScene: React.FC<{
  items: ClusterItem[];
  selectedSkill: string | null;
  onSelect: (skill: string) => void;
  isDarkMode: boolean;
  isInteracting: boolean;
}> = ({ items, selectedSkill, onSelect, isDarkMode, isInteracting }) => {
  const groupRef = useRef<THREE.Group>(null);
  const accent = isDarkMode ? '#8B93FF' : '#4338CA';

  useFrame((_, delta) => {
    if (groupRef.current && !isInteracting) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.14;
    }
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 6]} intensity={1.1} />

      <group ref={groupRef}>
        {items.map((item) => {
          const isSelected = selectedSkill === item.name;
          return (
            <group key={item.name} position={item.position}>
              <mesh
                onClick={
                  item.hasMatch
                    ? (e) => {
                        e.stopPropagation();
                        onSelect(item.name);
                      }
                    : undefined
                }
              >
                <sphereGeometry args={[isSelected ? 0.13 : item.hasMatch ? 0.095 : 0.065, 16, 16]} />
                <meshStandardMaterial
                  color={isSelected || item.hasMatch ? accent : isDarkMode ? '#4B5563' : '#94A3B8'}
                  emissive={item.hasMatch ? accent : '#000000'}
                  emissiveIntensity={isSelected ? 0.9 : item.hasMatch ? 0.35 : 0}
                />
              </mesh>
              <Html center position={[0, -0.22, 0]} occlude={false}>
                {item.hasMatch ? (
                  <button
                    type="button"
                    onClick={() => onSelect(item.name)}
                    className="whitespace-nowrap font-mono text-[10px] px-1.5 py-0.5 rounded border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? accent : 'var(--surface)',
                      color: isSelected ? 'var(--accent-fg)' : 'var(--text)',
                      borderColor: isSelected ? accent : 'var(--border)',
                    }}
                  >
                    {item.name}
                  </button>
                ) : (
                  <span
                    className="whitespace-nowrap font-mono text-[9.5px] px-1 py-0.5 rounded opacity-65 select-none"
                    style={{ color: 'var(--muted)' }}
                  >
                    {item.name}
                  </span>
                )}
              </Html>
            </group>
          );
        })}
      </group>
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

  const items = useMemo<ClusterItem[]>(() => {
    const positions = fibonacciSphere(skills.length, 2.05);
    return skills.map((s, i) => ({ ...s, position: positions[i] }));
  }, [skills]);

  return (
    <div
      className="w-full h-[290px] rounded-xl border border-border bg-bg overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.2, 5.5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          const onLost = (e: Event) => {
            e.preventDefault();
            onWebGLFail?.();
          };
          gl.domElement.addEventListener('webglcontextlost', onLost, false);
        }}
      >
        <ClusterScene
          items={items}
          selectedSkill={selectedSkill}
          onSelect={onSelect}
          isDarkMode={isDarkMode}
          isInteracting={isInteracting}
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
    </div>
  );
};

export default SkillsCluster3D;
