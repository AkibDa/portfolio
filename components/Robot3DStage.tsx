import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Robot3DModel, { type Robot3DEmote } from './Robot3DModel';

const SECTIONS = [
  { id: 'home', label: 'Hero' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'other-projects', label: 'Other projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

const CATCH_EMOTES: Robot3DEmote[] = ['wave', 'backflip', 'dance', 'spin', 'heart'];
const INTRO_DURATION_MS = 4000; // ~4s energy blast intro
const DART_DURATION_MS = 600;
const EMOTE_DURATION_MS = 740;
const DESKTOP_MAX_DODGES = 3; // Stops after 3 dodges before placement
const TOUCH_MAX_DODGES = 2; // First 2 taps dart away; 3rd catches
const DODGE_RADIUS_PX = 115;
const DRAG_THRESHOLD_PX = 8; // >8px move = drag, NOT click
const MOBILE_HINT_HIDE_MS = 3500;

interface ScreenPt {
  x: number;
  y: number;
}

type IntroPhase = 'approach' | 'charge' | 'fire' | 'reveal' | 'done';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Pure geometric section detector (fixes the tall-#projects IntersectionObserver bug).
 * Works identically for sections of any height — 100px or 10,000px.
 */
function detectCurrentSectionIndex(): number {
  const scrollBottom = window.scrollY + window.innerHeight;
  const docHeight = document.documentElement.scrollHeight;
  if (docHeight > 0 && scrollBottom >= docHeight - 24) {
    return SECTIONS.length - 1;
  }

  const anchorY = window.innerHeight * 0.35;
  let active = 0;
  for (let i = 0; i < SECTIONS.length; i++) {
    const el = document.getElementById(SECTIONS[i].id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= anchorY) {
      active = i;
    }
  }
  return active;
}

function clampToViewport(pt: ScreenPt, vw: number, vh: number, sizePx: number): ScreenPt {
  const pad = 8;
  const topMin = 72;
  return {
    x: Math.max(pad, Math.min(vw - sizePx - pad, pt.x)),
    y: Math.max(topMin, Math.min(vh - sizePx - pad, pt.y)),
  };
}

/**
 * Finds a resting spot that strictly avoids text, links, buttons, skill chips,
 * header, and the hero 3D graph. Falls back cleanly to a bottom corner.
 */
function pickSafeRestSpot(
  vw: number,
  vh: number,
  sizePx: number,
  preferCorner?: 'left' | 'right',
  avoidNear?: ScreenPt
): ScreenPt {
  const pad = 16;
  const topMin = 84;
  const maxX = Math.max(pad, vw - sizePx - pad);
  const maxY = Math.max(topMin, vh - sizePx - 18);

  const obstacles: DOMRect[] = [];
  const els = document.querySelectorAll<HTMLElement>(
    'header, [data-robot-avoid], h1, h2, h3, h4, p, a, button, input, figure, li'
  );
  els.forEach((el) => {
    if (el.dataset.robotIgnore === 'true') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    obstacles.push(r);
  });

  const hitsObstacle = (x: number, y: number): boolean => {
    const margin = 12;
    const l = x - margin;
    const t = y - margin;
    const r = x + sizePx + margin;
    const b = y + sizePx + margin;
    for (const o of obstacles) {
      if (l < o.right && r > o.left && t < o.bottom && b > o.top) return true;
    }
    return false;
  };

  // On wide viewports, prefer empty outer side gutters first
  const gutter = (vw - 1100) / 2;
  if (gutter >= sizePx + 24) {
    const rightX = Math.min(maxX, vw - gutter / 2 - sizePx / 2);
    const leftX = Math.max(pad, gutter / 2 - sizePx / 2);
    const yOptions = [
      Math.max(topMin, Math.round(vh * 0.28)),
      Math.round(vh * 0.5),
      Math.min(maxY, Math.round(vh * 0.74)),
    ];
    const sideOrder =
      preferCorner === 'left' ? [leftX, rightX] : [rightX, leftX];
    for (const sx of sideOrder) {
      for (const sy of yOptions) {
        if (avoidNear && Math.hypot(sx - avoidNear.x, sy - avoidNear.y) < 120) continue;
        if (!hitsObstacle(sx, sy)) return { x: sx, y: sy };
      }
    }
  }

  // Deterministic open-hero candidates — always strictly avoid Hero left CTA column & buttons
  const isNarrow = vw < 768;
  const preferredSpots: ScreenPt[] = isNarrow
    ? [
        { x: maxX, y: maxY },
        { x: pad, y: maxY },
        { x: maxX, y: topMin },
      ]
    : [
        { x: Math.round(vw * 0.44), y: maxY },
        { x: pad + 12, y: maxY },
        { x: maxX, y: maxY },
        { x: maxX, y: topMin },
      ];
  for (const pt of preferredSpots) {
    const cx = Math.max(pad, Math.min(maxX, pt.x));
    const cy = Math.max(topMin, Math.min(maxY, pt.y));
    if (avoidNear && Math.hypot(cx - avoidNear.x, cy - avoidNear.y) < 120) continue;
    if (!hitsObstacle(cx, cy)) return { x: cx, y: cy };
  }

  // Random free-space search
  for (let i = 0; i < 60; i++) {
    const x = pad + Math.random() * (maxX - pad);
    const y = topMin + Math.random() * (maxY - topMin);
    if (avoidNear && Math.hypot(x - avoidNear.x, y - avoidNear.y) < 130) continue;
    if (!hitsObstacle(x, y)) return { x, y };
  }

  // Corner fallback (guaranteed inside viewport)
  const cornerRight =
    preferCorner === 'right'
      ? true
      : preferCorner === 'left'
        ? false
        : Math.random() > 0.5;
  return { x: cornerRight ? maxX : pad, y: maxY };
}

function screenToWorld(
  sx: number,
  sy: number,
  vw: number,
  vh: number,
  viewportWidth: number,
  viewportHeight: number
): [number, number] {
  const nx = sx / Math.max(vw, 1) - 0.5;
  const ny = 0.5 - sy / Math.max(vh, 1);
  return [nx * viewportWidth, ny * viewportHeight];
}

interface StageSceneProps {
  isDarkMode: boolean;
  introPhaseRef: React.MutableRefObject<IntroPhase>;
  introProgressRef: React.MutableRefObject<number>;
  posRef: React.MutableRefObject<ScreenPt>;
  sizePx: number;
  emote: Robot3DEmote;
  lookRef: React.MutableRefObject<{ x: number; y: number }>;
  leanRef: React.MutableRefObject<{ rx: number; rz: number }>;
  trickRef: React.MutableRefObject<{ rx: number; ry: number; rz: number }>;
  boostRef: React.MutableRefObject<number>;
  orbRef: React.MutableRefObject<{ charge: number; fire: number }>;
}

const StageScene: React.FC<StageSceneProps> = ({
  isDarkMode,
  introPhaseRef,
  introProgressRef,
  posRef,
  sizePx,
  emote,
  lookRef,
  leanRef,
  trickRef,
  boostRef,
  orbRef,
}) => {
  const { viewport, size, camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const accent = isDarkMode ? '#8B93FF' : '#4338CA';

  useFrame((state) => {
    if (!groupRef.current) return;

    const vw = size.width || window.innerWidth;
    const vh = size.height || window.innerHeight;
    const baseScale = (sizePx / Math.max(vh, 1)) * viewport.height * 0.72;
    const centerScale = Math.min(1.5, Math.max(0.88, baseScale * 2.25));
    const phase = introPhaseRef.current;

    if (phase !== 'done') {
      const p = introProgressRef.current;

      if (phase === 'approach') {
        // Stage 1: curved flight in from top-right, growing toward viewer (0–1.0s)
        const t = easeOutCubic(Math.max(0, Math.min(1, p / 0.25)));
        const inv = 1 - t;
        const sx = viewport.width * 0.44;
        const sy = viewport.height * 0.42;
        const sz = -4.2;
        const cx = viewport.width * 0.28;
        const cy = -viewport.height * 0.08;
        const cz = -1.2;
        const ex = 0;
        const ey = 0.04;
        const ez = 0.7;

        groupRef.current.position.set(
          inv * inv * sx + 2 * inv * t * cx + t * t * ex,
          inv * inv * sy + 2 * inv * t * cy + t * t * ey,
          inv * inv * sz + 2 * inv * t * cz + t * t * ez
        );
        groupRef.current.scale.setScalar(
          THREE.MathUtils.lerp(centerScale * 0.3, centerScale, t)
        );
        leanRef.current.rz = Math.sin(t * Math.PI) * 0.28;
        leanRef.current.rx = Math.sin(t * Math.PI) * 0.14;
        lookRef.current = { x: -0.25 * (1 - t), y: -0.1 * (1 - t) };
        boostRef.current = 0.85 * (1 - t * 0.4);
        camera.position.set(0, 0, 6);
      } else if (phase === 'charge') {
        // Stage 2: centered, cradles charging orb, gentle smooth camera shake (1.0–2.24s)
        const ct = Math.max(0, Math.min(1, (p - 0.25) / 0.31));
        const eased = easeInOutCubic(ct);
        groupRef.current.position.set(0, 0.04, 0.7);
        groupRef.current.scale.setScalar(centerScale);
        leanRef.current.rx = -0.05 * eased;
        leanRef.current.rz = 0;
        lookRef.current = { x: 0, y: -0.08 * eased };
        boostRef.current = 0.25 + eased * 0.55;

        // Slight smooth low-frequency camera rumble (no strobing)
        const elapsed = state.clock.getElapsedTime();
        const shakeAmp = eased * 0.042;
        camera.position.set(
          Math.sin(elapsed * 14) * shakeAmp,
          Math.cos(elapsed * 11) * shakeAmp * 0.8,
          6 - eased * 0.18
        );
      } else if (phase === 'fire') {
        // Stage 3: pushes orb forward toward viewer, smooth brightening fill (2.24–2.96s)
        const ft = Math.max(0, Math.min(1, (p - 0.56) / 0.18));
        const eased = easeInOutCubic(ft);
        groupRef.current.position.set(0, 0.04, 0.7 - eased * 0.35);
        groupRef.current.scale.setScalar(centerScale);
        leanRef.current.rx = 0.1 * Math.sin(ft * Math.PI);
        leanRef.current.rz = 0;
        lookRef.current = { x: 0, y: 0 };
        boostRef.current = 0.8;

        const elapsed = state.clock.getElapsedTime();
        const damp = 1 - eased;
        camera.position.set(
          Math.sin(elapsed * 16) * 0.04 * damp,
          Math.cos(elapsed * 13) * 0.03 * damp,
          5.82 + eased * 0.18
        );
      } else if (phase === 'reveal') {
        // Stage 4: ring opens outward, robot flies on curved arc to resting spot (2.96–4.0s)
        const rt = easeInOutCubic(Math.max(0, Math.min(1, (p - 0.74) / 0.26)));
        const cx = posRef.current.x + sizePx / 2;
        const cy = posRef.current.y + sizePx / 2;
        const [ex, ey] = screenToWorld(cx, cy, vw, vh, viewport.width, viewport.height);
        const arc = Math.sin(rt * Math.PI) * 0.75;

        groupRef.current.position.set(
          THREE.MathUtils.lerp(0, ex, rt),
          THREE.MathUtils.lerp(0.04, ey, rt) + arc,
          THREE.MathUtils.lerp(0.35, 0, rt)
        );
        groupRef.current.scale.setScalar(
          THREE.MathUtils.lerp(centerScale, baseScale, rt)
        );
        leanRef.current.rz = Math.sin(rt * Math.PI) * (ex >= 0 ? -0.24 : 0.24);
        leanRef.current.rx = Math.sin(rt * Math.PI) * 0.12;
        boostRef.current = 0.75 * (1 - rt);
        camera.position.set(0, 0, 6);
      }
      return;
    }

    // Ensure camera rests cleanly at origin after intro
    if (
      camera.position.x !== 0 ||
      camera.position.y !== 0 ||
      camera.position.z !== 6
    ) {
      camera.position.set(0, 0, 6);
    }

    // Normal roaming / placed / held screen-synced positioning
    const cx = posRef.current.x + sizePx / 2;
    const cy = posRef.current.y + sizePx / 2;
    const [wx, wy] = screenToWorld(cx, cy, vw, vh, viewport.width, viewport.height);
    groupRef.current.position.set(wx, wy, 0);
    groupRef.current.scale.setScalar(baseScale);
  });

  return (
    <>
      <ambientLight intensity={0.78} />
      <directionalLight position={[4, 6, 5]} intensity={1.35} color="#FFFFFF" />
      <directionalLight position={[-5, 3, -3]} intensity={1.15} color={accent} />
      <pointLight position={[0, -3, 3]} intensity={0.55} color={accent} />

      <group ref={groupRef}>
        <Robot3DModel
          emote={emote}
          isDarkMode={isDarkMode}
          lookRef={lookRef}
          leanRef={leanRef}
          trickRef={trickRef}
          boostRef={boostRef}
          orbRef={orbRef}
        />
      </group>
    </>
  );
};

interface Robot3DStageProps {
  isDarkMode: boolean;
  skipIntro?: boolean;
  onReady: () => void;
  onFail: () => void;
}

const Robot3DStage: React.FC<Robot3DStageProps> = ({
  isDarkMode,
  skipIntro = false,
  onReady,
  onFail,
}) => {
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [introActive, setIntroActive] = useState(!skipIntro);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [hasBeenCaught, setHasBeenCaught] = useState(false);
  const [isPlaced, setIsPlaced] = useState(false);
  const [isTired, setIsTired] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [hintExpired, setHintExpired] = useState(false);
  const [emote, setEmote] = useState<Robot3DEmote>(skipIntro ? 'idle' : 'intro');
  const [sizePx, setSizePx] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 44 : 84
  );
  const [btnPos, setBtnPos] = useState<ScreenPt>({ x: 100, y: 120 });

  const posRef = useRef<ScreenPt>({ x: 100, y: 120 });
  const introPhaseRef = useRef<IntroPhase>(skipIntro ? 'done' : 'approach');
  const introProgressRef = useRef(skipIntro ? 1 : 0);
  const emoteRef = useRef<Robot3DEmote>(skipIntro ? 'idle' : 'intro');
  const orbRef = useRef({ charge: 0, fire: 0 });
  const lookRef = useRef({ x: 0, y: 0 });
  const leanRef = useRef({ rx: 0, rz: 0 });
  const trickRef = useRef({ rx: 0, ry: 0, rz: 0 });
  const boostRef = useRef(0);

  // Direct DOM refs for silky 60fps smooth blast & ring reveal (zero React re-renders per frame)
  const backdropRef = useRef<HTMLDivElement>(null);
  const blastFillRef = useRef<HTMLDivElement>(null);

  const introDoneRef = useRef(skipIntro);
  const isDartingRef = useRef(false);
  const isEmotingRef = useRef(false);
  const isPlacedRef = useRef(false);
  const isFocusedRef = useRef(false);
  const dodgesRef = useRef(0);
  const touchTapsRef = useRef(0);
  const emoteIdxRef = useRef(0);
  const sectionIdxRef = useRef(0);
  const pendingScrollTargetRef = useRef<{ idx: number; until: number } | null>(null);
  const scrollHideTimerRef = useRef<number | null>(null);

  const pointerDownRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
    pointerType: string;
    lastX: number;
  } | null>(null);
  const lastTapAtRef = useRef(0);
  const singleClickTimerRef = useRef<number | null>(null);

  const dartRafRef = useRef<number | null>(null);
  const introRafRef = useRef<number | null>(null);

  isPlacedRef.current = isPlaced;
  sectionIdxRef.current = sectionIdx;
  const isLastSection = sectionIdx === SECTIONS.length - 1;
  const nextSection = isLastSection ? SECTIONS[0] : SECTIONS[sectionIdx + 1];

  // Keep robot resting spot synced strictly after initial layout settles
  useEffect(() => {
    onReady();
    const s = window.innerWidth < 768 ? 44 : 84;
    setSizePx(s);
    const applySpot = () => {
      const startRest = pickSafeRestSpot(window.innerWidth, window.innerHeight, s, 'right');
      posRef.current = startRest;
      setBtnPos(startRest);
      setSectionIdx(detectCurrentSectionIndex());
    };
    applySpot();
    const settleTimer = window.setTimeout(applySpot, 450);
    return () => window.clearTimeout(settleTimer);
  }, [onReady]);

  // Pause rendering when tab is hidden
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Auto-hide the hint on mobile after a few seconds once intro ends
  useEffect(() => {
    if (introActive) return;
    if (typeof window === 'undefined' || window.innerWidth >= 768) {
      setHintExpired(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setHintExpired(true);
    }, MOBILE_HINT_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [introActive]);

  // Re-evaluate safe spot right when intro ends so robot never lands over settled buttons/text
  const endIntro = useCallback(() => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    introPhaseRef.current = 'done';
    orbRef.current = { charge: 0, fire: 0 };
    leanRef.current = { rx: 0, rz: 0 };
    trickRef.current = { rx: 0, ry: 0, rz: 0 };
    boostRef.current = 0;
    if (introRafRef.current !== null) {
      cancelAnimationFrame(introRafRef.current);
      introRafRef.current = null;
    }
    if (backdropRef.current) backdropRef.current.style.opacity = '0';
    if (blastFillRef.current) blastFillRef.current.style.opacity = '0';
    const s = window.innerWidth < 768 ? 44 : 84;
    const safeSpot = pickSafeRestSpot(window.innerWidth, window.innerHeight, s, 'right');
    posRef.current = safeSpot;
    setBtnPos(safeSpot);
    setIntroActive(false);
    emoteRef.current = 'idle';
    setEmote('idle');
  }, []);

  // 4-second Energy Blast intro sequence + instant skip listeners
  useEffect(() => {
    if (skipIntro || introDoneRef.current) return;
    const startY = window.scrollY;
    const skip = () => endIntro();
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 2) endIntro();
    };

    window.addEventListener('pointerdown', skip, { passive: true });
    window.addEventListener('keydown', skip, { passive: true });
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchstart', skip, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const setIntroEmote = (next: Robot3DEmote) => {
      if (emoteRef.current !== next) {
        emoteRef.current = next;
        setEmote(next);
      }
    };

    const start = performance.now();
    const tick = (now: number) => {
      if (introDoneRef.current) return;
      const p = (now - start) / INTRO_DURATION_MS;
      if (p >= 1) {
        endIntro();
        return;
      }
      introProgressRef.current = p;

      // Stage 4 starts: pick safe resting spot once right before flying toward it
      if (p >= 0.74 && introPhaseRef.current !== 'reveal') {
        const s = window.innerWidth < 768 ? 44 : 84;
        const safeSpot = pickSafeRestSpot(window.innerWidth, window.innerHeight, s, 'right');
        posRef.current = safeSpot;
        setBtnPos(safeSpot);
      }

      const backdrop = backdropRef.current;
      const blast = blastFillRef.current;

      if (p < 0.25) {
        // Stage 1: curved fly-in from top-right (0–1.0s)
        introPhaseRef.current = 'approach';
        orbRef.current = { charge: 0, fire: 0 };
        setIntroEmote('intro');
        if (backdrop) {
          backdrop.style.opacity = '0.96';
          backdrop.style.webkitMaskImage = 'none';
          backdrop.style.maskImage = 'none';
        }
        if (blast) {
          blast.style.opacity = '0';
        }
      } else if (p < 0.56) {
        // Stage 2: charge orb with swirling particles & gentle smooth shake (1.0–2.24s)
        introPhaseRef.current = 'charge';
        const ct = easeInOutCubic((p - 0.25) / 0.31);
        orbRef.current = { charge: ct, fire: 0 };
        setIntroEmote('charge');
        if (backdrop) {
          backdrop.style.opacity = '0.96';
          backdrop.style.webkitMaskImage = 'none';
          backdrop.style.maskImage = 'none';
        }
        if (blast) {
          blast.style.opacity = (ct * 0.24).toFixed(3);
          blast.style.background =
            'radial-gradient(circle at 50% 50%, var(--accent) 0%, transparent 55%)';
          blast.style.webkitMaskImage = 'none';
          blast.style.maskImage = 'none';
        }
      } else if (p < 0.74) {
        // Stage 3: fire orb toward viewer; ONE smooth brightening fills screen (2.24–2.96s)
        introPhaseRef.current = 'fire';
        const ft = easeInOutCubic((p - 0.56) / 0.18);
        orbRef.current = { charge: 1, fire: ft };
        setIntroEmote('fire');
        if (backdrop) {
          backdrop.style.opacity = (0.96 - ft * 0.3).toFixed(3);
          backdrop.style.webkitMaskImage = 'none';
          backdrop.style.maskImage = 'none';
        }
        if (blast) {
          const glowOpacity = 0.24 + ft * 0.74;
          const stopPct = Math.round(18 + ft * 120);
          blast.style.opacity = glowOpacity.toFixed(3);
          blast.style.background = `radial-gradient(circle at 50% 50%, #FFFFFF 0%, var(--accent) ${Math.min(72, stopPct)}%, var(--accent) 100%)`;
          blast.style.webkitMaskImage = 'none';
          blast.style.maskImage = 'none';
        }
      } else {
        // Stage 4: light opens outward as a smooth ring revealing the live home page (2.96–4.0s)
        introPhaseRef.current = 'reveal';
        const rt = easeOutCubic((p - 0.74) / 0.26);
        orbRef.current = { charge: Math.max(0, 1 - rt * 2.5), fire: 1 - rt };
        setIntroEmote('idle');
        const holePct = rt * 145;
        const mask = `radial-gradient(circle at 50% 50%, transparent ${holePct.toFixed(1)}%, black ${(holePct + 16).toFixed(1)}%)`;
        if (backdrop) {
          backdrop.style.opacity = '0';
        }
        if (blast) {
          blast.style.opacity = (0.98 * (1 - rt * 0.75)).toFixed(3);
          blast.style.background =
            'radial-gradient(circle at 50% 50%, var(--accent) 0%, var(--accent) 100%)';
          blast.style.webkitMaskImage = mask;
          blast.style.maskImage = mask;
        }
      }

      introRafRef.current = requestAnimationFrame(tick);
    };
    introRafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchstart', skip);
      window.removeEventListener('scroll', onScroll);
      if (introRafRef.current !== null) cancelAnimationFrame(introRafRef.current);
    };
  }, [endIntro, skipIntro]);

  // Curved dart flight with spin or barrel roll
  const dartTo = useCallback((target: ScreenPt, withTrick = true) => {
    if (dartRafRef.current !== null) cancelAnimationFrame(dartRafRef.current);
    const from = { ...posRef.current };
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const dist = Math.hypot(dx, dy);
    const ctrlX = (from.x + target.x) / 2;
    const ctrlY = Math.max(84, Math.min(from.y, target.y) - Math.min(120, dist * 0.28));
    const doRoll = Math.random() > 0.5;
    const dir = dx >= 0 ? 1 : -1;

    isDartingRef.current = true;
    emoteRef.current = 'dart';
    setEmote('dart');
    boostRef.current = 1;

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DART_DURATION_MS);
      const e = easeInOutCubic(t);
      const inv = 1 - e;
      const x = inv * inv * from.x + 2 * inv * e * ctrlX + e * e * target.x;
      const y = inv * inv * from.y + 2 * inv * e * ctrlY + e * e * target.y;

      posRef.current = { x, y };
      setBtnPos({ x, y });

      leanRef.current.rz = Math.sin(t * Math.PI) * -0.35 * dir;
      leanRef.current.rx = Math.sin(t * Math.PI) * (dy >= 0 ? 0.25 : -0.25);

      if (withTrick) {
        if (doRoll) {
          trickRef.current = { rx: 0, ry: 0, rz: e * Math.PI * 2 * dir };
        } else {
          trickRef.current = { rx: 0, ry: e * Math.PI * 2 * dir, rz: 0 };
        }
      }

      if (t >= 1) {
        dartRafRef.current = null;
        isDartingRef.current = false;
        leanRef.current = { rx: 0, rz: 0 };
        trickRef.current = { rx: 0, ry: 0, rz: 0 };
        boostRef.current = 0;
        const tiredNow = !isPlacedRef.current && dodgesRef.current >= DESKTOP_MAX_DODGES;
        setIsTired(tiredNow);
        const nextEmote = tiredNow ? 'tired' : 'idle';
        emoteRef.current = nextEmote;
        setEmote(nextEmote);
      } else {
        dartRafRef.current = requestAnimationFrame(tick);
      }
    };
    dartRafRef.current = requestAnimationFrame(tick);
  }, []);

  // Pure geometric scroll tracking + hide hint while actively scrolling
  useEffect(() => {
    const updateSection = () => {
      setIsScrolling(true);
      if (scrollHideTimerRef.current !== null) {
        window.clearTimeout(scrollHideTimerRef.current);
      }
      scrollHideTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
        scrollHideTimerRef.current = null;
      }, 320);

      const now = performance.now();
      const pending = pendingScrollTargetRef.current;
      if (pending && now < pending.until) {
        return;
      }
      pendingScrollTargetRef.current = null;

      const idx = detectCurrentSectionIndex();
      if (idx === sectionIdxRef.current) return;

      setSectionIdx(idx);
      sectionIdxRef.current = idx;
      dodgesRef.current = 0;
      touchTapsRef.current = 0;
      setIsTired(false);

      if (
        introDoneRef.current &&
        !isPlacedRef.current &&
        !isEmotingRef.current &&
        !isDartingRef.current
      ) {
        const spot = pickSafeRestSpot(
          window.innerWidth,
          window.innerHeight,
          sizePx,
          idx % 2 === 0 ? 'right' : 'left'
        );
        dartTo(spot, false);
      }
    };

    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateSection);
      window.removeEventListener('resize', updateSection);
      if (scrollHideTimerRef.current !== null) {
        window.clearTimeout(scrollHideTimerRef.current);
      }
    };
  }, [sizePx, dartTo]);

  // Keep robot clamped inside viewport on resize & orientation changes
  useEffect(() => {
    const onResize = () => {
      const s = window.innerWidth < 768 ? 44 : 84;
      setSizePx(s);
      if (window.innerWidth >= 768) {
        setHintExpired(false);
      }
      const next = isPlacedRef.current
        ? clampToViewport(posRef.current, window.innerWidth, window.innerHeight, s)
        : pickSafeRestSpot(window.innerWidth, window.innerHeight, s);
      posRef.current = next;
      setBtnPos(next);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Cursor / touch look tracking + desktop dodge (3 dodges max, disabled when placed/focused)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (pointerDownRef.current?.moved) return;

      const cx = posRef.current.x + sizePx / 2;
      const cy = posRef.current.y + sizePx / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;

      lookRef.current = {
        x: Math.max(-1, Math.min(1, dx / 220)),
        y: Math.max(-1, Math.min(1, -dy / 220)),
      };

      const isMouse = e.pointerType === 'mouse';
      if (
        isMouse &&
        introDoneRef.current &&
        !isPlacedRef.current &&
        !isFocusedRef.current &&
        !isDartingRef.current &&
        !isEmotingRef.current &&
        !pointerDownRef.current &&
        sectionIdxRef.current < SECTIONS.length - 1 &&
        dodgesRef.current < DESKTOP_MAX_DODGES &&
        dist < DODGE_RADIUS_PX
      ) {
        dodgesRef.current += 1;
        const target = pickSafeRestSpot(
          window.innerWidth,
          window.innerHeight,
          sizePx,
          undefined,
          posRef.current
        );
        dartTo(target, true);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const cx = posRef.current.x + sizePx / 2;
      const cy = posRef.current.y + sizePx / 2;
      lookRef.current = {
        x: Math.max(-1, Math.min(1, (touch.clientX - cx) / 220)),
        y: Math.max(-1, Math.min(1, -(touch.clientY - cy) / 220)),
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, [sizePx, dartTo]);

  // Execute catch celebration emote + deterministic section advance
  const executeCatch = useCallback(() => {
    if (isEmotingRef.current) return;
    setHasBeenCaught(true);
    setIsTired(false);
    dodgesRef.current = 0;
    touchTapsRef.current = 0;

    if (dartRafRef.current !== null) {
      cancelAnimationFrame(dartRafRef.current);
      dartRafRef.current = null;
      isDartingRef.current = false;
      leanRef.current = { rx: 0, rz: 0 };
      boostRef.current = 0;
    }

    const currentIdx = detectCurrentSectionIndex();
    const last = currentIdx === SECTIONS.length - 1;
    const targetIdx = last ? 0 : currentIdx + 1;
    const targetSection = SECTIONS[targetIdx];

    pendingScrollTargetRef.current = { idx: targetIdx, until: performance.now() + 1400 };
    setSectionIdx(targetIdx);
    sectionIdxRef.current = targetIdx;

    if (last) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const chosen = CATCH_EMOTES[emoteIdxRef.current % CATCH_EMOTES.length];
    emoteIdxRef.current += 1;
    isEmotingRef.current = true;
    emoteRef.current = chosen;
    setEmote(chosen);

    if (chosen === 'backflip' || chosen === 'spin') {
      const start = performance.now();
      const runTrick = (now: number) => {
        const t = Math.min(1, (now - start) / 600);
        const e = easeInOutCubic(t);
        if (chosen === 'backflip') {
          trickRef.current = { rx: -e * Math.PI * 2, ry: 0, rz: 0 };
        } else {
          trickRef.current = { rx: 0, ry: e * Math.PI * 2, rz: 0 };
        }
        if (t < 1) {
          requestAnimationFrame(runTrick);
        } else {
          trickRef.current = { rx: 0, ry: 0, rz: 0 };
        }
      };
      requestAnimationFrame(runTrick);
    }

    window.setTimeout(() => {
      isEmotingRef.current = false;
      trickRef.current = { rx: 0, ry: 0, rz: 0 };
      emoteRef.current = 'idle';
      setEmote('idle');
      const targetEl = document.getElementById(targetSection.id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, EMOTE_DURATION_MS);
  }, []);

  const releaseToRoam = useCallback(() => {
    setIsPlaced(false);
    isPlacedRef.current = false;
    setIsTired(false);
    dodgesRef.current = 0;
    touchTapsRef.current = 0;
    const spot = pickSafeRestSpot(
      window.innerWidth,
      window.innerHeight,
      sizePx,
      sectionIdxRef.current % 2 === 0 ? 'right' : 'left',
      posRef.current
    );
    dartTo(spot, true);
  }, [sizePx, dartTo]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    pointerDownRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
      moved: false,
      pointerType: e.pointerType,
      lastX: e.clientX,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const pd = pointerDownRef.current;
    if (!pd || pd.id !== e.pointerId) return;

    const dx = e.clientX - pd.startX;
    const dy = e.clientY - pd.startY;
    if (!pd.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      pd.moved = true;
      if (singleClickTimerRef.current !== null) {
        window.clearTimeout(singleClickTimerRef.current);
        singleClickTimerRef.current = null;
      }
      if (dartRafRef.current !== null) {
        cancelAnimationFrame(dartRafRef.current);
        dartRafRef.current = null;
        isDartingRef.current = false;
      }
      emoteRef.current = 'held';
      setEmote('held');
      boostRef.current = 0.25;
    }

    if (pd.moved) {
      const clamped = clampToViewport(
        { x: pd.origX + dx, y: pd.origY + dy },
        window.innerWidth,
        window.innerHeight,
        sizePx
      );
      const vx = e.clientX - pd.lastX;
      pd.lastX = e.clientX;
      leanRef.current.rz = Math.max(-0.32, Math.min(0.32, -vx * 0.025));
      posRef.current = clamped;
      setBtnPos(clamped);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const pd = pointerDownRef.current;
    if (!pd || pd.id !== e.pointerId) return;
    pointerDownRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }

    if (pd.moved) {
      setIsPlaced(true);
      isPlacedRef.current = true;
      setIsTired(false);
      leanRef.current = { rx: 0, rz: 0 };
      boostRef.current = 0;
      emoteRef.current = 'idle';
      setEmote('idle');
      return;
    }

    const now = performance.now();
    if (now - lastTapAtRef.current < 300) {
      lastTapAtRef.current = 0;
      if (singleClickTimerRef.current !== null) {
        window.clearTimeout(singleClickTimerRef.current);
        singleClickTimerRef.current = null;
      }
      if (isPlacedRef.current) {
        releaseToRoam();
      }
      return;
    }
    lastTapAtRef.current = now;

    if (isPlacedRef.current) {
      singleClickTimerRef.current = window.setTimeout(() => {
        singleClickTimerRef.current = null;
        executeCatch();
      }, 280);
      return;
    }

    if (pd.pointerType === 'touch' && !isLastSection && !isFocusedRef.current) {
      if (touchTapsRef.current < TOUCH_MAX_DODGES) {
        touchTapsRef.current += 1;
        const target = pickSafeRestSpot(
          window.innerWidth,
          window.innerHeight,
          sizePx,
          undefined,
          posRef.current
        );
        dartTo(target, true);
        return;
      }
    }

    executeCatch();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      executeCatch();
    }
  };

  const showHint = !isScrolling && !hintExpired;
  const alignRight =
    btnPos.x > (typeof window !== 'undefined' ? window.innerWidth / 2 : 640);

  return (
    <>
      {/* Stage 1–3 intro dark/light backdrop (uses 100dvh for mobile browser bars) */}
      {introActive && (
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[110] bg-bg pointer-events-none"
          style={{ opacity: 0.96 }}
        />
      )}

      {/* Stage 3–4 smooth single accent blast fill that opens outward as a ring (100dvh) */}
      {introActive && (
        <div
          ref={blastFillRef}
          aria-hidden="true"
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[114] pointer-events-none"
          style={{ opacity: 0 }}
        />
      )}

      {/* Full-viewport 3D robot canvas — 100dvh, pointer-events: none so page clicks ALWAYS pass through */}
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 w-screen h-[100dvh] pointer-events-none ${
          introActive ? 'z-[115]' : 'z-40'
        }`}
      >
        <Canvas
          frameloop={tabHidden ? 'demand' : 'always'}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
          style={{ pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.domElement.style.pointerEvents = 'none';
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                console.warn('[Robot3DStage] WebGL context lost; falling back to SVG robot.');
                onFail();
              },
              false
            );
          }}
        >
          <StageScene
            isDarkMode={isDarkMode}
            introPhaseRef={introPhaseRef}
            introProgressRef={introProgressRef}
            posRef={posRef}
            sizePx={sizePx}
            emote={emote}
            lookRef={lookRef}
            leanRef={leanRef}
            trickRef={trickRef}
            boostRef={boostRef}
            orbRef={orbRef}
          />
        </Canvas>
      </div>

      {/* Real clickable / draggable / keyboard-accessible robot button synced directly over the 3D model */}
      {!introActive && (
        <div
          style={{
            left: btnPos.x,
            top: btnPos.y,
            width: sizePx,
            height: sizePx,
          }}
          className="fixed z-50 pointer-events-none min-w-[44px] min-h-[44px]"
        >
          {showHint && !hasBeenCaught && !isPlaced && !isLastSection && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-7 whitespace-nowrap font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-ink shadow-sm ${
                alignRight ? 'right-0' : 'left-0'
              }`}
            >
              {isTired ? 'Catch me!' : 'Catch me to continue'}
            </div>
          )}

          {showHint && isPlaced && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-7 whitespace-nowrap font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-muted shadow-sm ${
                alignRight ? 'right-0' : 'left-0'
              }`}
            >
              Double-click to roam
            </div>
          )}

          {showHint && isLastSection && !isPlaced && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-7 whitespace-nowrap font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-accent shadow-sm ${
                alignRight ? 'right-0' : 'left-0'
              }`}
            >
              Top
            </div>
          )}

          <button
            type="button"
            data-robot-ignore="true"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              isFocusedRef.current = true;
            }}
            onBlur={() => {
              isFocusedRef.current = false;
            }}
            style={{ touchAction: 'none' }}
            aria-label={
              isLastSection
                ? 'Back to top (drag to move, double-click to roam)'
                : `Catch robot to scroll to ${nextSection.label} (drag to move)`
            }
            className="pointer-events-auto w-full h-full min-w-[44px] min-h-[44px] rounded-2xl bg-transparent cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>
      )}

      {/* Subtle skip hint during energy blast intro */}
      {introActive && (
        <div className="fixed bottom-6 inset-x-0 z-[120] flex justify-center pointer-events-none">
          <span className="font-mono text-[11px] px-3 py-1 rounded-full bg-surface/90 border border-border text-muted">
            Tap, scroll, or press any key to skip
          </span>
        </div>
      )}
    </>
  );
};

export default Robot3DStage;
