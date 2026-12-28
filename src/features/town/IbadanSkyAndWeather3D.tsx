import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sky } from '@react-three/drei';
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
  const sunAngle = ((hour - 6) / 12) * Math.PI;
  const sunHeight = Math.sin(sunAngle);
  const isNight = hour < 5.8 || hour >= 18.8;
  const isGolden = (hour >= 5.5 && hour < 7.6) || (hour >= 16.6 && hour < 19.0);

  let skyColor = '#38bdf8';
  let fogColor = '#7dd3fc';
  let ambientIntensity = 0.9;
  let dirIntensity = 1.25;
  let dirColor = '#fffbeb';

  if (isNight) {
    // Rich moonlit indigo night — always readable, never muddy black
    skyColor = '#0f172a';
    fogColor = '#1e293b';
    ambientIntensity = 0.58;
    dirIntensity = 0.72;
    dirColor = '#bfdbfe';
  } else if (isGolden) {
    skyColor = '#ea580c';
    fogColor = '#fb923c';
    ambientIntensity = 0.75;
    dirIntensity = 1.15;
    dirColor = '#fed7aa';
  } else {
    skyColor = '#38bdf8';
    fogColor = '#bae6fd';
    ambientIntensity = 0.92;
    dirIntensity = 1.3;
    dirColor = '#ffffff';
  }

  if (weather === 'rain') {
    skyColor = isNight ? '#0f172a' : '#475569';
    fogColor = isNight ? '#1e293b' : '#64748b';
    ambientIntensity *= 0.88;
    dirIntensity *= 0.75;
  } else if (weather === 'harmattan' && !isNight) {
    skyColor = '#d97706';
    fogColor = '#fcd34d';
    ambientIntensity = 0.85;
    dirColor = '#fef08a';
  }

  const sunX = Math.cos(sunAngle) * 26;
  const sunY = Math.max(6, sunHeight * 24);
  const sunZ = -12;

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

