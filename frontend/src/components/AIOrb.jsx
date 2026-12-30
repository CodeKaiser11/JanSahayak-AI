import { Component, Suspense, lazy, useState } from "react";
import {
  supportsWebGL,
  useIsCompactViewport,
  usePrefersReducedMotion,
} from "../utils/webgl";

const LazyAIOrbScene = lazy(() => import("./AIOrbScene"));

class OrbErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function OrbFallback({ reducedMotion = false, label = "AI assistant visual" }) {
  return (
    <div
      className={`orb-fallback${reducedMotion ? " reduced-motion" : ""}`}
      role="img"
      aria-label={label}
      data-testid="orb-fallback"
    >
      <span className="orb-halo" aria-hidden="true" />
      <span className="orb-ring orb-ring-cyan" aria-hidden="true" />
      <span className="orb-ring orb-ring-violet" aria-hidden="true" />
      <span className="orb-core" aria-hidden="true" />
    </div>
  );
}

function AIOrb({ label = "Interactive 3D AI digital assistant orb" }) {
  const reducedMotion = usePrefersReducedMotion();
  const isCompact = useIsCompactViewport(768);
  const [webglAvailable] = useState(() => supportsWebGL());

  const shouldRender3D = webglAvailable && !isCompact;

  return (
    <div
      className="ai-orb-container"
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-renderer={shouldRender3D ? "webgl" : "fallback"}
    >
      {shouldRender3D ? (
        <OrbErrorBoundary
          fallback={<OrbFallback reducedMotion={reducedMotion} label={label} />}
        >
          <Suspense
            fallback={<OrbFallback reducedMotion={reducedMotion} label={label} />}
          >
            <div className="ai-orb-canvas" aria-hidden="true">
              <LazyAIOrbScene reducedMotion={reducedMotion} />
            </div>
          </Suspense>
        </OrbErrorBoundary>
      ) : (
        <OrbFallback reducedMotion={reducedMotion} label={label} />
      )}
    </div>
  );
}

export default AIOrb;
