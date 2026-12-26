import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type WebGLSlotId = 'hero-orca' | 'contrib-retrieval' | 'skills-cluster';

const SLOT_PRIORITY: WebGLSlotId[] = [
  'hero-orca',
  'contrib-retrieval',
  'skills-cluster',
];

interface WebGLContextValue {
  canUse3D: boolean;
  activeSlot: WebGLSlotId | null;
  reportVisibility: (id: WebGLSlotId, ratio: number) => void;
  markFailed: () => void;
}

const WebGLContext = createContext<WebGLContextValue>({
  canUse3D: false,
  activeSlot: null,
  reportVisibility: () => {},
  markFailed: () => {},
});

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export const WebGLProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [canUse3D, setCanUse3D] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ratios, setRatios] = useState<Partial<Record<WebGLSlotId, number>>>({
    'hero-orca': 1,
  });

  useEffect(() => {
    const mobileMQ = window.matchMedia('(max-width: 767px)');
    const motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webglOk = detectWebGL();

    const update = () => {
      setCanUse3D(webglOk && !failed && !mobileMQ.matches && !motionMQ.matches);
    };

    update();
    mobileMQ.addEventListener('change', update);
    motionMQ.addEventListener('change', update);
    return () => {
      mobileMQ.removeEventListener('change', update);
      motionMQ.removeEventListener('change', update);
    };
  }, [failed]);

  const reportVisibility = useCallback((id: WebGLSlotId, ratio: number) => {
    setRatios((prev) => {
      if (prev[id] === ratio) return prev;
      return { ...prev, [id]: ratio };
    });
  }, []);

  const markFailed = useCallback(() => setFailed(true), []);

  const activeSlot = useMemo<WebGLSlotId | null>(() => {
    if (!canUse3D) return null;
    let best: WebGLSlotId | null = null;
    let bestRatio = 0.05;
    for (const id of SLOT_PRIORITY) {
      const r = ratios[id] ?? 0;
      if (r > bestRatio) {
        bestRatio = r;
        best = id;
      }
    }
    return best;
  }, [canUse3D, ratios]);

  const value = useMemo<WebGLContextValue>(
    () => ({ canUse3D, activeSlot, reportVisibility, markFailed }),
    [canUse3D, activeSlot, reportVisibility, markFailed]
  );

  return (
    <WebGLContext.Provider value={value}>{children}</WebGLContext.Provider>
  );
};

export function useWebGLSlot(
  id: WebGLSlotId,
  ref: React.RefObject<HTMLElement | null>
): { isActive: boolean; canUse3D: boolean; markFailed: () => void } {
  const { canUse3D, activeSlot, reportVisibility, markFailed } =
    useContext(WebGLContext);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          reportVisibility(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      reportVisibility(id, 0);
    };
  }, [id, ref, reportVisibility]);

  return {
    isActive: canUse3D && activeSlot === id,
    canUse3D,
    markFailed,
  };
}
