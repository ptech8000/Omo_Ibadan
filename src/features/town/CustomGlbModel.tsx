import { Component, Suspense, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';

/**
 * Zero-network-error manifest of custom Blender / Photo-to-3D .glb files placed in `public/models/`.
 * Vite's import.meta.glob detects any `.glb` files at build/dev time with ZERO 404 HEAD requests!
 */
const GLB_FILES = import.meta.glob('/public/models/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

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
 * Automatically loads `/public/models/<landmarkType>.glb` if present on disk,
 * with zero 404 / ERR_ABORTED network requests when using the built-in procedural 3D model.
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
  const url = GLB_FILES[`/public/models/${landmarkType}.glb`];
  if (!url) return <>{fallback}</>;

  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGlb url={url} scale={scale} />
      </Suspense>
    </GlbErrorBoundary>
  );
}