/** Realistic thin slanted rain streaks for Ibadan rainstorms */
function IbadanRainStreaks() {
  const ref = useRef<THREE.LineSegments>(null);
  const streakCount = 260;

  const positions = useMemo(() => {
    const arr = new Float32Array(streakCount * 6);
    for (let i = 0; i < streakCount; i++) {
      const x = (Math.random() - 0.5) * 42;
      const y = Math.random() * 20;
      const z = (Math.random() - 0.5) * 42;
      arr[i * 6] = x;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 2] = z;
      arr[i * 6 + 3] = x - 0.12;
      arr[i * 6 + 4] = y - 0.85;
      arr[i * 6 + 5] = z;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const lines = ref.current;
    if (!lines) return;
    const attr = lines.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const fall = 22 * delta;
    for (let i = 0; i < streakCount; i++) {
      arr[i * 6 + 1] -= fall;
      arr[i * 6 + 4] -= fall;
      if (arr[i * 6 + 4] < 0) {
        const y = 18 + Math.random() * 4;
        arr[i * 6 + 1] = y;
        arr[i * 6 + 4] = y - 0.85;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <lineSegments ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#e0f2fe" transparent opacity={0.42} />
    </lineSegments>
  );
}

/** Realistic curved Ibadan boulevard streetlamps that light up at dusk/night */
function IbadanStreetLamps({ lampsOn }: { lampsOn: boolean }) {
  const lamps: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [-2.2, 0, -8], rotY: 0 },
    { pos: [2.2, 0, -4], rotY: Math.PI },
    { pos: [-2.2, 0, 4], rotY: 0 },
    { pos: [2.2, 0, 8], rotY: Math.PI },
    { pos: [-8, 0, -2.2], rotY: -Math.PI / 2 },
    { pos: [-4, 0, 2.2], rotY: Math.PI / 2 },
    { pos: [4, 0, -2.2], rotY: -Math.PI / 2 },
    { pos: [8, 0, 2.2], rotY: Math.PI / 2 }
  ];

  return (
    <group>
      {lamps.map((lamp, i) => (
        <group key={i} position={lamp.pos} rotation={[0, lamp.rotY, 0]}>
          {/* Pole base */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 0.24, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.6} />
          </mesh>
          {/* Tall pole */}
          <mesh position={[0, 1.55, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.065, 2.9, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Overhanging arm toward road */}
          <mesh position={[0.38, 2.95, 0]}>
            <boxGeometry args={[0.8, 0.06, 0.06]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Lantern housing */}
          <mesh position={[0.72, 2.9, 0]}>
            <boxGeometry args={[0.26, 0.08, 0.16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Glowing bulb */}
          <mesh position={[0.72, 2.84, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={lampsOn ? '#fef08a' : '#94a3b8'} />
          </mesh>
          {/* Soft warm streetlight pool on road at dusk/night */}
          {lampsOn && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.72, 0.1, 0]}>
              <circleGeometry args={[1.45, 16]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.14} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/** Soft low-poly clouds drifting slowly across the Ibadan sky */
function IbadanClouds({ isNight }: { isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.015;
  });
  if (isNight) return null;

  const clouds: [number, number, number][] = [
    [-16, 15, -14],
    [14, 16.5, -16],
    [-18, 15.5, 10],
    [17, 16, 12],
    [0, 17.5, -20]
  ];

  return (
    <group ref={ref}>
      {clouds.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <dodecahedronGeometry args={[1.6, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
          </mesh>
          <mesh position={[1.4, -0.2, 0.2]}>
            <dodecahedronGeometry args={[1.15, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
          </mesh>
          <mesh position={[-1.3, -0.25, -0.1]}>
            <dodecahedronGeometry args={[1.1, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Subtle starry night sky over Ibadan */
function IbadanNightStars({ isNight }: { isNight: boolean }) {
  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 24 + Math.random() * 20;
      arr[i * 3] = Math.cos(ang) * r;
      arr[i * 3 + 1] = 16 + Math.random() * 14;
      arr[i * 3 + 2] = Math.sin(ang) * r;
    }
    return arr;
  }, []);

  if (!isNight) return null;
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e0f2fe" size={0.28} transparent opacity={0.85} />
    </points>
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
      <fog attach="fog" args={[light.fogColor, 34, 78]} />

      {/* Realistic Atmospheric Sky Scattering during Day & Golden Hour */}
      {!light.isNight && weather !== 'rain' && (
        <Sky
          distance={450}
          sunPosition={light.sunPos}
          inclination={0.5}
          azimuth={0.25}
          turbidity={weather === 'harmattan' ? 14 : light.isGolden ? 9 : 4.5}
          rayleigh={light.isGolden ? 2.4 : 1.1}
          mieCoefficient={0.005}
          mieDirectionalG={0.8}
        />
      )}

      {/* 100% Offline Procedural HDRI Environment for Realistic Glass, Car & Metal Reflections */}
      <Environment resolution={128} frames={1} environmentIntensity={light.isNight ? 0.35 : 0.72}>
        <Lightformer
          form="ring"
          intensity={light.isNight ? 0.8 : 2.2}
          color={light.isNight ? '#60a5fa' : light.isGolden ? '#fdba74' : '#ffffff'}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={20}
        />
        <Lightformer
          form="circle"
          intensity={light.isNight ? 0.5 : 3.2}
          color={light.isGolden ? '#fb923c' : '#fef9c3'}
          position={light.sunPos}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color={light.isNight ? '#1e293b' : '#8b4523'}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
      </Environment>

      <ambientLight intensity={light.ambientIntensity * 0.65} />
      <hemisphereLight
        args={[
          light.isNight ? '#3b82f6' : light.isGolden ? '#fdba74' : '#e0f2fe',
          light.isNight ? '#1e293b' : '#2e6f3a',
          light.isNight ? 0.55 : 0.7
        ]}
      />
      <directionalLight
        castShadow
        position={light.sunPos}
        intensity={light.dirIntensity}
        color={light.dirColor}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Warm central intersection glow at night so roads & cars look vibrant */}
      {lampsOn && (
        <>
          <pointLight position={[0, 5.5, 0]} intensity={14} distance={18} color="#fde68a" />
          <pointLight position={[-6, 4.5, 6]} intensity={9} distance={14} color="#fef08a" />
          <pointLight position={[6, 4.5, 6]} intensity={9} distance={14} color="#fed7aa" />
        </>
      )}

      {/* Visible Sun or Moon */}
      {!light.isNight ? (
        <mesh position={light.sunPos}>
          <sphereGeometry args={[1.6, 16, 16]} />
          <meshBasicMaterial color={light.isGolden ? '#fb923c' : '#fef08a'} />
        </mesh>
      ) : (
        <mesh position={[-14, 20, -18]}>
          <sphereGeometry args={[1.35, 16, 16]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      )}

      <IbadanClouds isNight={light.isNight} />
      <IbadanNightStars isNight={light.isNight} />
      <IbadanStreetLamps lampsOn={lampsOn} />
      {weather === 'rain' && <IbadanRainStreaks />}
    </>
  );
}
