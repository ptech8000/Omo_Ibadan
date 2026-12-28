import { Html } from '@react-three/drei';
import { IbadanMicraModel } from './IbadanMicraModel';
import { CustomGlbOrFallback } from './CustomGlbModel';

interface PlayerVehicle3DProps {
  carId: string;
  label: string;
  showLabel: boolean;
  isNight: boolean;
}

/**
 * Renders the player's equipped 3D Ibadan ride (Keke Napep, Micra, Corolla, or Jericho SUV)
 * with glowing headlights at night!
 */
export function PlayerVehicle3D({
  carId,
  label,
  showLabel,
  isNight
}: PlayerVehicle3DProps) {
  const isKeke = carId === 'car_keke';
  const isMicra = carId === 'car_micra';
  const isCorolla = carId === 'car_corolla';
  const isSuv = carId === 'car_suv';

  const bodyColor = isKeke
    ? '#fbbf24'
    : isMicra
      ? '#facc15'
      : isCorolla
        ? '#0ea5e9'
        : '#7c3aed';

  const roofColor = isKeke
    ? '#1e293b'
    : isMicra
      ? '#881337'
      : isCorolla
        ? '#e0f2fe'
        : '#4c1d95';

  const length = isKeke ? 1.25 : isSuv ? 2.15 : 1.75;
  const width = isKeke ? 0.82 : isSuv ? 1.12 : 0.96;
  const bodyH = isSuv ? 0.56 : 0.44;
  const cabinH = isSuv ? 0.48 : 0.36;

  return (
    <group>
      {/* Emerald player ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.9, 1.08, 22]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.85} />
      </mesh>

      {isMicra ? (
        <>
          <IbadanMicraModel isNight={isNight} scale={1.08} />
          {isNight && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 2.2]}>
              <planeGeometry args={[1.6, 2.6]} />
              <meshBasicMaterial color="#fef9c3" transparent opacity={0.24} />
            </mesh>
          )}
        </>
      ) : (
        <CustomGlbOrFallback
          candidates={[`cars/${carId}`, carId]}
          targetLength={length}
          fallback={
            <>
              {/* Main chassis */}
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[width, bodyH, length]} />
            <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.25} />
          </mesh>

          {/* Cabin / Roof */}
          <mesh position={[0, 0.38 + bodyH / 2 + cabinH / 2 - 0.04, -0.08]} castShadow>
            <boxGeometry args={[width * 0.88, cabinH, length * 0.62]} />
            <meshStandardMaterial color={roofColor} roughness={0.5} />
          </mesh>

          {/* Windshield */}
          <mesh position={[0, 0.38 + bodyH / 2 + cabinH / 2 - 0.06, length * 0.25]}>
            <boxGeometry args={[width * 0.78, cabinH * 0.75, 0.06]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.5} />
          </mesh>

          {/* Headlights (glow bright at night!) */}
          {[-width * 0.32, width * 0.32].map((hx, i) => (
            <mesh key={i} position={[hx, 0.4, length / 2 + 0.02]}>
              <boxGeometry args={[0.18, 0.12, 0.05]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fef08a"
                emissiveIntensity={isNight ? 1.8 : 0.4}
              />
            </mesh>
          ))}

          {/* Night headlight road beam cone */}
          {isNight && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, length / 2 + 1.4]}>
              <planeGeometry args={[1.6, 2.6]} />
              <meshBasicMaterial color="#fef9c3" transparent opacity={0.22} />
            </mesh>
          )}

          {/* Wheels */}
          {[
            [-width / 2, 0.18, length * 0.32],
            [width / 2, 0.18, length * 0.32],
            [-width / 2, 0.18, -length * 0.32],
            [width / 2, 0.18, -length * 0.32]
          ].map((w, i) => (
            <mesh key={i} position={w as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.19, 0.19, 0.14, 10]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
          ))}
            </>
          }
        />
      )}

      {showLabel && (
        <Html position={[0, 1.65, 0]} center distanceFactor={13} zIndexRange={[1, 10]}>
          <div className="whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-md">
            🚗 {label}
          </div>
        </Html>
      )}
    </group>
  );
}
