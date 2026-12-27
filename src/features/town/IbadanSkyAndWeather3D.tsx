import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type IbadanWeather = 'clear' | 'rain' | 'harmattan';

interface IbadanSkyAndWeather3DProps {
  /** Minutes since midnight: 0..1440 (e.g. 420 = 7:00 AM, 1080 = 6:00 PM) */
  gameMinutes: number;
  weather: IbadanWeather;
}

/** Smoothly computes natural Ibadan sky & lighting parameters from 24h clock */
export function getNaturalLighting(gameMinutes: number, weather: IbadanWeather) {
  const hour = (gameMinutes % 1440) / 60; // 0..24
  // Sun elevation: rises at 6:00, peaks at 12:00, sets at 18:00
  const sunAngle = ((hour - 6) / 12) * Math.PI;
  const sunHeight = Math.sin(sunAngle); // -1..1
  const isNight = hour < 5.8 || hour >= 18.8;
  const isGolden = (hour >= 5.5 && hour < 7.5) || (hour >= 16.8 && hour < 19.0);

  let skyColor = '#0c4a6e';
  let fogColor = '#0c4a6e';
  let ambientIntensity = 0.75;
  let dirIntensity = 1.0;
  let dirColor = '#fffbeb';

  if (isNight) {
    skyColor = '#020617';
    fogColor = '#090d1f';
    ambientIntensity = 0.28;
    dirIntensity = 0.35;
    dirColor = '#93c5fd';
  } else if (isGolden) {
    skyColor = '#7c2d12';
    fogColor = '#9a3412';
    ambientIntensity = 0.55;
    dirIntensity = 1.05;
    dirColor = '#fdba74';
  } else {
    skyColor = '#0369a1';
    fogColor = '#0284c7';
    ambientIntensity = 0.85;
    dirIntensity = 1.1;
    dirColor = '#ffffff';
  }

  if (weather === 'rain') {
    skyColor = isNight ? '#020617' : '#334155';
    fogColor = isNight ? '#0f172a' : '#475569';
    ambientIntensity *= 0.82;
    dirIntensity *= 0.65;
  } else if (weather === 'harmattan' && !isNight) {
    skyColor = '#78350f';
    fogColor = '#b45309';
    ambientIntensity = 0.7;
    dirColor = '#fde68a';
  }

  const sunX = Math.cos(sunAngle) * 24;
  const sunY = Math.max(2, sunHeight * 22);
  const sunZ = -10;

  return {
    hour,
    isNight,
    isGolden,
    skyColor,
    fogColor,
    ambientIntensity,
    dirIntensity,
    dirColor,
    sunPos: [sunX, sunY, sunZ] as [number, number, number]
  };
}

/** Lightweight 3D falling rain particles for natural Ibadan rainstorms */
function IbadanRainParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 38;
      arr[i * 3 + 1] = Math.random() * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 38;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= 18 * delta;
      if (arr[i + 1] < 0) {
        arr[i + 1] = 17 + Math.random() * 2;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#bae6fd" size={0.14} transparent opacity={0.65} />
    </points>
  );
}

/** Ibadan boulevard streetlamps that automatically light up at dusk & night */
function IbadanStreetLamps({ lampsOn }: { lampsOn: boolean }) {
  const lampPositions: [number, number, number][] = [
    [-2.1, 0, -8],
    [2.1, 0, -4],
    [-2.1, 0, 4],
    [2.1, 0, 8],
    [-8, 0, -2.1],
    [-4, 0, 2.1],
    [4, 0, -2.1],
    [8, 0, 2.1]
  ];

  return (
    <group>
      {lampPositions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 2.8, 6]} />
            <meshLambertMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshBasicMaterial color={lampsOn ? '#fde047' : '#94a3b8'} />
          </mesh>
          {lampsOn && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <circleGeometry args={[1.35, 12]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.16} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function IbadanSkyAndWeather3D({
  gameMinutes,
  weather
}: IbadanSkyAndWeather3DProps) {
  const light = getNaturalLighting(gameMinutes, weather);
  const lampsOn = light.isNight || light.isGolden;

  return (
    <>
      <color attach="background" args={[light.skyColor]} />
      <fog attach="fog" args={[light.fogColor, 26, 56]} />

      <ambientLight intensity={light.ambientIntensity} />
      <hemisphereLight
        args={[
          light.isNight ? '#1e3a8a' : light.isGolden ? '#fdba74' : '#bae6fd',
          light.isNight ? '#020617' : '#14532d',
          light.isNight ? 0.35 : 0.65
        ]}
      />
      <directionalLight
        position={light.sunPos}
        intensity={light.dirIntensity}
        color={light.dirColor}
      />

      {/* Visible Sun or Moon orb in the sky */}
      {!light.isNight ? (
        <mesh position={light.sunPos}>
          <sphereGeometry args={[1.6, 16, 16]} />
          <meshBasicMaterial color={light.isGolden ? '#fb923c' : '#fef08a'} />
        </mesh>
      ) : (
        <mesh position={[-12, 18, -16]}>
          <sphereGeometry args={[1.25, 16, 16]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      )}

      <IbadanStreetLamps lampsOn={lampsOn} />
      {weather === 'rain' && <IbadanRainParticles />}
    </>
  );
}
