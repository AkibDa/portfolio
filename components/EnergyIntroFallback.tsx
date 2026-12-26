import React, { useCallback, useEffect, useRef, useState } from 'react';
import CableRobot from './CableRobot';

interface EnergyIntroFallbackProps {
  onComplete: () => void;
}

const DURATION_MS = 3800;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Lightweight CSS/SVG version of the energy blast intro.
 * Played when the lazy 3D robot chunk takes >1s to load so slow phones still
 * see the full smooth sequence (no strobing, 100dvh, skippable with any input).
 */
const EnergyIntroFallback: React.FC<EnergyIntroFallbackProps> = ({
  onComplete,
}) => {
  const doneRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [p, setP] = useState(0);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const startY = window.scrollY;
    const skip = () => finish();
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 2) finish();
    };

    window.addEventListener('pointerdown', skip, { passive: true });
    window.addEventListener('keydown', skip, { passive: true });
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchstart', skip, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const start = performance.now();
    const tick = (now: number) => {
      if (doneRef.current) return;
      const t = (now - start) / DURATION_MS;
      if (t >= 1) {
        finish();
        return;
      }
      setP(t);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchstart', skip);
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [finish]);

  // 4 smooth stages: approach (0–0.25), charge (0.25–0.55), blast fill (0.55–0.74), ring reveal (0.74–1)
  const approachT = easeInOutCubic(Math.min(1, p / 0.25));
  const chargeT = p < 0.25 ? 0 : Math.min(1, (p - 0.25) / 0.3);
  const fireT = p < 0.55 ? 0 : easeInOutCubic(Math.min(1, (p - 0.55) / 0.19));
  const revealT = p < 0.74 ? 0 : easeInOutCubic(Math.min(1, (p - 0.74) / 0.26));

  const robotLeft = p < 0.25 ? 88 - 38 * approachT : p < 0.74 ? 50 : 50 + 36 * revealT;
  const robotTop = p < 0.25 ? 14 + 34 * approachT : p < 0.74 ? 48 : 48 + 34 * revealT;
  const robotScale = p < 0.25 ? 0.55 + 0.85 * approachT : p < 0.74 ? 1.4 : 1.4 - 0.65 * revealT;

  const orbRadius = p < 0.55 ? 18 + 36 * chargeT : 54 + 1400 * fireT;
  const bgCoverOpacity = p < 0.74 ? 1 : Math.max(0, 1 - revealT);
  const ringHolePct = revealT * 140;

  return (
    <div
      role="presentation"
      onClick={finish}
      className="fixed top-0 left-0 w-screen h-[100dvh] z-[120] overflow-hidden select-none cursor-pointer"
    >
      {/* Solid bg layer that opens outward as a radial ring */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-bg"
        style={{
          opacity: bgCoverOpacity,
          WebkitMaskImage:
            revealT > 0
              ? `radial-gradient(circle at 50% 50%, transparent ${ringHolePct}%, black ${ringHolePct + 14}%)`
              : undefined,
          maskImage:
            revealT > 0
              ? `radial-gradient(circle at 50% 50%, transparent ${ringHolePct}%, black ${ringHolePct + 14}%)`
              : undefined,
        }}
      />

      {/* Single smooth accent blast filling outward, then opening as a ring */}
      {(chargeT > 0 || fireT > 0) && (
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
          style={{
            width: orbRadius * 2,
            height: orbRadius * 2,
            background:
              revealT > 0
                ? 'radial-gradient(circle, transparent 58%, var(--accent) 78%, transparent 100%)'
                : 'radial-gradient(circle, #FFFFFF 0%, var(--accent) 42%, transparent 72%)',
            opacity: revealT > 0 ? Math.max(0, 0.85 * (1 - revealT)) : 0.28 + 0.7 * Math.max(chargeT * 0.45, fireT),
          }}
        />
      )}

      {/* Robot + swirling charge ring */}
      <div
        aria-hidden="true"
        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          left: `${robotLeft}%`,
          top: `${robotTop}%`,
          transform: `translate(-50%, -50%) scale(${robotScale})`,
          opacity: fireT > 0.7 ? Math.max(0, 1 - (fireT - 0.7) * 2.5) : 1,
        }}
      >
        {chargeT > 0 && fireT === 0 && (
          <div
            className="absolute inset-0 -m-4 rounded-full border border-dashed"
            style={{
              borderColor: 'var(--accent)',
              opacity: chargeT * 0.8,
              transform: `rotate(${p * 720}deg)`,
            }}
          />
        )}
        <CableRobot width={56} pose={chargeT > 0 ? 'swing' : 'idle'} />
      </div>

      {/* Skip hint */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center pointer-events-none">
        <span className="font-mono text-[11px] px-3 py-1 rounded-full bg-surface/90 border border-border text-muted">
          Tap, scroll, or press any key to skip
        </span>
      </div>
    </div>
  );
};

export default EnergyIntroFallback;
