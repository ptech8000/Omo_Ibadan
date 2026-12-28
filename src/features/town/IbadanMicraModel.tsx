import { CustomGlbOrFallback } from './CustomGlbModel';

interface IbadanMicraModelProps {
  isNight?: boolean;
  scale?: number;
}

/**
 * Authentic Stylized 3D Ibadan Nissan Micra (K11 Hatchback) Taxi:
 * Automatically loads `public/models/cars/micra.glb` (or `car_micra.glb`) if provided,
 * falling back seamlessly to the built-in Oyo State yellow-and-maroon K11 Micra!
 */
export function IbadanMicraModel({ isNight = false, scale = 1 }: IbadanMicraModelProps) {
  return (
    <CustomGlbOrFallback
      candidates={['cars/car_micra', 'cars/micra', 'micra']}
      targetLength={1.82}
      scale={scale}
      fallback={
        <group scale={scale}>
      {/* Front & Rear Black Bumpers */}
      <mesh position={[0, 0.24, 0.86]} castShadow>
        <boxGeometry args={[0.94, 0.16, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, -0.84]} castShadow>
        <boxGeometry args={[0.94, 0.16, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Main Lower Chassis — Vibrant Ibadan Taxi Yellow */}
      <mesh position={[0, 0.38, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.94, 0.34, 1.62]} />
        <meshStandardMaterial color="#facc15" roughness={0.38} metalness={0.18} />
      </mesh>

      {/* Signature Oyo Maroon / Wine Side Band & Door Accent */}
      <mesh position={[0, 0.32, 0.02]}>
        <boxGeometry args={[0.96, 0.11, 1.56]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.45} />
      </mesh>

      {/* Compact Sloped Front Hood (K11 Micra nose) */}
      <mesh position={[0, 0.49, 0.56]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[0.88, 0.16, 0.52]} />
        <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Rounded Bubble Hatchback Cabin (Yellow base + Maroon Roof) */}
      <mesh position={[0, 0.72, -0.14]} castShadow>
        <boxGeometry args={[0.84, 0.36, 0.98]} />
        <meshStandardMaterial color="#facc15" roughness={0.38} />
      </mesh>
      {/* Iconic Maroon/Wine Top Roof */}
      <mesh position={[0, 0.92, -0.15]} castShadow>
        <boxGeometry args={[0.82, 0.08, 0.92]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
      </mesh>

      {/* Sloped Front Windshield */}
      <mesh position={[0, 0.72, 0.36]} rotation={[-0.36, 0, 0]}>
        <boxGeometry args={[0.76, 0.34, 0.05]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.6} />
      </mesh>

      {/* Sloped Rear Hatchback Window */}
      <mesh position={[0, 0.71, -0.64]} rotation={[0.32, 0, 0]}>
        <boxGeometry args={[0.74, 0.32, 0.05]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.2} metalness={0.5} />
      </mesh>

      {/* Side Door Windows (Left & Right) */}
      {[-0.43, 0.43].map((sx, i) => (
        <mesh key={i} position={[sx, 0.73, -0.14]}>
          <boxGeometry args={[0.03, 0.25, 0.82]} />
          <meshStandardMaterial color="#0c4a6e" roughness={0.2} metalness={0.5} />
        </mesh>
      ))}

      {/* Side Mirrors */}
      {[-0.51, 0.51].map((mx, i) => (
        <mesh key={i} position={[mx, 0.62, 0.26]} castShadow>
          <boxGeometry args={[0.1, 0.08, 0.08]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      ))}

      {/* Glowing Roof TAXI Sign */}
      <mesh position={[0, 1.02, 0.02]} castShadow>
        <boxGeometry args={[0.34, 0.13, 0.16]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#facc15"
          emissiveIntensity={isNight ? 1.5 : 0.45}
        />
      </mesh>

      {/* Front Grille & Oyo/Nigeria Plate */}
      <mesh position={[0, 0.38, 0.84]}>
        <boxGeometry args={[0.42, 0.14, 0.04]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 0.24, 0.92]}>
        <boxGeometry args={[0.26, 0.08, 0.02]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.26, 0.935]}>
        <boxGeometry args={[0.24, 0.025, 0.01]} />
        <meshStandardMaterial color="#059669" />
      </mesh>

      {/* Rounded K11 Oval Headlights */}
      {[-0.32, 0.32].map((hx, i) => (
        <mesh key={i} position={[hx, 0.41, 0.84]}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 10]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fef08a"
            emissiveIntensity={isNight ? 2.0 : 0.4}
          />
        </mesh>
      ))}

      {/* Red Taillights */}
      {[-0.33, 0.33].map((tx, i) => (
        <mesh key={i} position={[tx, 0.41, -0.82]}>
          <boxGeometry args={[0.16, 0.11, 0.04]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#dc2626"
            emissiveIntensity={isNight ? 1.2 : 0.3}
          />
        </mesh>
      ))}

      {/* 4 Wheels with Silver Hubcaps */}
      {[
        [-0.47, 0.17, 0.5],
        [0.47, 0.17, 0.5],
        [-0.47, 0.17, -0.48],
        [0.47, 0.17, -0.48]
      ].map((w, i) => (
        <group key={i} position={w as [number, number, number]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.13, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <mesh
            position={[w[0] < 0 ? -0.07 : 0.07, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.09, 0.09, 0.02, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
      }
    />
  );
}
