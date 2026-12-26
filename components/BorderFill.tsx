import React, { useCallback, useEffect, useRef, useState } from 'react';

const FILL_DURATION_MS = 1500; // Full border draw in 1.5s
const RETRACT_DURATION_MS = 900; // Smooth retraction from current progress

/**
 * Computes normalized clockwise perimeter offset s ∈ [0, 1) along a rounded rect
 * for the point on the edge closest to (px, py) in local element coordinates.
 */
function nearestPerimeterStart(
  px: number,
  py: number,
  w: number,
  h: number,
  rRaw: number
): number {
  const r = Math.min(rRaw, w / 2, h / 2);
  const topLen = Math.max(0, w - 2 * r);
  const sideLen = Math.max(0, h - 2 * r);
  const arcLen = (Math.PI / 2) * r;
  const total = 2 * topLen + 2 * sideLen + 4 * arcLen;
  if (total <= 0) return 0;

  // Clamp coordinates to box edges to determine nearest straight/corner region
  const cx = Math.max(0, Math.min(w, px));
  const cy = Math.max(0, Math.min(h, py));

  const dTop = cy;
  const dBottom = h - cy;
  const dLeft = cx;
  const dRight = w - cx;
  const minD = Math.min(dTop, dBottom, dLeft, dRight);

  let dist = 0;
  if (minD === dTop) {
    dist = Math.max(0, Math.min(topLen, cx - r));
  } else if (minD === dRight) {
    dist = topLen + arcLen + Math.max(0, Math.min(sideLen, cy - r));
  } else if (minD === dBottom) {
    dist =
      topLen +
      2 * arcLen +
      sideLen +
      Math.max(0, Math.min(topLen, w - r - cx));
  } else {
    dist =
      2 * topLen +
      3 * arcLen +
      sideLen +
      Math.max(0, Math.min(sideLen, h - r - cy));
  }

  return (dist % total) / total;
}

interface BorderFillProps {
  /** Corner radius in px matching the wrapped element's Tailwind radius (e.g. 12 for rounded-xl, 8 for rounded-lg). */
  radius?: number;
  /** Stroke width in px. */
  strokeWidth?: number;
  /** Optional wrapper element tag. */
  as?: 'div' | 'article';
  className?: string;
  id?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  onMouseMove?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  'data-robot-avoid'?: string;
}

/**
 * Reusable progressive border-fill component.
 * - Hover: starts at the edge point nearest cursor entry and draws both ways in 1.5s.
 * - Early leave: smoothly retracts from its current progress (no jump).
 * - Keyboard focus: fills from top-left (offset 0).
 * - Touch: fills while finger is held without blocking scrolling or taps.
 * - Reduced motion: instant accent border highlight.
 */
const BorderFill: React.FC<BorderFillProps> = ({
  radius = 12,
  strokeWidth = 1.5,
  as = 'div',
  className = '',
  id,
  children,
  style,
  onMouseMove,
  onMouseLeave,
  'data-robot-avoid': robotAvoid,
}) => {
  const wrapRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const activeRef = useRef(false);
  const startRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [progress, setProgress] = useState(0);
  const [start, setStart] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [instantActive, setInstantActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Measure element dimensions for crisp pixel-aligned SVG rounded rect
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((prev) =>
        Math.abs(prev.w - r.width) < 0.5 && Math.abs(prev.h - r.height) < 0.5
          ? prev
          : { w: r.width, h: r.height }
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const last = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      const dt = Math.min(64, now - last);

      let p = progressRef.current;
      if (activeRef.current) {
        p = Math.min(1, p + dt / FILL_DURATION_MS);
      } else {
        p = Math.max(0, p - dt / RETRACT_DURATION_MS);
      }

      progressRef.current = p;
      setProgress(p);

      const done =
        (activeRef.current && p >= 1) || (!activeRef.current && p <= 0);
      if (done) {
        rafRef.current = null;
        lastFrameRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startFromPoint = (clientX: number, clientY: number) => {
    if (reducedMotion) {
      setInstantActive(true);
      return;
    }
    const el = wrapRef.current;
    if (el && progressRef.current <= 0.02) {
      const r = el.getBoundingClientRect();
      const s = nearestPerimeterStart(
        clientX - r.left,
        clientY - r.top,
        r.width,
        r.height,
        radius
      );
      startRef.current = s;
      setStart(s);
    }
    activeRef.current = true;
    ensureLoop();
  };

  const retract = () => {
    if (reducedMotion) {
      setInstantActive(false);
      return;
    }
    activeRef.current = false;
    ensureLoop();
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    startFromPoint(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') {
      startFromPoint(e.clientX, e.clientY);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'touch') {
      retract();
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') retract();
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    // Only fill from top-left when keyboard focus enters this wrapper/control
    if (e.target.matches?.(':focus-visible')) {
      if (reducedMotion) {
        setInstantActive(true);
        return;
      }
      startRef.current = 0;
      setStart(0);
      activeRef.current = true;
      ensureLoop();
    }
  };

  const handleBlur = () => retract();

  const half = progress * 0.5;
  const inset = strokeWidth / 2;
  const rectW = Math.max(0, size.w - strokeWidth);
  const rectH = Math.max(0, size.h - strokeWidth);
  const clampedR = Math.min(radius, rectW / 2, rectH / 2);

  const Tag = as;

  return (
    <Tag
      ref={wrapRef as React.RefObject<HTMLDivElement & HTMLElement>}
      id={id}
      data-robot-avoid={robotAvoid}
      style={{
        ...style,
        borderColor: reducedMotion && instantActive ? 'var(--accent)' : style?.borderColor,
      }}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`relative ${className}`}
    >
      {children}

      {!reducedMotion && size.w > 0 && size.h > 0 && progress > 0.001 && (
        <svg
          aria-hidden="true"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          style={{ margin: 0 }}
          className="pointer-events-none absolute inset-0 z-10 overflow-visible"
        >
          {/* Clockwise half from entry point */}
          <rect
            x={inset}
            y={inset}
            width={rectW}
            height={rectH}
            rx={clampedR}
            ry={clampedR}
            fill="none"
            pathLength={1}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${half} ${1 - half}`}
            strokeDashoffset={-start}
            style={{ stroke: 'var(--accent)' }}
          />
          {/* Counter-clockwise half from entry point */}
          <rect
            x={inset}
            y={inset}
            width={rectW}
            height={rectH}
            rx={clampedR}
            ry={clampedR}
            fill="none"
            pathLength={1}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${half} ${1 - half}`}
            strokeDashoffset={-(start - half)}
            style={{ stroke: 'var(--accent)' }}
          />
        </svg>
      )}
    </Tag>
  );
};

export default BorderFill;
