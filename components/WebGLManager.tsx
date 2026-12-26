import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type WebGLSlotId = 'hero-orca' | 'contrib-retrieval' | 'skills-cluster';

const SLOT_PRIORITY: WebGLSlotId[] = [
  'hero-orca',
  'contrib-retrieval',
  'skills-cluster',
];

interface WebGLContextValue {
  canUse3D: boolean;
  canUseHero3D: boolean;
  activeSlot: WebGLSlotId | null;
  reportVisibility: (id: WebGLSlotId, ratio: number) => void;
  markSlotFailed: (id: WebGLSlotId) => void;
}

const WebGLContext = createContext<WebGLContextValue>({
  canUse3D: false,
  canUseHero3D: false,
  activeSlot: null,
  reportVisibility: () => {},
  markSlotFailed: () => {},
});

/**
 * Probes WebGL availability and immediately releases the temporary context
 * so we do not leak a WebGL slot before React Three Fiber mounts.
 */
function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return true;
  } catch {
    return false;
  }
}

export const WebGLProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [canUse3D, setCanUse3D] = useState(false);
  const [canUseHero3D, setCanUseHero3D] = useState(false);
  const [failedSlots, setFailedSlots] = useState<Partial<Record<WebGLSlotId, boolean>>>({});
  const ratiosRef = useRef<Partial<Record<WebGLSlotId, number>>>({
    'hero-orca': 1,
  });
  const [ratios, setRatios] = useState<Partial<Record<WebGLSlotId, number>>>({
    'hero-orca': 1,
  });

  useEffect(() => {
    const mobileMQ = window.matchMedia('(max-width: 767px)');
    const motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webglOk = detectWebGL();

    if (!webglOk) {
      console.warn('[WebGLManager] WebGL is unavailable in this browser; using SVG fallbacks.');
    }

    const update = () => {
      // Hero 3D ORCA graph runs on BOTH mobile and desktop (only off for reduced motion or no WebGL)
      setCanUseHero3D(webglOk && !motionMQ.matches);
      // Secondary 3D scenes stay desktop-only for mobile perf
      setCanUse3D(webglOk && !mobileMQ.matches && !motionMQ.matches);
    };

    update();
    mobileMQ.addEventListener('change', update);
    motionMQ.addEventListener('change', update);
    return () => {
      mobileMQ.removeEventListener('change', update);
      motionMQ.removeEventListener('change', update);
    };
  }, []);

  const reportVisibility = useCallback((id: WebGLSlotId, ratio: number) => {
    if (ratiosRef.current[id] === ratio) return;
    ratiosRef.current[id] = ratio;
    setRatios({ ...ratiosRef.current });
  }, []);

  const markSlotFailed = useCallback((id: WebGLSlotId) => {
    console.warn(`[WebGLManager] Slot "${id}" lost its WebGL context; falling back to static view for this slot.`);
    setFailedSlots((prev) => ({ ...prev, [id]: true }));
  }, []);

  const activeSlot = useMemo<WebGLSlotId | null>(() => {
    if (!canUseHero3D) return null;

    let best: WebGLSlotId | null = null;
    let bestRatio = 0.05;

    for (const id of SLOT_PRIORITY) {
      if (id === 'contrib-retrieval' && !canUse3D) continue;
      if (failedSlots[id]) continue;
      const r = ratios[id] ?? 0;
      if (r > bestRatio) {
        bestRatio = r;
        best = id;
      }
    }

    if (!best && !failedSlots['hero-orca'] && typeof window !== 'undefined' && window.scrollY < 450) {
      return 'hero-orca';
    }

    return best;
  }, [canUseHero3D, canUse3D, ratios, failedSlots]);

  const value = useMemo<WebGLContextValue>(
    () => ({ canUse3D, canUseHero3D, activeSlot, reportVisibility, markSlotFailed }),
    [canUse3D, canUseHero3D, activeSlot, reportVisibility, markSlotFailed]
  );

  return (
    <WebGLContext.Provider value={value}>{children}</WebGLContext.Provider>
  );
};

export function useWebGLSlot(
  id: WebGLSlotId,
  ref: React.RefObject<HTMLElement | null>
): { isActive: boolean; canUse3D: boolean; markFailed: () => void } {
  const { canUse3D, canUseHero3D, activeSlot, reportVisibility, markSlotFailed } =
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
      { threshold: [0, 0.05, 0.15, 0.35, 0.6, 0.85, 1] }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [id, ref, reportVisibility]);

  const markFailed = useCallback(() => markSlotFailed(id), [id, markSlotFailed]);
  const allowed = id === 'contrib-retrieval' ? canUse3D : canUseHero3D;

  return {
    isActive: allowed && activeSlot === id,
    canUse3D: allowed,
    markFailed,
  };
}
