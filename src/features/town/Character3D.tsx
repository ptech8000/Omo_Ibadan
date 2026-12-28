import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import type { CharacterAppearance } from '../../data/characters';
import {
  CustomCharacterGlbOrFallback,
  type CharacterAnimState
} from './CustomGlbModel';

interface Character3DProps {
  appearance: CharacterAppearance;
  modelId?: string;
  animState?: CharacterAnimState;
  label?: string;
  showLabel?: boolean;
  isPlayer?: boolean;
  isMoving?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
}

export function Character3D({
  appearance,
  modelId,
  animState,
  label,
  showLabel = true,
  isPlayer = false,
  isMoving = false,
  isSelected = false,
  onClick
}: Character3DProps) {
  const effectiveAnim: CharacterAnimState = animState ?? (isMoving ? 'walk' : 'idle');
  const glbCandidates = [
    ...(modelId ? [`characters/${modelId}`, modelId] : []),
    ...(isPlayer ? ['characters/player', 'player'] : []),
    'characters/human'
  ];
  const bodyRef = useRef<Group>(null);
  const leftLegRef = useRef<Group>(null);
  const rightLegRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (isMoving) {
      const swing = Math.sin(t * 11) * 0.65;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
      if (bodyRef.current) bodyRef.current.position.y = Math.abs(Math.sin(t * 11)) * 0.08;
    } else {
      const idle = Math.sin(t * 2.4) * 0.03;
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.82;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.82;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.82;
      if (rightArmRef.current) rightArmRef.current.rotation.x = idle;
      if (bodyRef.current) bodyRef.current.position.y = idle;
    }
  });

  return (
    <group
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Ground selection / player ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.32, 0.44, 18]} />
        <meshBasicMaterial
          color={isPlayer ? '#34d399' : isSelected ? '#fbbf24' : '#ffffff'}
          transparent
          opacity={isPlayer || isSelected ? 0.85 : 0.25}
        />
      </mesh>

      {/* Soft ground contact shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.3, 16]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.32} />
      </mesh>

      <CustomCharacterGlbOrFallback
        candidates={glbCandidates}
        animState={effectiveAnim}
        targetHeight={1.62}
        fallback={
          <group ref={bodyRef}>
        {/* Left Leg + Sneaker */}
        <group ref={leftLegRef} position={[-0.12, 0.42, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.24, 6, 10]} />
            <meshStandardMaterial color={appearance.pantsColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.38, 0.04]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
        </group>

        {/* Right Leg + Sneaker */}
        <group ref={rightLegRef} position={[0.12, 0.42, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.24, 6, 10]} />
            <meshStandardMaterial color={appearance.pantsColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.38, 0.04]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
        </group>

        {/* Torso / Outfit + Rounded Shoulders + Neck */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.42, 0.52, 0.25]} />
          <meshStandardMaterial color={appearance.outfitColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.96, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.12, 0.28, 6, 10]} />
          <meshStandardMaterial color={appearance.outfitColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.04, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 0.12, 10]} />
          <meshStandardMaterial color={appearance.skinColor} roughness={0.65} />
        </mesh>

        {/* Ankara / Sash Accent Strip */}
        <mesh position={[0, 0.72, 0.132]}>
          <boxGeometry args={[0.14, 0.46, 0.02]} />
          <meshStandardMaterial color={appearance.accentColor} roughness={0.6} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.29, 0.9, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.26, 6, 10]} />
            <meshStandardMaterial color={appearance.outfitColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.38, 0]} castShadow>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color={appearance.skinColor} roughness={0.65} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.29, 0.9, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.26, 6, 10]} />
            <meshStandardMaterial color={appearance.outfitColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.38, 0]} castShadow>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color={appearance.skinColor} roughness={0.65} />
          </mesh>
        </group>

        {/* Head with realistic eyes & warm smile */}
        <group position={[0, 1.22, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.23, 16, 16]} />
            <meshStandardMaterial color={appearance.skinColor} roughness={0.6} />
          </mesh>

          {/* Eyes (White sclera + dark pupil) */}
          {[-0.075, 0.075].map((ex, i) => (
            <group key={i} position={[ex, 0.03, 0.198]}>
              <mesh>
                <sphereGeometry args={[0.036, 8, 8]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.022]}>
                <sphereGeometry args={[0.021, 8, 8]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
            </group>
          ))}
          {/* Warm Smile */}
          <mesh position={[0, -0.075, 0.215]}>
            <boxGeometry args={[0.09, 0.018, 0.015]} />
            <meshBasicMaterial color="#3f1d0b" />
          </mesh>

          {/* Headgear / Hairstyles */}
          {appearance.headgear === 'afro' && (
            <mesh position={[0, 0.1, -0.03]}>
              <dodecahedronGeometry args={[0.27, 1]} />
              <meshLambertMaterial color={appearance.hairColor} />
            </mesh>
          )}

          {appearance.headgear === 'fade' && (
            <mesh position={[0, 0.14, -0.02]}>
              <cylinderGeometry args={[0.21, 0.22, 0.14, 12]} />
              <meshLambertMaterial color={appearance.hairColor} />
            </mesh>
          )}

          {appearance.headgear === 'cap' && (
            <mesh position={[0.02, 0.17, 0]} rotation={[0, 0, -0.18]}>
              <cylinderGeometry args={[0.2, 0.22, 0.2, 12]} />
              <meshLambertMaterial color={appearance.accentColor} />
            </mesh>
          )}

          {appearance.headgear === 'gele' && (
            <group position={[0, 0.18, -0.02]}>
              <mesh rotation={[0.15, 0, 0]}>
                <torusGeometry args={[0.22, 0.1, 8, 16]} />
                <meshLambertMaterial color={appearance.accentColor} />
              </mesh>
              <mesh position={[0, 0.08, -0.04]}>
                <boxGeometry args={[0.42, 0.18, 0.14]} />
                <meshLambertMaterial color={appearance.outfitColor} />
              </mesh>
            </group>
          )}

          {appearance.headgear === 'hijab' && (
            <group>
              <mesh position={[0, 0.02, -0.04]}>
                <sphereGeometry args={[0.265, 12, 12]} />
                <meshLambertMaterial color={appearance.outfitColor} />
              </mesh>
              <mesh position={[0, -0.18, 0]}>
                <cylinderGeometry args={[0.22, 0.28, 0.18, 12]} />
                <meshLambertMaterial color={appearance.outfitColor} />
              </mesh>
            </group>
          )}
        </group>
      </group>
        }
      />

      {label && showLabel && (
        <Html position={[0, 1.82, 0]} center distanceFactor={13} zIndexRange={[1, 10]}>
          <button
            type="button"
            onClick={onClick}
            className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-md transition ${
              isPlayer
                ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                : isSelected
                  ? 'border-amber-300 bg-amber-400 text-slate-950'
                  : 'border-white/25 bg-slate-900/90 text-white hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        </Html>
      )}
    </group>
  );
}
