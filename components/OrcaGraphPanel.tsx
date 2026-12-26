import React, { Suspense, useRef } from 'react';
import OrcaGraphStatic from './OrcaGraphStatic';
import { useWebGLSlot } from './WebGLManager';

const LazyOrcaGraph3D = React.lazy(() => import('./OrcaGraph3D'));

interface ErrorBoundaryState {
  hasError: boolean;
}

class GraphErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('[OrcaGraphPanel] 3D graph failed to mount; showing SVG fallback.', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface OrcaGraphPanelProps {
  isDarkMode: boolean;
}

const OrcaGraphPanel: React.FC<OrcaGraphPanelProps> = ({ isDarkMode }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { isActive, markFailed } = useWebGLSlot('hero-orca', wrapperRef);

  return (
    <div ref={wrapperRef} className="w-full" data-robot-avoid="true">
      {!isActive ? (
        <OrcaGraphStatic />
      ) : (
        <GraphErrorBoundary fallback={<OrcaGraphStatic />}>
          <Suspense fallback={<OrcaGraphStatic />}>
            <LazyOrcaGraph3D
              isDarkMode={isDarkMode}
              onWebGLFail={markFailed}
            />
          </Suspense>
        </GraphErrorBoundary>
      )}
    </div>
  );
};

export default OrcaGraphPanel;
