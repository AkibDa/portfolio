import React, { useEffect, useMemo, useRef, useState } from 'react';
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

interface SlotLayout {
  xPx: number;
  yPx: number;
  zWorld: number;
}

/**
 * Pure non-overlapping grid layout computed in container pixels so cards,
 * labels, and 3D card backings NEVER overlap at any width or query state:
 * - Mobile (<= 767px): single clean column (8 rows) in a taller stage.
 * - Desktop (>= 768px): 3-column grid; matched top-5 sit in front row(s) in
 *   rank order, and unmatched cards sit dimmed in distinct rows strictly below.
 */
function computeCardSlots(
  results: BM25Result[],
  widthPx: number,
  heightPx: number,
  isMobile: boolean
): Record<string, SlotLayout> {
  const rankById: Record<string, number> = {};
  results.forEach((r) => {
    rankById[r.file.id] = r.rank;
  });

  const matched = CONTRIB_SAMPLE_FILES.filter((f) => rankById[f.id] !== undefined).sort(
    (a, b) => rankById[a.id] - rankById[b.id]
  );
  const unmatched = CONTRIB_SAMPLE_FILES.filter((f) => rankById[f.id] === undefined);

  const slots: Record<string, SlotLayout> = {};

  if (isMobile) {
    const ordered = [...matched, ...unmatched];
    const padY = 16;
    const usableH = Math.max(480, heightPx - padY * 2);
    const stepY = usableH / ordered.length;
    ordered.forEach((file, idx) => {
      const isHit = rankById[file.id] !== undefined;
      slots[file.id] = {
        xPx: widthPx / 2,
        yPx: padY + stepY * idx + stepY / 2,
        zWorld: isHit ? 0.25 : -0.25,
      };
    });
    return slots;
  }

  // Desktop 3-column layout separated cleanly into Matched rows + Unmatched rows
  const cols = 3;
  const rows: { files: ContribSampleFile[]; isMatchedRow: boolean }[] = [];

  for (let i = 0; i < matched.length; i += cols) {
    rows.push({ files: matched.slice(i, i + cols), isMatchedRow: true });
  }
  for (let i = 0; i < unmatched.length; i += cols) {
    rows.push({ files: unmatched.slice(i, i + cols), isMatchedRow: false });
  }

  const totalRows = Math.max(1, rows.length);
  const padX = Math.max(110, Math.min(140, widthPx * 0.16));
  const innerW = Math.max(300, widthPx - padX * 2);
  const colStep = innerW / (cols - 1);

  const padY = 26;
  const usableH = Math.max(240, heightPx - padY * 2);
  const rowStep = usableH / totalRows;

  rows.forEach((row, rIdx) => {
    const count = row.files.length;
    const rowY = padY + rowStep * rIdx + rowStep / 2;
    row.files.forEach((file, cIdx) => {
      const offsetCols = (cIdx - (count - 1) / 2) * colStep;
      slots[file.id] = {
        xPx: widthPx / 2 + offsetCols,
        yPx: rowY,
        zWorld: row.isMatchedRow ? 0.25 : -0.25,
      };
    });
  });

  return slots;
}

