import { Component, Suspense, type ReactNode, useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';

class GlbErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedGlb({ url, scale = 1 }: { url: string; scale?: number }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene.clone()} scale={scale} />;
}

/**
 * Automatically checks if a real-life Blender / Photo-to-3D .glb exists at `/models/<landmarkType>.glb`.
 * If present, renders the real .glb model; otherwise seamlessly renders the built-in procedural 3D model.
 */
export function CustomGlbOrFallback({
  landmarkType,
  fallback,
  scale = 1
}: {
  landmarkType: string;
  fallback: ReactNode;
  scale?: number;
}) {
  const [hasGlb, setHasGlb] = useState(false);
  const url = `/models/${landmarkType}.glb`;

  useEffect(() => {
    let active = true;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') ?? '';
        if (active && res.ok && !ct.includes('text/html')) {
          setHasGlb(true);
        }
      })
      .catch(() => {
        /* fallback to procedural model */
      });
    return () => {
      active = false;
    };
  }, [url]);

  if (!hasGlb) return <>{fallback}</>;

  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGlb url={url} scale={scale} />
      </Suspense>
    </GlbErrorBoundary>
  );
}
