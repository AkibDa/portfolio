import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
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

interface CardProps {
  file: ContribSampleFile;
  basePosition: [number, number, number];
  rank: number | null;
  isDark: boolean;
  groupRefCallback: (el: THREE.Group | null) => void;
}

const FileCardMesh: React.FC<CardProps> = ({
  basePosition,
  rank,
  isDark,
  groupRefCallback,
}) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const isHit = rank !== null;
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

  return (
    <group
      ref={(el) => {
        groupRef.current = el;
        groupRefCallback(el);
      }}
      position={basePosition}
    >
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
    </group>
  );
};

const RetrievalScene: React.FC<{
  rankMap: Record<string, { rank: number; score: number }>;
  isDarkMode: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}> = ({ rankMap, isDarkMode, labelRefs }) => {
  const { camera, size } = useThree();
  const cardGroupsRef = useRef<Record<string, THREE.Group | null>>({});
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const w = size.width;
    const h = size.height;
    for (let i = 0; i < CONTRIB_SAMPLE_FILES.length; i++) {
      const file = CONTRIB_SAMPLE_FILES[i];
      const grp = cardGroupsRef.current[file.id];
      const el = labelRefs.current[file.id];
      if (!grp || !el) continue;

      grp.updateMatrixWorld();
      tempVec.set(0, 0, 0.045).applyMatrix4(grp.matrixWorld).project(camera);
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
  });

  return (
    <>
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
            isDark={isDarkMode}
            groupRefCallback={(el) => {
              cardGroupsRef.current[file.id] = el;
            }}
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
    </>
  );
};

const ContribRetrieval3D: React.FC<ContribRetrieval3DProps> = ({
  results,
  isDarkMode,
  onWebGLFail,
}) => {
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const rankMap = useMemo(() => {
    const m: Record<string, { rank: number; score: number }> = {};
    results.forEach((r) => {
      m[r.file.id] = { rank: r.rank, score: r.score };
    });
    return m;
  }, [results]);

  const accent = isDarkMode ? '#8B93FF' : '#4338CA';

  return (
    <div
      className="relative w-full h-[230px] rounded-xl border border-border bg-bg overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.25, 5.4], fov: 40 }}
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
        <RetrievalScene
          rankMap={rankMap}
          isDarkMode={isDarkMode}
          labelRefs={labelRefs}
        />
      </Canvas>

      {/* Native DOM card labels projected from 3D (zero drei <Html> portals) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONTRIB_SAMPLE_FILES.map((file) => {
          const hit = rankMap[file.id];
          const isHit = Boolean(hit);
          const shortName = file.path.split('/').pop() ?? file.path;

          return (
            <div
              key={file.id}
              ref={(el) => {
                labelRefs.current[file.id] = el;
              }}
              className="absolute top-0 left-0 w-[106px] text-center px-1.5 py-1 rounded border select-none will-change-transform"
              style={{
                visibility: 'hidden',
                backgroundColor: isHit ? 'var(--accent-soft)' : 'var(--surface)',
                borderColor: isHit ? accent : 'var(--border)',
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                opacity: isHit ? 1 : 0.72,
              }}
            >
              {hit && (
                <div
                  className="text-[9px] font-bold leading-none mb-0.5"
                  style={{ color: accent }}
                >
                  #{hit.rank} · {hit.score}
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
          );
        })}
      </div>
    </div>
  );
};

export default ContribRetrieval3D;
