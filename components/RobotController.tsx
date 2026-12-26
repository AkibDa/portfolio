import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import CableRobot from './CableRobot';
import EnergyIntroFallback from './EnergyIntroFallback';

const LazyRobot3DStage = React.lazy(() => import('./Robot3DStage'));

const SECTIONS = ['home', 'projects', 'experience', 'other-projects', 'skills', 'education', 'contact'];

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

class RobotErrorBoundary extends React.Component<
  { fallback: React.ReactNode; onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; onError: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    console.warn('[RobotController] 3D robot failed to load; using SVG fallback.', error);
    this.props.onError();
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const RobotFallbackButton: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const [sectionIdx, setSectionIdx] = useState(0);

  useEffect(() => {
    const updateSection = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight > 0 && scrollBottom >= docHeight - 24) {
        setSectionIdx(SECTIONS.length - 1);
        return;
      }
      const anchorY = window.innerHeight * 0.35;
      let active = 0;
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i]);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchorY) active = i;
      }
      setSectionIdx(active);
    };
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateSection);
      window.removeEventListener('resize', updateSection);
    };
  }, []);

  const isLast = sectionIdx === SECTIONS.length - 1;
  const nextId = isLast ? SECTIONS[0] : SECTIONS[sectionIdx + 1];

  const handleClick = () => {
    if (isLast) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else {
      document.getElementById(nextId)?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  if (reducedMotion) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface border border-border text-ink text-xs font-semibold shadow-md hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        {isLast ? (
          <>
            <ArrowUp size={14} aria-hidden="true" />
            Back to top
          </>
        ) : (
          <>
            Next section
            <ArrowDown size={14} aria-hidden="true" />
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isLast ? 'Back to top' : 'Scroll to next section'}
      className="fixed bottom-4 right-4 z-40 w-12 h-12 flex items-center justify-center rounded-xl bg-surface/90 border border-border shadow-md hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <CableRobot width={36} pose={isLast ? 'pointUp' : 'idle'} />
    </button>
  );
};

interface RobotControllerProps {
  isDarkMode: boolean;
}

const RobotController: React.FC<RobotControllerProps> = ({ isDarkMode }) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [webglOk, setWebglOk] = useState<boolean>(() =>
    typeof window !== 'undefined' ? detectWebGL() : false
  );
  const [failed, setFailed] = useState(false);
  const [showCssIntro, setShowCssIntro] = useState(false);
  const [skip3DIntro, setSkip3DIntro] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    setWebglOk(detectWebGL());
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // If 3D robot isn't ready within 1s, play lightweight CSS/SVG energy blast intro instead
  useEffect(() => {
    if (reducedMotion || !webglOk || failed) return;
    const t = window.setTimeout(() => {
      if (!readyRef.current) {
        setSkip3DIntro(true);
        setShowCssIntro(true);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [reducedMotion, webglOk, failed]);

  const handleReady = useCallback(() => {
    readyRef.current = true;
  }, []);

  const handleFail = useCallback(() => {
    setFailed(true);
  }, []);

  const handleCssIntroDone = useCallback(() => {
    setShowCssIntro(false);
  }, []);

  if (reducedMotion || !webglOk || failed) {
    return <RobotFallbackButton reducedMotion={reducedMotion} />;
  }

  return (
    <>
      {showCssIntro && <EnergyIntroFallback onComplete={handleCssIntroDone} />}
      <RobotErrorBoundary
        fallback={<RobotFallbackButton reducedMotion={false} />}
        onError={handleFail}
      >
        <Suspense fallback={null}>
          <LazyRobot3DStage
            isDarkMode={isDarkMode}
            skipIntro={skip3DIntro}
            onReady={handleReady}
            onFail={handleFail}
          />
        </Suspense>
      </RobotErrorBoundary>
    </>
  );
};

export default RobotController;
