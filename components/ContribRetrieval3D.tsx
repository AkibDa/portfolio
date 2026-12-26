import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  CONTRIB_SAMPLE_FILES,
  type BM25Result,
  type ContribSampleFile,
} from '../data/contribSearch';

interface ContribRetrieval3DProps {
  results: BM25Result[];
  isDarkMode: boolean;
  onWebGLFail?: () => void;
}

interface CardProps {
  file: ContribSampleFile;
  basePosition: [number, number, number];
  rank: number | null;
  score: number | null;
  isDark: boolean;
}

const FileCardMesh: React.FC<CardProps> = ({
  file,
  basePosition,
  rank,
  score,
  isDark,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const isHit = rank !== null;
  // Top 5 ranked cards fly forward in Z and arrange cleanly across X by rank order
  const targetPos = useMemo<[number, number, number]>(() => {
    if (rank === null) return basePosition;
    const xSpread = [-2.55, -1.28, 0, 1.28, 2.55];
    const x = xSpread[rank - 1] ?? 0;
    const y = 0.25 - (rank - 1) * 0.14;
    const z = 1.65 - (rank - 1) * 0.24;
    return [x, y, z];
  }, [rank, basePosition]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.lerp(
        new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]),
        0.09
      );
      const scale = isHit ? 1.08 : 0.88;
      groupRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
    }
    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        isHit ? 0.55 - (rank - 1) * 0.08 : 0.04,
        0.1
      );
    }
  });

  const accent = isDark ? '#8B93FF' : '#4338CA';
  const cardColor = isHit
    ? isDark
      ? '#212742'
      : '#EEF2FF'
    : isDark
      ? '#181C26'
      : '#E8ECF2';

  const shortName = file.path.split('/').pop() ?? file.path;

  return (
    <group ref={groupRef} position={basePosition}>
      <mesh>
        <boxGeometry args={[1.18, 0.78, 0.06]} />
        <meshStandardMaterial
          ref={matRef}
          color={cardColor}
          emissive={accent}
          emissiveIntensity={0.04}
          roughness={0.45}
          metalness={0.2}
        />
      </mesh>
      <Html center position={[0, 0, 0.045]} occlude={false} style={{ pointerEvents: 'none' }}>
        <div
          className="w-[106px] text-center px-1.5 py-1 rounded border select-none"
          style={{
            backgroundColor: isHit ? 'var(--accent-soft)' : 'var(--surface)',
            borderColor: isHit ? accent : 'var(--border)',
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            opacity: isHit ? 1 : 0.72,
          }}
        >
          {isHit && (
            <div
              className="text-[9px] font-bold leading-none mb-0.5"
              style={{ color: accent }}
            >
              #{rank} · {score}
            </div>
          )}
          <div
            className="text-[9px] font-semibold leading-tight truncate"
            style={{ color: 'var(--text)' }}
          >
            {shortName}
          </div>
          <div
            className="text-[8px] leading-tight truncate mt-0.5"
            style={{ color: 'var(--muted)' }}
          >
            {file.role}
          </div>
        </div>
      </Html>
    </group>
  );
};

const BASE_POSITIONS: [number, number, number][] = [
  [-2.55, 0.72, -1.2],
  [-0.85, 0.72, -1.2],
  [0.85, 0.72, -1.2],
  [2.55, 0.72, -1.2],
  [-2.55, -0.58, -1.2],
  [-0.85, -0.58, -1.2],
  [0.85, -0.58, -1.2],
  [2.55, -0.58, -1.2],
];

const ContribRetrieval3D: React.FC<ContribRetrieval3DProps> = ({
  results,
  isDarkMode,
  onWebGLFail,
}) => {
  const rankMap = useMemo(() => {
    const m: Record<string, { rank: number; score: number }> = {};
    results.forEach((r) => {
      m[r.file.id] = { rank: r.rank, score: r.score };
    });
    return m;
  }, [results]);

  return (
    <div
      className="w-full h-[230px] rounded-xl border border-border bg-bg overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.25, 5.4], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          const onLost = (e: Event) => {
            e.preventDefault();
            onWebGLFail?.();
          };
          gl.domElement.addEventListener('webglcontextlost', onLost, false);
        }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 5, 5]} intensity={1.2} />
        <directionalLight
          position={[-4, -2, 3]}
          intensity={0.45}
          color={isDarkMode ? '#8B93FF' : '#4338CA'}
        />

        {CONTRIB_SAMPLE_FILES.map((file, idx) => {
          const hit = rankMap[file.id];
          return (
            <FileCardMesh
              key={file.id}
              file={file}
              basePosition={BASE_POSITIONS[idx]}
              rank={hit ? hit.rank : null}
              score={hit ? hit.score : null}
              isDark={isDarkMode}
            />
          );
        })}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minAzimuthAngle={-0.32}
          maxAzimuthAngle={0.32}
          minPolarAngle={Math.PI * 0.35}
          maxPolarAngle={Math.PI * 0.65}
        />
      </Canvas>
    </div>
  );
};

export default ContribRetrieval3D;
