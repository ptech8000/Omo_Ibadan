import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

export type CharacterAnimState = 'idle' | 'walk' | 'sit' | 'sleep';

/**
 * Zero-network-error manifest of custom `.glb` models placed anywhere inside `public/models/`.
 * Supports:
 *  - `public/models/characters/<id>.glb` (Ready Player Me / Mixamo rigged humans)
 *  - `public/models/cars/<id>.glb` (Ibadan Micra, Keke Napep, Corolla, SUV)
 *  - `public/models/landmarks/<id>.glb` or `public/models/<id>.glb` (Blender / Polycam landmarks)
 */
const GLB_FILES = import.meta.glob('/public/models/**/*.glb', {
  query: '?url',
  import: 'default',
  eager: true
}) as Record<string, string>;

/** Resolves the first matching `.glb` URL from a prioritized list of logical keys */
export function resolveGlbUrl(candidates: string[]): string | null {
  for (const key of candidates) {
    const clean = key.replace(/^\/+/, '').replace(/\.glb$/i, '');
    const exact = GLB_FILES[`/public/models/${clean}.glb`];
    if (exact) return exact;
  }
  return null;
}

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

/** Auto-grounds a loaded GLB scene to y=0, enables shadows, and optionally normalizes height/size */
function prepareNormalizedObject(
  source: THREE.Object3D,
  options: { targetHeight?: number; targetLength?: number; scale?: number; skinned?: boolean }
) {
  const clone = options.skinned ? SkeletonUtils.clone(source) : source.clone(true);
  clone.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let factor = options.scale ?? 1;
  if (options.targetHeight && size.y > 0.001) {
    factor = (options.targetHeight / size.y) * (options.scale ?? 1);
  } else if (options.targetLength) {
    const maxHoriz = Math.max(size.x, size.z);
    if (maxHoriz > 0.001) {
      factor = (options.targetLength / maxHoriz) * (options.scale ?? 1);
    }
  }

  clone.scale.multiplyScalar(factor);
  // Recompute bounds after scaling so model rests cleanly at y = 0 centered on X/Z
  const scaledBox = new THREE.Box3().setFromObject(clone);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  clone.position.x -= scaledCenter.x;
  clone.position.z -= scaledCenter.z;
  clone.position.y -= scaledBox.min.y;

  return clone;
}

function LoadedStaticGlb({
  url,
  targetHeight,
  targetLength,
  scale = 1
}: {
  url: string;
  targetHeight?: number;
  targetLength?: number;
  scale?: number;
}) {
  const { scene } = useGLTF(url);
  const prepared = useMemo(
    () => prepareNormalizedObject(scene, { targetHeight, targetLength, scale }),
    [scene, targetHeight, targetLength, scale]
  );
  return <primitive object={prepared} />;
}

/** Matches Mixamo / Ready Player Me / Blender animation clip names cleanly */
function findClipName(names: string[], state: CharacterAnimState): string | null {
  if (names.length === 0) return null;
  const patterns: Record<CharacterAnimState, RegExp> = {
    walk: /walk|run|jog|move|stride|locomotion/i,
    sit: /sit|chair|sofa|couch/i,
    sleep: /sleep|lay|lying|rest|bed/i,
    idle: /idle|breath|stand|wait/i
  };
  const direct = names.find((n) => patterns[state].test(n));
  if (direct) return direct;
  const idleFallback = names.find((n) => patterns.idle.test(n));
  return idleFallback ?? names[0];
}

function LoadedAnimatedCharacterGlb({
  url,
  animState,
  targetHeight = 1.65
}: {
  url: string;
  animState: CharacterAnimState;
  targetHeight?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);

  const skinnedScene = useMemo(
    () => prepareNormalizedObject(scene, { targetHeight, skinned: true }),
    [scene, targetHeight]
  );

  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    const clip = findClipName(names, animState);
    if (!clip) return;
    const nextAction = actions[clip];
    if (!nextAction) return;

    nextAction.reset().fadeIn(0.22).play();
    return () => {
      nextAction.fadeOut(0.2);
    };
  }, [actions, names, animState]);

  return (
    <group ref={groupRef}>
      <primitive object={skinnedScene} />
    </group>
  );
}

/**
 * Loads a custom static `.glb` landmark or vehicle from `public/models/` if present,
 * falling back to the built-in procedural 3D mesh with ZERO 404 requests.
 */
export function CustomGlbOrFallback({
  landmarkType,
  candidates,
  fallback,
  targetHeight,
  targetLength,
  scale = 1
}: {
  landmarkType?: string;
  candidates?: string[];
  fallback: ReactNode;
  targetHeight?: number;
  targetLength?: number;
  scale?: number;
}) {
  const lookup =
    candidates ??
    (landmarkType ? [`landmarks/${landmarkType}`, landmarkType] : []);
  const url = resolveGlbUrl(lookup);
  if (!url) return <>{fallback}</>;

  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedStaticGlb
          url={url}
          targetHeight={targetHeight}
          targetLength={targetLength}
          scale={scale}
        />
      </Suspense>
    </GlbErrorBoundary>
  );
}

/**
 * Loads a rigged Mixamo / Ready Player Me `.glb` character from `public/models/characters/`
 * with automatic idle/walk/sit/sleep animation cross-fading, falling back cleanly if absent.
 */
export function CustomCharacterGlbOrFallback({
  candidates,
  animState,
  targetHeight = 1.62,
  fallback
}: {
  candidates: string[];
  animState: CharacterAnimState;
  targetHeight?: number;
  fallback: ReactNode;
}) {
  const url = resolveGlbUrl(candidates);
  if (!url) return <>{fallback}</>;

  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedAnimatedCharacterGlb
          url={url}
          animState={animState}
          targetHeight={targetHeight}
        />
      </Suspense>
    </GlbErrorBoundary>
  );
}
