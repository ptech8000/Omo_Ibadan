import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import type { DpadVector } from './TownCanvas3D';
import { getNaturalLighting, type IbadanWeather } from './IbadanSkyAndWeather3D';

export interface CarInterior3DProps {
  carId: string;
  carName: string;
  gameMinutes: number;
  weather: IbadanWeather;
  dpadVector: DpadVector;
  showLabels?: boolean;
  onHonk?: () => void;
  onExit: () => void;
}

/** Scrolling Ibadan road, palm trees, streetlamps & brown roofs visible through the windshield */
function ScrollingIbadanRoad({
  speed,
  steer,
  isNight,
  headlightsOn
}: {
  speed: number;
  steer: number;
  isNight: boolean;
  headlightsOn: boolean;
}) {
  const dashesRef = useRef<Group>(null);
  const propsRef = useRef<Group>(null);
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    offsetRef.current = (offsetRef.current + speed * delta * 14) % 8;
    if (dashesRef.current) {
      dashesRef.current.position.z = offsetRef.current;
      dashesRef.current.position.x = -steer * 0.45;
    }
    if (propsRef.current) {
      propsRef.current.position.z = offsetRef.current;
      propsRef.current.position.x = -steer * 0.45;
    }
  });

  return (
    <group position={[0, -0.58, -16]}>
      {/* Ibadan Sky Backdrop */}
      <mesh position={[0, 10, -28]}>
        <planeGeometry args={[90, 32]} />
        <meshBasicMaterial color={isNight ? '#091124' : '#38bdf8'} />
      </mesh>

      {/* Grass Verge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color={isNight ? '#0f291e' : '#166534'} roughness={0.95} />
      </mesh>

      {/* Asphalt Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[8.4, 70]} />
        <meshStandardMaterial color={isNight ? '#111827' : '#1e293b'} roughness={0.9} />
      </mesh>

      {/* Headlight Beam Pool on Road */}
      {headlightsOn && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9.5]}>
          <planeGeometry args={[5.2, 14]} />
          <meshBasicMaterial
            color="#fef9c3"
            transparent
            opacity={isNight ? 0.36 : 0.12}
          />
        </mesh>
      )}

      {/* Scrolling Center Yellow Dashes */}
      <group ref={dashesRef}>
        {[-24, -16, -8, 0, 8, 16, 24].map((z, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
            <planeGeometry args={[0.22, 3.2]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        ))}
      </group>

      {/* Scrolling Ibadan Streetlamps, Trees & Brown Roofs on Both Sides */}
      <group ref={propsRef}>
        {[-24, -16, -8, 0, 8, 16].map((z, i) => (
          <group key={i} position={[0, 0, z]}>
            {/* Left & Right Streetlamp Poles */}
            {[-4.9, 4.9].map((x, j) => (
              <group key={j} position={[x, 0, 0]}>
                <mesh position={[0, 2.2, 0]}>
                  <cylinderGeometry args={[0.07, 0.09, 4.4, 6]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
                <mesh position={[x < 0 ? 0.55 : -0.55, 4.25, 0]}>
                  <sphereGeometry args={[0.18, 8, 8]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive="#facc15"
                    emissiveIntensity={isNight ? 2.2 : 0.2}
                  />
                </mesh>
              </group>
            ))}

            {/* Ibadan Brown-Roof Houses along the avenue */}
            <group position={[-8.8, 0, -2]}>
              <mesh position={[0, 1.4, 0]}>
                <boxGeometry args={[3.4, 2.8, 3.8]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
              </mesh>
              <mesh position={[0, 3.3, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[2.9, 1.5, 4]} />
                <meshStandardMaterial color="#7c2d12" roughness={0.85} />
              </mesh>
            </group>

            <group position={[8.8, 0, 1.5]}>
              <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[3.6, 3.0, 3.6]} />
                <meshStandardMaterial color="#fef3c7" roughness={0.85} />
              </mesh>
              <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[3.0, 1.4, 4]} />
                <meshStandardMaterial color="#9a3412" roughness={0.85} />
              </mesh>
            </group>

            {/* Tropical Ibadan Tree */}
            <group position={[i % 2 === 0 ? -6.2 : 6.2, 0, 3]}>
              <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.16, 0.22, 2.4, 6]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              <mesh position={[0, 2.8, 0]}>
                <dodecahedronGeometry args={[1.1, 1]} />
                <meshStandardMaterial color="#15803d" />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Animated Cool AC Airflow Mist Particles (Corolla & SUV) */
function AcAirflowParticles({ active, y = 0.72 }: { active: boolean; y?: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((child, idx) => {
      const m = child as Mesh;
      const phase = (t * 1.4 + idx * 0.28) % 1;
      m.position.z = -1.05 + phase * 0.95;
      m.position.y = y + Math.sin(t * 4 + idx) * 0.04;
      const s = Math.sin(phase * Math.PI) * 0.9 + 0.1;
      m.scale.setScalar(s);
    });
  });

  if (!active) return null;
  return (
    <group ref={ref}>
      {[-0.22, -0.08, 0.08, 0.22, -0.15, 0.15].map((x, i) => (
        <mesh key={i} position={[x, y, -1.0]}>
          <sphereGeometry args={[0.028, 6, 6]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

/** 1. IBADAN KEKE NAPEP (3-Wheeler Tricycle Interior) */
function KekeNapepInterior({
  steer,
  speed,
  radioOn,
  showLabels
}: {
  steer: number;
  speed: number;
  radioOn: boolean;
  showLabels: boolean;
}) {
  const handleRef = useRef<Group>(null);
  const charmRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (handleRef.current) {
      handleRef.current.rotation.y = -steer * 0.52;
    }
    if (charmRef.current) {
      charmRef.current.rotation.z =
        Math.sin(clock.getElapsedTime() * (2.5 + speed * 3)) * 0.14 - steer * 0.22;
    }
  });

  return (
    <group>
      {/* Textured Black Rubber Floor Mat */}
      <mesh position={[0, -0.22, 0.25]} receiveShadow>
        <boxGeometry args={[1.48, 0.08, 2.5]} />
        <meshStandardMaterial color="#18181b" roughness={0.9} />
      </mesh>

      {/* Iconic Yellow Steel Front Cowl & Leg Shield */}
      <mesh position={[0, 0.34, -1.12]} castShadow>
        <boxGeometry args={[1.38, 1.05, 0.22]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Curved Lower Black Trim */}
      <mesh position={[0, 0.02, -0.98]}>
        <boxGeometry args={[1.32, 0.42, 0.16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Left & Right Yellow Side Door-Half Panels (Open Upper Sides!) */}
      {[-0.72, 0.72].map((sx, i) => (
        <mesh key={i} position={[sx, 0.12, 0.22]}>
          <boxGeometry args={[0.08, 0.62, 2.3]} />
          <meshStandardMaterial color="#eab308" roughness={0.45} />
        </mesh>
      ))}

      {/* Tubular Steel Canopy Frame Posts */}
      {[
        [-0.68, 0.92, -0.96],
        [0.68, 0.92, -0.96],
        [-0.68, 0.92, 1.32],
        [0.68, 0.92, 1.32]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.032, 0.032, 1.48, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* Black Vinyl Canopy Roof Liner */}
      <mesh position={[0, 1.62, 0.18]}>
        <boxGeometry args={[1.46, 0.08, 2.42]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>

      {/* Front Windshield Frame + Clear Glass */}
      <mesh position={[0, 1.18, -1.04]}>
        <boxGeometry args={[1.28, 0.68, 0.03]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.18} roughness={0.1} />
      </mesh>

      {/* Motorcycle T-Handlebar & Analog Speedo Dial */}
      <group ref={handleRef} position={[0, 0.66, -0.82]}>
        {/* Steering Stem */}
        <mesh position={[0, -0.2, -0.05]} rotation={[0.25, 0, 0]}>
          <cylinderGeometry args={[0.038, 0.045, 0.44, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        {/* Crossbar */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.026, 0.026, 0.72, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Left & Right Rubber Grips */}
        {[-0.32, 0.32].map((gx, i) => (
          <mesh key={i} position={[gx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.036, 0.036, 0.16, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        ))}
        {/* Center Analog Speedo Gauge */}
        <mesh position={[0, 0.06, -0.02]} rotation={[-0.45, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0.085, -0.01]} rotation={[-0.45, 0, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.01, 16]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#facc15"
            emissiveIntensity={0.6 + speed * 0.8}
          />
        </mesh>
      </group>

      {/* Small Bluetooth Speaker / Ibadan FM Box on Cowl */}
      <mesh position={[0.42, 0.74, -0.98]}>
        <boxGeometry args={[0.24, 0.1, 0.08]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={radioOn ? '#10b981' : '#000000'}
          emissiveIntensity={radioOn ? 0.6 : 0}
        />
      </mesh>

      {/* Swinging "NO SHAKING • IBADAN" Canopy Charm */}
      <group ref={charmRef} position={[0, 1.52, -0.88]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, -0.19, 0]}>
          <boxGeometry args={[0.16, 0.1, 0.02]} />
          <meshStandardMaterial color="#10b981" />
        </mesh>
      </group>

      {/* Single Quilted Front Rider Seat */}
      <group position={[0, 0.14, -0.18]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.56, 0.14, 0.52]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.3, 0.22]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.54, 0.54, 0.12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        {/* Yellow Piping Trim */}
        <mesh position={[0, 0.58, 0.25]}>
          <boxGeometry args={[0.54, 0.05, 0.12]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      </group>

      {/* Iconic 3-Passenger Rear Bench Seat + Steel Grab Rail */}
      <group position={[0, 0.18, 0.96]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.34, 0.16, 0.52]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.36, 0.24]}>
          <boxGeometry args={[1.34, 0.62, 0.14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        {/* Yellow Rear Backrest Cushion Stripe */}
        <mesh position={[0, 0.42, 0.16]}>
          <boxGeometry args={[1.26, 0.12, 0.04]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
        {/* Chrome Passenger Grab Rail */}
        <mesh position={[0, 0.68, -0.45]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 1.28, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {showLabels && (
        <Html position={[0, 1.38, -0.85]} center distanceFactor={5} zIndexRange={[1, 10]}>
          <div className="whitespace-nowrap rounded-full border border-amber-300/70 bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300 shadow">
            🛺 NO SHAKING • IBADAN KEKE
          </div>
        </Html>
      )}
    </group>
  );
}

/** 2. CLASSIC IBADAN MICRA (K11 Yellow-Maroon Taxi Interior) */
function MicraTaxiInterior({
  steer,
  speed,
  radioOn,
  isNight,
  showLabels
}: {
  steer: number;
  speed: number;
  radioOn: boolean;
  isNight: boolean;
  showLabels: boolean;
}) {
  const wheelRef = useRef<Group>(null);
  const needleRef = useRef<Mesh>(null);
  const charmRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -steer * 0.9;
    }
    if (needleRef.current) {
      needleRef.current.rotation.z = 1.1 - speed * 2.0;
    }
    if (charmRef.current) {
      charmRef.current.rotation.z =
        Math.sin(clock.getElapsedTime() * 2.8) * 0.12 - steer * 0.2;
    }
  });

  return (
    <group>
      {/* Charcoal Carpet Floor */}
      <mesh position={[0, -0.24, 0.25]}>
        <boxGeometry args={[1.66, 0.08, 2.75]} />
        <meshStandardMaterial color="#18181b" roughness={0.95} />
      </mesh>

      {/* Rounded K11 Micra Charcoal Dashboard */}
      <mesh position={[0, 0.42, -1.06]} castShadow>
        <boxGeometry args={[1.64, 0.56, 0.54]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>
      {/* Upper Dash Hood Over Gauges (Left-Hand Drive — Nigeria!) */}
      <mesh position={[-0.42, 0.73, -1.02]}>
        <boxGeometry args={[0.56, 0.18, 0.36]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>

      {/* Glowing Amber Analog Speedometer & Fuel Dial */}
      <group position={[-0.42, 0.71, -0.83]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.02, 18]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={isNight ? 1.2 : 0.45}
          />
        </mesh>
        {/* Animated Red Speedometer Needle */}
        <mesh ref={needleRef} position={[0, 0, 0.018]}>
          <boxGeometry args={[0.015, 0.085, 0.01]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
        </mesh>
        {/* Fuel Gauge */}
        <mesh position={[0.2, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.02, 14]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={isNight ? 1.0 : 0.35}
          />
        </mesh>
      </group>

      {/* 3-Spoke Classic Micra Steering Wheel */}
      <group ref={wheelRef} position={[-0.42, 0.62, -0.62]} rotation={[0.32, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.21, 0.024, 10, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        {/* Center Horn Pad */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.035, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* 3 Spokes */}
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.035, 0.18, 0.022]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.38, 0.035, 0.022]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* Center Fresh FM 105.9 Ibadan Stereo / Cassette Unit */}
      <group position={[0.05, 0.56, -0.78]}>
        <mesh>
          <boxGeometry args={[0.32, 0.13, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0.01, 0.03]}>
          <planeGeometry args={[0.24, 0.055]} />
          <meshStandardMaterial
            color={radioOn ? '#34d399' : '#334155'}
            emissive={radioOn ? '#10b981' : '#000000'}
            emissiveIntensity={radioOn ? 1.1 : 0}
          />
        </mesh>
      </group>

      {/* Oyo Taxi Fare Sticker on Passenger Glovebox */}
      <mesh position={[0.48, 0.54, -0.78]}>
        <boxGeometry args={[0.3, 0.14, 0.02]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>

      {/* Manual 5-Speed Gear Shifter & Handbrake */}
      <group position={[0.0, 0.02, -0.42]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.26, 0.16, 0.92]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        {/* Gear Stick */}
        <mesh position={[0, 0.26, -0.16]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.02, 0.3, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.42, -0.14]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
        </mesh>
        {/* Handbrake */}
        <mesh position={[0, 0.2, 0.18]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.04, 0.05, 0.28]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* Signature Yellow & Maroon Inner Door Panels */}
      {[-0.84, 0.84].map((sx, i) => (
        <group key={i} position={[sx, 0.28, 0.22]}>
          <mesh>
            <boxGeometry args={[0.08, 0.82, 2.6]} />
            <meshStandardMaterial color="#facc15" roughness={0.5} />
          </mesh>
          <mesh position={[sx < 0 ? 0.045 : -0.045, 0.02, 0]}>
            <boxGeometry args={[0.02, 0.36, 2.3]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* A-Pillars & Maroon-Trimmed Roof Liner + Dome Light */}
      {[-0.78, 0.78].map((px, i) => (
        <mesh key={i} position={[px, 1.05, -0.94]} rotation={[-0.34, 0, 0]}>
          <boxGeometry args={[0.09, 0.88, 0.09]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      ))}
      <mesh position={[0, 1.48, 0.22]}>
        <boxGeometry args={[1.66, 0.08, 2.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
      {/* Interior Dome Light */}
      <mesh position={[0, 1.42, 0.05]}>
        <boxGeometry args={[0.18, 0.03, 0.12]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={isNight ? 1.4 : 0.3}
        />
      </mesh>

      {/* Rearview Mirror + Swinging Nigerian Flag Ribbon */}
      <mesh position={[0, 1.32, -0.82]}>
        <boxGeometry args={[0.26, 0.075, 0.04]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <group ref={charmRef} position={[0, 1.28, -0.82]}>
        <mesh position={[-0.03, -0.1, 0]}>
          <boxGeometry args={[0.028, 0.14, 0.01]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.028, 0.14, 0.01]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.03, -0.1, 0]}>
          <boxGeometry args={[0.028, 0.14, 0.01]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
      </group>

      {/* Front Maroon-Striped Fabric Bucket Seats (Driver + Passenger) */}
      {[-0.42, 0.42].map((sx, i) => (
        <group key={i} position={[sx, 0.1, 0.08]}>
          <mesh>
            <boxGeometry args={[0.52, 0.15, 0.56]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.38, 0.24]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.5, 0.66, 0.13]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.4, 0.17]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.22, 0.54, 0.03]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.82, 0.28]}>
            <boxGeometry args={[0.24, 0.18, 0.1]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      ))}

      {/* Cozy Rear Passenger Bench */}
      <group position={[0, 0.14, 1.08]}>
        <mesh>
          <boxGeometry args={[1.48, 0.18, 0.52]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.38, 0.22]}>
          <boxGeometry args={[1.48, 0.64, 0.14]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
        </mesh>
      </group>

      {showLabels && radioOn && (
        <Html position={[0.05, 0.72, -0.76]} center distanceFactor={4.5} zIndexRange={[1, 10]}>
          <div className="whitespace-nowrap rounded-full border border-emerald-400/60 bg-slate-950/90 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300 shadow">
            📻 Fresh FM 105.9 Ibadan
          </div>
        </Html>
      )}
    </group>
  );
}

/** 3. RING ROAD SEDAN (Toyota Corolla Full-AC Interior) */
function CorollaSedanInterior({
  steer,
  speed,
  acOn,
  isNight,
  showLabels
}: {
  steer: number;
  speed: number;
  acOn: boolean;
  isNight: boolean;
  showLabels: boolean;
}) {
  const wheelRef = useRef<Group>(null);
  const needleRef = useRef<Mesh>(null);

  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -steer * 0.9;
    }
    if (needleRef.current) {
      needleRef.current.rotation.z = 1.15 - speed * 2.1;
    }
  });

  return (
    <group>
      {/* Plush Dark Slate Floor */}
      <mesh position={[0, -0.24, 0.25]}>
        <boxGeometry args={[1.76, 0.08, 2.9]} />
        <meshStandardMaterial color="#0f172a" roughness={0.95} />
      </mesh>

      {/* Two-Tone Slate & Beige Modern Dashboard */}
      <mesh position={[0, 0.44, -1.08]}>
        <boxGeometry args={[1.74, 0.54, 0.56]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.25, -0.84]}>
        <boxGeometry args={[1.72, 0.26, 0.14]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.65} />
      </mesh>
      {/* Brushed Silver Center Trim */}
      <mesh position={[0, 0.56, -0.79]}>
        <boxGeometry args={[0.46, 0.34, 0.04]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Optitron Ice-Blue Backlit Instrument Cluster */}
      <group position={[-0.46, 0.72, -0.84]}>
        <mesh>
          <boxGeometry args={[0.48, 0.18, 0.04]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        <mesh position={[-0.1, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.01, 18]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={isNight ? 1.4 : 0.75}
          />
        </mesh>
        <mesh ref={needleRef} position={[-0.1, 0, 0.036]}>
          <boxGeometry args={[0.012, 0.065, 0.008]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1} />
        </mesh>
        <mesh position={[0.1, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.01, 18]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={isNight ? 1.4 : 0.75}
          />
        </mesh>
      </group>

      {/* 7-Inch Infotainment Touchscreen (Ibadan Maps) */}
      <mesh position={[0, 0.62, -0.765]}>
        <boxGeometry args={[0.34, 0.19, 0.025]} />
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#0284c7"
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Dual AC Vents + Animated Cool Mist */}
      {[-0.12, 0.12].map((vx, i) => (
        <mesh key={i} position={[vx, 0.75, -0.78]}>
          <boxGeometry args={[0.16, 0.06, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      <AcAirflowParticles active={acOn} y={0.75} />

      {/* Leather 3-Spoke Corolla Steering Wheel */}
      <group ref={wheelRef} position={[-0.46, 0.62, -0.62]} rotation={[0.3, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.21, 0.025, 10, 26]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.036, 14]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[0.024, 0.005, 8, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.04, 0.18, 0.022]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.38, 0.036, 0.022]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
      </group>

      {/* Center Console + Automatic PRND Shifter + Chilled Water Bottle */}
      <group position={[0, 0.06, -0.22]}>
        <mesh>
          <boxGeometry args={[0.32, 0.24, 1.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* Automatic Gear Shifter */}
        <mesh position={[0, 0.22, -0.34]}>
          <cylinderGeometry args={[0.016, 0.016, 0.2, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.34, -0.34]}>
          <boxGeometry args={[0.07, 0.05, 0.09]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Cupholder with Chilled Water Bottle */}
        <mesh position={[0.06, 0.22, -0.04]}>
          <cylinderGeometry args={[0.035, 0.035, 0.18, 10]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.75} />
        </mesh>
      </group>

      {/* Side Doors (Slate + Beige Leather Armrests) */}
      {[-0.88, 0.88].map((sx, i) => (
        <group key={i} position={[sx, 0.28, 0.22]}>
          <mesh>
            <boxGeometry args={[0.09, 0.86, 2.75]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          <mesh position={[sx < 0 ? 0.05 : -0.05, -0.02, 0]}>
            <boxGeometry args={[0.04, 0.26, 2.4]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* A-Pillars & Cream Headliner */}
      {[-0.82, 0.82].map((px, i) => (
        <mesh key={i} position={[px, 1.06, -0.94]} rotation={[-0.36, 0, 0]}>
          <boxGeometry args={[0.09, 0.9, 0.09]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0.25]}>
        <boxGeometry args={[1.76, 0.08, 2.55]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.34, -0.82]}>
        <boxGeometry args={[0.28, 0.075, 0.04]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Beige Leatherette Front Bucket Seats */}
      {[-0.46, 0.46].map((sx, i) => (
        <group key={i} position={[sx, 0.12, 0.12]}>
          <mesh>
            <boxGeometry args={[0.56, 0.16, 0.58]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.4, 0.25]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.54, 0.68, 0.14]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.84, 0.29]}>
            <boxGeometry args={[0.26, 0.19, 0.11]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Spacious Rear Leatherette Bench */}
      <group position={[0, 0.15, 1.15]}>
        <mesh>
          <boxGeometry args={[1.56, 0.18, 0.56]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.4, 0.24]}>
          <boxGeometry args={[1.56, 0.66, 0.14]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
        </mesh>
      </group>

      {showLabels && (
        <Html position={[0, 0.78, -0.74]} center distanceFactor={4.5} zIndexRange={[1, 10]}>
          <div className="whitespace-nowrap rounded-full border border-sky-400/70 bg-slate-950/90 px-2.5 py-0.5 text-[9px] font-extrabold text-sky-300 shadow">
            {acOn ? '❄️ AC Chilling • Ring Road → Dugbe' : '🗺️ Ring Road → Dugbe GPS'}
          </div>
        </Html>
      )}
    </group>
  );
}

/** 4. JERICHO LUXURY SUV (Executive VIP Cruiser Interior) */
function LuxurySuvInterior({
  steer,
  speed,
  acOn,
  isNight,
  showLabels
}: {
  steer: number;
  speed: number;
  acOn: boolean;
  isNight: boolean;
  showLabels: boolean;
}) {
  const wheelRef = useRef<Group>(null);

  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -steer * 0.9;
    }
  });

  return (
    <group>
      {/* Wide Plush Espresso Carpet Floor */}
      <mesh position={[0, -0.26, 0.3]}>
        <boxGeometry args={[2.02, 0.09, 3.15]} />
        <meshStandardMaterial color="#1c1917" roughness={0.95} />
      </mesh>

      {/* Wide Executive Leather & Walnut Woodgrain Dashboard */}
      <mesh position={[0, 0.48, -1.12]}>
        <boxGeometry args={[1.98, 0.58, 0.6]} />
        <meshStandardMaterial color="#292524" roughness={0.5} />
      </mesh>
      {/* Glossy Walnut Woodgrain Fascia */}
      <mesh position={[0, 0.56, -0.81]}>
        <boxGeometry args={[1.92, 0.16, 0.04]} />
        <meshStandardMaterial color="#78350f" roughness={0.22} metalness={0.25} />
      </mesh>
      {/* Signature Purple/Gold Ambient LED Strip Across Dash */}
      <mesh position={[0, 0.47, -0.8]}>
        <boxGeometry args={[1.9, 0.022, 0.02]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#a855f7"
          emissiveIntensity={isNight ? 2.2 : 1.0}
        />
      </mesh>

      {/* Dual Widescreen Digital Cockpit (Driver Gauge + 12" Nav Display) */}
      <mesh position={[-0.5, 0.78, -0.85]}>
        <boxGeometry args={[0.58, 0.21, 0.035]} />
        <meshStandardMaterial
          color="#1e1b4b"
          emissive="#818cf8"
          emissiveIntensity={0.75 + speed * 0.6}
        />
      </mesh>
      <mesh position={[0.12, 0.78, -0.84]}>
        <boxGeometry args={[0.58, 0.23, 0.035]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive="#34d399"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* AC Mist Particles */}
      <AcAirflowParticles active={acOn} y={0.7} />

      {/* Heated Leather + Woodgrain Steering Wheel */}
      <group ref={wheelRef} position={[-0.5, 0.66, -0.62]} rotation={[0.28, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.22, 0.027, 10, 28]} />
          <meshStandardMaterial color="#451a03" roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.04, 16]} />
          <meshStandardMaterial color="#292524" />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.095, 0]}>
          <boxGeometry args={[0.045, 0.19, 0.024]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.4, 0.038, 0.024]} />
          <meshStandardMaterial color="#d6d3d1" metalness={0.7} />
        </mesh>
      </group>

      {/* Wide Executive Center Console Fridge + Rotary Drive Dial + Push-to-Start */}
      <group position={[0, 0.12, -0.18]}>
        <mesh>
          <boxGeometry args={[0.44, 0.34, 1.38]} />
          <meshStandardMaterial color="#292524" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.18, -0.15]}>
          <boxGeometry args={[0.38, 0.04, 0.85]} />
          <meshStandardMaterial color="#78350f" roughness={0.25} />
        </mesh>
        {/* Rotary Drive Mode Dial */}
        <mesh position={[0, 0.22, -0.32]}>
          <cylinderGeometry args={[0.045, 0.048, 0.04, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Glowing Red/Gold Push-to-Start Button */}
        <mesh position={[-0.14, 0.21, -0.46]}>
          <cylinderGeometry args={[0.028, 0.028, 0.02, 12]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      {/* Luxury Leather Doors with Ambient Purple LED Strips */}
      {[-1.0, 1.0].map((sx, i) => (
        <group key={i} position={[sx, 0.34, 0.26]}>
          <mesh>
            <boxGeometry args={[0.1, 0.96, 3.0]} />
            <meshStandardMaterial color="#292524" roughness={0.55} />
          </mesh>
          <mesh position={[sx < 0 ? 0.055 : -0.055, 0.12, 0]}>
            <boxGeometry args={[0.02, 0.025, 2.7]} />
            <meshStandardMaterial
              color="#c084fc"
              emissive="#a855f7"
              emissiveIntensity={isNight ? 2.0 : 0.9}
            />
          </mesh>
          <mesh position={[sx < 0 ? 0.055 : -0.055, -0.08, 0]}>
            <boxGeometry args={[0.045, 0.26, 2.5]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* A-Pillars & Panoramic Glass Sunroof */}
      {[-0.94, 0.94].map((px, i) => (
        <mesh key={i} position={[px, 1.15, -0.96]} rotation={[-0.32, 0, 0]}>
          <boxGeometry args={[0.1, 0.98, 0.1]} />
          <meshStandardMaterial color="#292524" />
        </mesh>
      ))}
      {/* Roof Frame Around Panoramic Sunroof */}
      {[-0.82, 0.82].map((rx, i) => (
        <mesh key={i} position={[rx, 1.64, 0.28]}>
          <boxGeometry args={[0.38, 0.09, 2.75]} />
          <meshStandardMaterial color="#1c1917" />
        </mesh>
      ))}
      <mesh position={[0, 1.64, -0.82]}>
        <boxGeometry args={[1.4, 0.09, 0.55]} />
        <meshStandardMaterial color="#1c1917" />
      </mesh>
      <mesh position={[0, 1.64, 1.35]}>
        <boxGeometry args={[1.4, 0.09, 0.6]} />
        <meshStandardMaterial color="#1c1917" />
      </mesh>
      {/* Tinted Panoramic Glass Sunroof */}
      <mesh position={[0, 1.66, 0.25]}>
        <boxGeometry args={[1.28, 0.03, 1.6]} />
        <meshStandardMaterial
          color={isNight ? '#1e1b4b' : '#7dd3fc'}
          transparent
          opacity={0.32}
          roughness={0.1}
        />
      </mesh>

      {/* Plush Quilted Cream Executive Captain Seats */}
      {[-0.54, 0.54].map((sx, i) => (
        <group key={i} position={[sx, 0.14, 0.14]}>
          <mesh>
            <boxGeometry args={[0.62, 0.18, 0.62]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.44, 0.26]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[0.6, 0.74, 0.16]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.92, 0.3]}>
            <boxGeometry args={[0.28, 0.21, 0.12]} />
            <meshStandardMaterial color="#fde68a" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Rear VIP Executive Captain Seats */}
      {[-0.54, 0.54].map((sx, i) => (
        <group key={i} position={[sx, 0.18, 1.28]}>
          <mesh>
            <boxGeometry args={[0.62, 0.19, 0.6]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.44, 0.25]}>
            <boxGeometry args={[0.6, 0.74, 0.16]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.48} />
          </mesh>
        </group>
      ))}

      {showLabels && (
        <Html position={[0.12, 0.98, -0.82]} center distanceFactor={4.5} zIndexRange={[1, 10]}>
          <div className="whitespace-nowrap rounded-full border border-purple-400/70 bg-slate-950/90 px-2.5 py-0.5 text-[9px] font-extrabold text-purple-200 shadow">
            ✨ VIP Cockpit • Jericho GRA → Bodija {acOn ? '• ❄️ Dual AC' : ''}
          </div>
        </Html>
      )}
    </group>
  );
}

function CarCabinScene({
  carId,
  gameMinutes,
  weather,
  dpadVector,
  cruising,
  headlightsOn,
  acOrRadioOn,
  showLabels
}: {
  carId: string;
  gameMinutes: number;
  weather: IbadanWeather;
  dpadVector: DpadVector;
  cruising: boolean;
  headlightsOn: boolean;
  acOrRadioOn: boolean;
  showLabels: boolean;
}) {
  const keysRef = useRef<Set<string>>(new Set());
  const [steer, setSteer] = useState(0);
  const [speed, setSpeed] = useState(0.55);
  const steerRef = useRef(0);
  const speedRef = useRef(0.55);

  const { isNight } = getNaturalLighting(gameMinutes, weather);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => keysRef.current.add(e.key.toLowerCase());
    const onUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((_, delta) => {
    const k = keysRef.current;
    let targetSteer = 0;
    if (k.has('a') || k.has('arrowleft') || dpadVector.x < -0.2) targetSteer = -1;
    if (k.has('d') || k.has('arrowright') || dpadVector.x > 0.2) targetSteer = 1;

    const maxSpeed =
      carId === 'car_suv' ? 1.4 : carId === 'car_corolla' ? 1.2 : carId === 'car_micra' ? 1.0 : 0.78;
    let targetSpeed = cruising ? maxSpeed * 0.55 : 0;
    if (k.has('w') || k.has('arrowup') || dpadVector.z < -0.2) targetSpeed = maxSpeed;
    if (k.has('s') || k.has('arrowdown') || dpadVector.z > 0.2) targetSpeed = 0;

    steerRef.current += (targetSteer - steerRef.current) * Math.min(1, delta * 7);
    speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, delta * 3.5);

    if (Math.abs(steerRef.current - steer) > 0.02) setSteer(steerRef.current);
    if (Math.abs(speedRef.current - speed) > 0.02) setSpeed(speedRef.current);
  });

  return (
    <>
      <color attach="background" args={[isNight ? '#060c1a' : '#7dd3fc']} />
      <ambientLight intensity={isNight ? 0.55 : 0.95} color={isNight ? '#cbd5e1' : '#ffffff'} />
      <directionalLight
        position={[3, 8, 5]}
        intensity={isNight ? 0.5 : 1.15}
        color={isNight ? '#93c5fd' : '#fffbeb'}
      />
      {/* Warm Cabin Interior Fill Light */}
      <pointLight
        position={[0, 1.32, 0.1]}
        intensity={isNight ? 1.1 : 0.45}
        distance={5}
        color={carId === 'car_suv' ? '#e9d5ff' : '#fef3c7'}
      />

      <ScrollingIbadanRoad
        speed={speed}
        steer={steer}
        isNight={isNight}
        headlightsOn={headlightsOn}
      />

      {carId === 'car_keke' && (
        <KekeNapepInterior
          steer={steer}
          speed={speed}
          radioOn={acOrRadioOn}
          showLabels={showLabels}
        />
      )}
      {carId === 'car_micra' && (
        <MicraTaxiInterior
          steer={steer}
          speed={speed}
          radioOn={acOrRadioOn}
          isNight={isNight}
          showLabels={showLabels}
        />
      )}
      {carId === 'car_corolla' && (
        <CorollaSedanInterior
          steer={steer}
          speed={speed}
          acOn={acOrRadioOn}
          isNight={isNight}
          showLabels={showLabels}
        />
      )}
      {carId === 'car_suv' && (
        <LuxurySuvInterior
          steer={steer}
          speed={speed}
          acOn={acOrRadioOn}
          isNight={isNight}
          showLabels={showLabels}
        />
      )}

      {/* Orbit inside cabin so player can look around dashboard, seats & rear bench */}
      <OrbitControls
        target={[0, 0.58, -0.45]}
        enablePan={false}
        minDistance={0.65}
        maxDistance={2.35}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.75}
      />
    </>
  );
}

export function CarInterior3D({
  carId,
  carName,
  gameMinutes,
  weather,
  dpadVector,
  showLabels = true,
  onHonk,
  onExit
}: CarInterior3DProps) {
  const { isNight } = getNaturalLighting(gameMinutes, weather);
  const [cruising, setCruising] = useState(true);
  const [headlightsOn, setHeadlightsOn] = useState(isNight);
  const [acOrRadioOn, setAcOrRadioOn] = useState(true);

  const hasAc = carId === 'car_corolla' || carId === 'car_suv';

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Canvas
        dpr={[1, 1.75]}
        camera={{
          position: [carId === 'car_keke' ? 0 : -0.32, 0.98, 0.56],
          fov: 62
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          powerPreference: 'low-power'
        }}
      >
        <CarCabinScene
          carId={carId}
          gameMinutes={gameMinutes}
          weather={weather}
          dpadVector={dpadVector}
          cruising={cruising}
          headlightsOn={headlightsOn}
          acOrRadioOn={acOrRadioOn}
          showLabels={showLabels}
        />
      </Canvas>

      {/* Interactive Cockpit Control Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-3xl border border-emerald-400/35 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur-md">
          <div className="mr-1 hidden flex-col sm:flex">
            <span className="text-[11px] font-extrabold text-white">{carName}</span>
            <span className="text-[9px] text-slate-400">
              Drag to look around cabin • W/A/S/D to steer & rev
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCruising((c) => !c)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
              cruising
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {cruising ? '🚗 Driving' : '🅿️ Parked'}
          </button>

          <button
            type="button"
            onClick={() => setAcOrRadioOn((v) => !v)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
              acOrRadioOn
                ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {hasAc
              ? acOrRadioOn
                ? '❄️ AC ON'
                : '❄️ AC OFF'
              : acOrRadioOn
                ? '📻 Fresh FM ON'
                : '📻 Radio OFF'}
          </button>

          <button
            type="button"
            onClick={() => setHeadlightsOn((v) => !v)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
              headlightsOn
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {headlightsOn ? '💡 Lights ON' : '💡 Lights OFF'}
          </button>

          <button
            type="button"
            onClick={() => onHonk?.()}
            className="rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/40 hover:bg-amber-500/30"
          >
            📣 Horn
          </button>

          <button
            type="button"
            onClick={onExit}
            className="rounded-xl bg-rose-500/90 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-400"
          >
            ← Exit Car
          </button>
        </div>
      </div>
    </div>
  );
}