const RetrievalScene: React.FC<{
  rankMap: Record<string, { rank: number; score: number }>;
  slots: Record<string, SlotLayout>;
  isDarkMode: boolean;
  isMobile: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}> = ({ rankMap, slots, isDarkMode, isMobile, labelRefs }) => {
  const { camera, size, gl } = useThree();
  const meshRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const curPosRef = useRef<Record<string, THREE.Vector3>>({});
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const accent = isDarkMode ? '#8B93FF' : '#4338CA';
  const fovRad = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov || 40);

  // Re-assert touch-action: pan-y AFTER OrbitControls mounts so vertical swipes scroll page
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
    const dt = Math.min(delta, 0.08);
    const alpha = 1 - Math.exp(-dt * 12);
    const w = size.width;
    const h = size.height;
    const camZ = camera.position.z;

    for (let i = 0; i < CONTRIB_SAMPLE_FILES.length; i++) {
      const file = CONTRIB_SAMPLE_FILES[i];
      const slot = slots[file.id];
      const mesh = meshRefs.current[file.id];
      const el = labelRefs.current[file.id];
      if (!slot || !mesh || !el) continue;

      // Exact pixel <-> world conversion at this card's z depth so 3D slab aligns 1:1 with DOM card
      const dist = Math.max(1, camZ - slot.zWorld);
      const visH = 2 * dist * Math.tan(fovRad / 2);
      const worldPerPx = visH / Math.max(1, h);

      const targetX = (slot.xPx - w / 2) * worldPerPx;
      const targetY = (h / 2 - slot.yPx) * worldPerPx;
      const targetZ = slot.zWorld;

      let cur = curPosRef.current[file.id];
      if (!cur) {
        cur = new THREE.Vector3(targetX, targetY, targetZ);
        curPosRef.current[file.id] = cur;
      } else {
        cur.x = THREE.MathUtils.lerp(cur.x, targetX, alpha);
        cur.y = THREE.MathUtils.lerp(cur.y, targetY, alpha);
        cur.z = THREE.MathUtils.lerp(cur.z, targetZ, alpha);
        if (Math.abs(cur.x - targetX) < 0.004) cur.x = targetX;
        if (Math.abs(cur.y - targetY) < 0.004) cur.y = targetY;
        if (Math.abs(cur.z - targetZ) < 0.004) cur.z = targetZ;
      }

      const cardW = (el.offsetWidth || 160) * worldPerPx * 0.94;
      const cardH = (el.offsetHeight || 54) * worldPerPx * 0.92;
      mesh.position.copy(cur);
      mesh.scale.set(cardW, cardH, 1);

      // Project card center through camera so DOM text stays perfectly centered on its 3D backing
      tempVec.copy(cur).project(camera);
      if (tempVec.z > 1) {
        el.style.visibility = 'hidden';
        continue;
      }
      const sx = (tempVec.x * 0.5 + 0.5) * w;
      const sy = (-tempVec.y * 0.5 + 0.5) * h;

      // Clamp gently inside container edges on tilt
      const halfW = (el.offsetWidth || 140) / 2;
      const halfH = (el.offsetHeight || 50) / 2;
      const cx = Math.max(halfW + 6, Math.min(w - halfW - 6, sx));
      const cy = Math.max(halfH + 6, Math.min(h - halfH - 6, sy));

      const isHit = Boolean(rankMap[file.id]);
      el.style.visibility = 'visible';
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.zIndex = String(isHit ? 200 - rankMap[file.id].rank : 50);
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 5, 5]} intensity={1.1} />
      <directionalLight position={[-4, -2, 3]} intensity={0.45} color={accent} />

      {CONTRIB_SAMPLE_FILES.map((file) => {
        const hit = rankMap[file.id];
        const isHit = Boolean(hit);
        const cardColor = isHit
          ? isDarkMode
            ? '#202847'
            : '#EEF2FF'
          : isDarkMode
            ? '#161A24'
            : '#E8ECF2';

        return (
          <mesh
            key={file.id}
            ref={(el) => {
              meshRefs.current[file.id] = el;
            }}
          >
            <boxGeometry args={[1, 1, 0.04]} />
            <meshStandardMaterial
              color={cardColor}
              emissive={accent}
              emissiveIntensity={isHit ? 0.25 : 0.02}
              roughness={0.5}
              metalness={0.18}
              transparent
              opacity={isHit ? 0.92 : 0.55}
            />
          </mesh>
        );
      })}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minAzimuthAngle={isMobile ? -0.14 : -0.18}
        maxAzimuthAngle={isMobile ? 0.14 : 0.18}
        minPolarAngle={isMobile ? Math.PI * 0.49 : Math.PI * 0.45}
        maxPolarAngle={isMobile ? Math.PI * 0.51 : Math.PI * 0.55}
      />
    </>
  );
};

const ContribRetrieval3D: React.FC<ContribRetrieval3DProps> = ({
  results,
  isDarkMode,
  onWebGLFail,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [dims, setDims] = useState({ width: 720, height: 340 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setDims({ width: r.width, height: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const rankMap = useMemo(() => {
    const m: Record<string, { rank: number; score: number }> = {};
    results.forEach((r) => {
      m[r.file.id] = { rank: r.rank, score: r.score };
    });
    return m;
  }, [results]);

  const slots = useMemo(
    () => computeCardSlots(results, dims.width, dims.height, isMobile),
    [results, dims.width, dims.height, isMobile]
  );

  const accent = isDarkMode ? '#8B93FF' : '#4338CA';
  const matchedBorder = isDarkMode
    ? 'rgba(139, 147, 255, 0.8)'
    : 'rgba(67, 56, 202, 0.65)';
  const matchedBg = isDarkMode ? '#1A2036' : '#EEF2FF';
  const unmatchedBg = isDarkMode ? '#131720' : '#F4F6FA';

  return (
    <div className="w-full rounded-xl border border-border bg-bg overflow-hidden">
      {/* Dedicated caption bar above canvas */}
      <div className="px-3 py-2 border-b border-border bg-surface/70 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
        <span className="md:hidden">Swipe sideways to tilt · top 5 ranked first</span>
        <span className="hidden md:inline">Drag to tilt · top 5 ranked in front, others dimmed below</span>
        <span>{results.length === 0 ? '0 matches' : `${results.length} ranked`}</span>
      </div>

      <div
        ref={stageRef}
        data-contrib-stage="true"
        className="relative w-full h-[700px] md:h-[360px] overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      >
        <Canvas
          key={isMobile ? 'contrib-mobile' : 'contrib-desktop'}
          frameloop={tabHidden ? 'demand' : 'always'}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.8], fov: 40 }}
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
          <RetrievalScene
            rankMap={rankMap}
            slots={slots}
            isDarkMode={isDarkMode}
            isMobile={isMobile}
            labelRefs={labelRefs}
          />
        </Canvas>

        {/* Native DOM cards strictly aligned to their pixel-matched 3D slab backing */}
        <div
          data-contrib-overlay="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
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
                data-matched={isHit ? 'true' : 'false'}
                className={`absolute top-0 left-0 rounded-lg border px-2.5 py-2 select-none will-change-transform transition-colors ${
                  isMobile
                    ? 'w-[calc(100%-24px)] max-w-[360px]'
                    : 'w-[196px] lg:w-[228px]'
                }`}
                style={{
                  visibility: 'hidden',
                  backgroundColor: isHit ? matchedBg : unmatchedBg,
                  borderColor: isHit ? matchedBorder : 'var(--border)',
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  opacity: isHit ? 1 : 0.62,
                  boxShadow: isHit
                    ? isDarkMode
                      ? '0 4px 16px rgba(0, 0, 0, 0.35)'
                      : '0 4px 12px rgba(67, 56, 202, 0.12)'
                    : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold leading-tight break-all"
                    style={{ color: isHit ? 'var(--text)' : 'var(--muted)' }}
                  >
                    {shortName}
                  </span>
                  {hit && (
                    <span
                      className="text-[11px] font-bold leading-none px-1.5 py-0.5 rounded shrink-0"
                      style={{
                        color: accent,
                        backgroundColor: 'var(--surface)',
                      }}
                    >
                      #{hit.rank}
                    </span>
                  )}
                </div>
                <div
                  className="text-[11px] leading-snug mt-0.5 flex items-center justify-between gap-2"
                  style={{ color: 'var(--muted)' }}
                >
                  <span>{file.role}</span>
                  {hit && (
                    <span className="shrink-0 tabular-nums" style={{ color: accent }}>
                      {hit.score}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ContribRetrieval3D;
