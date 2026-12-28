import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Group } from 'three';
import type { PlayableAvatar } from '../../data/characters';
import { Character3D } from './Character3D';
import type { DpadVector } from './TownCanvas3D';

export type RoomInteractableId = 'tv' | 'bed' | 'kitchen' | 'bathroom' | 'laptop' | 'exit_door';
export type HomeActivity = 'idle' | 'sleeping' | 'watching_tv' | 'cooking' | 'bathing' | 'working_remote';

interface HomeInterior3DProps {
  playerAvatar: PlayableAvatar;
  playerName: string;
  homeId: string;
  ownedFurniture?: string[];
  activeActivity: HomeActivity;
  dpadVector: DpadVector;
  showLabels: boolean;
  onInteract: (item: RoomInteractableId) => void;
}

/** Solid AABB colliders for indoor furniture so character never clips through sofa, bed, fridge, or walls */
const INDOOR_COLLIDERS = [
  { x: -0.4, z: 0.1, hw: 1.32, hd: 0.55 }, // Sofa
  { x: -0.4, z: -0.85, hw: 0.65, hd: 0.36 }, // Coffee table
  { x: -0.4, z: -3.25, hw: 1.15, hd: 0.36 }, // TV console
  { x: -3.7, z: -2.2, hw: 1.1, hd: 1.25 }, // Bed
  { x: -4.2, z: 1.9, hw: 0.55, hd: 1.25 }, // Fridge + Gas cooker
  { x: 2.2, z: -2.5, hw: 0.18, hd: 1.55 }, // Bathroom partition wall
  { x: 2.85, z: -3.3, hw: 0.38, hd: 0.42 }, // Toilet
  { x: 4.45, z: -1.75, hw: 0.38, hd: 0.45 } // Bathroom sink
];

function resolveIndoorPosition(tx: number, tz: number): [number, number] {
  let x = Math.max(-4.5, Math.min(4.5, tx));
  let z = Math.max(-3.3, Math.min(3.3, tz));
  const r = 0.34;

  for (let pass = 0; pass < 2; pass++) {
    for (const box of INDOOR_COLLIDERS) {
      const px = box.hw + r;
      const pz = box.hd + r;
      const dx = x - box.x;
      const dz = z - box.z;
      if (Math.abs(dx) < px && Math.abs(dz) < pz) {
        const ox = px - Math.abs(dx);
        const oz = pz - Math.abs(dz);
        if (ox < oz) {
          x += dx >= 0 ? ox + 0.02 : -(ox + 0.02);
        } else {
          z += dz >= 0 ? oz + 0.02 : -(oz + 0.02);
        }
      }
    }
  }
  return [Math.max(-4.5, Math.min(4.5, x)), Math.max(-3.3, Math.min(3.3, z))];
}

/** Gently spinning Nigerian living-room ceiling fan */
function CeilingFan() {
  const bladesRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (bladesRef.current) bladesRef.current.rotation.y += delta * 4.5;
  });
  return (
    <group position={[-0.4, 3.35, -0.6]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <group ref={bladesRef}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.18, 0.1, 12]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {[0, 1.57, 3.14, 4.71].map((ang, i) => (
          <mesh key={i} rotation={[0, ang, 0]} position={[Math.cos(ang) * 0.55, 0, Math.sin(ang) * 0.55]}>
            <boxGeometry args={[0.95, 0.03, 0.16]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Animated shower water streams inside the glass cubicle when bathing */
function ShowerWaterEffect() {
  const ref = useRef<THREE.LineSegments>(null);
  const count = 48;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 0.65;
      const y = 0.2 + Math.random() * 1.9;
      const z = (Math.random() - 0.5) * 0.65;
      arr[i * 6] = x;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 2] = z;
      arr[i * 6 + 3] = x;
      arr[i * 6 + 4] = y - 0.28;
      arr[i * 6 + 5] = z;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const lines = ref.current;
    if (!lines) return;
    const attr = lines.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 6 + 1] -= 4.2 * delta;
      arr[i * 6 + 4] -= 4.2 * delta;
      if (arr[i * 6 + 4] < 0.05) {
        const y = 2.0 + Math.random() * 0.2;
        arr[i * 6 + 1] = y;
        arr[i * 6 + 4] = y - 0.28;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <lineSegments ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#7dd3fc" transparent opacity={0.85} />
    </lineSegments>
  );
}

/** Animated stove flame & rising steam puffs when cooking */
function CookingSteamEffect() {
  const steamRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!steamRef.current) return;
    const t = clock.getElapsedTime();
    steamRef.current.children.forEach((child, i) => {
      const cycle = (t * 0.9 + i * 0.35) % 1;
      child.position.y = 0.2 + cycle * 1.1;
      child.scale.setScalar(0.5 + cycle * 0.9);
    });
  });

  return (
    <group position={[0, 1.0, 0.55]}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.22, 0.26, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 12]} />
        <meshBasicMaterial color="#fb923c" />
      </mesh>
      <group ref={steamRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[(i - 1) * 0.08, 0.3, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Animated glowing Smart TV screen */
function SmartTvScreen({
  isLuxury,
  watching,
  onClick
}: {
  isLuxury: boolean;
  watching: boolean;
  onClick: () => void;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    if (watching) {
      const t = clock.getElapsedTime();
      const hue = (t * 0.18) % 1;
      matRef.current.color.setHSL(hue, 0.75, 0.52);
      matRef.current.emissive.setHSL(hue, 0.75, 0.45);
      matRef.current.emissiveIntensity = 1.2;
    } else {
      matRef.current.color.set('#0f766e');
      matRef.current.emissive.set('#065f46');
      matRef.current.emissiveIntensity = 0.35;
    }
  });

  return (
    <mesh
      position={[0, 1.45, -0.27]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <planeGeometry args={[isLuxury ? 2.24 : 1.6, isLuxury ? 1.1 : 0.82]} />
      <meshStandardMaterial ref={matRef} color="#0f766e" emissive="#065f46" emissiveIntensity={0.4} />
    </mesh>
  );
}

function IndoorPlayer({
  avatar,
  playerName,
  activeActivity,
  showLabel,
  targetPos,
  dpadVector
}: {
  avatar: PlayableAvatar;
  playerName: string;
  activeActivity: HomeActivity;
  showLabel: boolean;
  targetPos: [number, number] | null;
  dpadVector: DpadVector;
}) {
  const groupRef = useRef<Group>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const localTargetRef = useRef<[number, number] | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const movingRef = useRef(false);

  useEffect(() => {
    localTargetRef.current = targetPos;
  }, [targetPos]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        localTargetRef.current = null;
      }
    };
    const onUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;

    if (activeActivity === 'sleeping') {
      g.position.lerp(new THREE.Vector3(-3.7, 0.78, -2.55), 0.18);
      g.rotation.set(-Math.PI / 2, 0, 0);
      if (movingRef.current) {
        movingRef.current = false;
        setIsMoving(false);
      }
      return;
    }

    if (activeActivity === 'watching_tv') {
      g.position.lerp(new THREE.Vector3(-0.4, 0.32, 0.02), 0.18);
      g.rotation.set(0, Math.PI, 0);
      if (movingRef.current) {
        movingRef.current = false;
        setIsMoving(false);
      }
      return;
    }

    if (activeActivity === 'cooking') {
      g.position.lerp(new THREE.Vector3(-3.25, 0.05, 2.45), 0.18);
      g.rotation.set(0, -Math.PI / 2, 0);
      if (!movingRef.current) {
        movingRef.current = true;
        setIsMoving(true);
      }
      return;
    }

    if (activeActivity === 'bathing') {
      g.position.lerp(new THREE.Vector3(4.3, 0.05, -3.15), 0.18);
      g.rotation.set(0, 0, 0);
      if (movingRef.current) {
        movingRef.current = false;
        setIsMoving(false);
      }
      return;
    }

    if (activeActivity === 'working_remote') {
      // Seated at the Executive Laptop Desk typing!
      g.position.lerp(new THREE.Vector3(3.9, 0.25, 2.05), 0.18);
      g.rotation.set(0, Math.PI, 0);
      if (!movingRef.current) {
        movingRef.current = true;
        setIsMoving(true);
      }
      return;
    }

    g.rotation.x = 0;
    g.rotation.z = 0;
    g.position.y = 0.05;

    const speed = 3.4;
    let dx = 0;
    let dz = 0;

    const keys = keysRef.current;
    if (keys.has('w') || keys.has('arrowup')) dz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dz += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    if (dpadVector.x !== 0 || dpadVector.z !== 0) {
      dx = dpadVector.x;
      dz = dpadVector.z;
      localTargetRef.current = null;
    }

    if (dx !== 0 || dz !== 0) {
      const len = Math.hypot(dx, dz);
      dx = (dx / len) * speed * delta;
      dz = (dz / len) * speed * delta;
    } else if (localTargetRef.current) {
      const [tx, tz] = localTargetRef.current;
      const diffX = tx - g.position.x;
      const diffZ = tz - g.position.z;
      const dist = Math.hypot(diffX, diffZ);
      if (dist > 0.16) {
        const step = Math.min(dist, speed * delta);
        dx = (diffX / dist) * step;
        dz = (diffZ / dist) * step;
      } else {
        localTargetRef.current = null;
      }
    }

    if (Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005) {
      const [nx, nz] = resolveIndoorPosition(g.position.x + dx, g.position.z + dz);
      const moved = Math.hypot(nx - g.position.x, nz - g.position.z) > 0.0005;
      g.position.x = nx;
      g.position.z = nz;
      if (moved) {
        g.rotation.y = Math.atan2(dx, dz);
      } else {
        localTargetRef.current = null;
      }
      if (movingRef.current !== moved) {
        movingRef.current = moved;
        setIsMoving(moved);
      }
    } else if (movingRef.current) {
      movingRef.current = false;
      setIsMoving(false);
    }
  });

  const activityBadge =
    activeActivity === 'sleeping'
      ? '💤 Zzz... Sleeping'
      : activeActivity === 'watching_tv'
        ? '📺 Watching TV'
        : activeActivity === 'cooking'
          ? '🍳 Cooking...'
          : activeActivity === 'bathing'
            ? '🚿 Showering...'
            : activeActivity === 'working_remote'
              ? '💻 Remote Tech Work...'
              : playerName;

  const indoorAnim =
    activeActivity === 'sleeping'
      ? 'sleep'
      : activeActivity === 'watching_tv' || activeActivity === 'working_remote'
        ? 'sit'
        : isMoving
          ? 'walk'
          : 'idle';

  return (
    <group ref={groupRef} position={[0.8, 0.05, 1.8]}>
      <Character3D
        appearance={avatar.appearance}
        modelId={avatar.id}
        animState={indoorAnim}
        label={activityBadge}
        showLabel={showLabel}
        isPlayer
        isMoving={isMoving}
      />
    </group>
  );
}

export function HomeInterior3D({
  playerAvatar,
  playerName,
  homeId,
  ownedFurniture = [],
  activeActivity,
  dpadVector,
  showLabels,
  onInteract
}: HomeInterior3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const isUpgraded = homeId !== 'home_mokola_rent';
  const isLuxury = homeId === 'home_jericho_mansion' || homeId === 'home_akobo_duplex';
  const isSleeping = activeActivity === 'sleeping';
  const hasAc = isUpgraded || ownedFurniture.includes('furn_ac');
  const hasConsole = ownedFurniture.includes('furn_console');
  const hasLaptop = ownedFurniture.includes('furn_laptop');
  const hasInverter = ownedFurniture.includes('furn_inverter');
  const hasPlants = ownedFurniture.includes('furn_plants');

  const floorColor = isLuxury ? '#d6c7b2' : isUpgraded ? '#cbd5e1' : '#a8b5c4';
  const wallColor = isLuxury ? '#fefce8' : '#f1f5f9';

  const triggerSpot = (id: RoomInteractableId, walkTo: [number, number]) => {
    setWalkTarget(walkTo);
    onInteract(id);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.6, 9.2], fov: 43 }}
      >
        <color attach="background" args={[isSleeping ? '#020617' : '#0f172a']} />
        <ambientLight intensity={isSleeping ? 0.28 : 0.85} />
        <pointLight
          position={[0, 4.2, 0]}
          intensity={isSleeping ? 3 : 15}
          distance={18}
          color={isSleeping ? '#60a5fa' : '#fef3c7'}
          castShadow
        />
        <pointLight
          position={[-3.2, 2.2, -3.2]}
          intensity={isSleeping ? 2 : 5}
          distance={8}
          color="#fde68a"
        />

        {/* Floor + subtle floor tile grid */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            if (activeActivity !== 'idle') return;
            e.stopPropagation();
            setWalkTarget(resolveIndoorPosition(e.point.x, e.point.z));
          }}
        >
          <planeGeometry args={[10.4, 8.0]} />
          <meshStandardMaterial color={floorColor} roughness={0.62} />
        </mesh>
        <gridHelper args={[10, 10, '#64748b', '#94a3b8']} position={[0, 0.008, 0]} />

        {/* Back & Side Interior Walls with Wooden Baseboards */}
        <mesh position={[0, 1.8, -4.0]} receiveShadow>
          <boxGeometry args={[10.4, 3.6, 0.2]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.08, -3.88]}>
          <boxGeometry args={[10.2, 0.16, 0.06]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[-5.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.2, 3.6, 8.0]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>
        <mesh position={[5.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.2, 3.6, 8.0]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>

        {/* Curtained Ibadan Window on Back Wall (Left of TV) */}
        <group position={[-2.4, 1.85, -3.88]}>
          <mesh>
            <boxGeometry args={[1.45, 1.25, 0.06]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[1.25, 1.05]} />
            <meshBasicMaterial color={isSleeping ? '#0f172a' : '#7dd3fc'} />
          </mesh>
          {/* Curtains */}
          <mesh position={[-0.65, 0, 0.05]}>
            <boxGeometry args={[0.28, 1.35, 0.06]} />
            <meshStandardMaterial color="#0f766e" />
          </mesh>
          <mesh position={[0.65, 0, 0.05]}>
            <boxGeometry args={[0.28, 1.35, 0.06]} />
            <meshStandardMaterial color="#0f766e" />
          </mesh>
        </group>

        {/* Spinning Ceiling Fan */}
        <CeilingFan />

        {/* Bathroom Partition Wall */}
        <mesh position={[2.2, 1.5, -2.5]} castShadow>
          <boxGeometry args={[0.16, 3.0, 2.9]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>

        {/* --- 1. LIVING ROOM: SMART TV, SOFA, RUG & AC --- */}
        <group position={[-0.4, 0, -3.5]}>
          <mesh position={[0, 0.35, 0.25]} castShadow>
            <boxGeometry args={[2.2, 0.55, 0.55]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh
            position={[0, 1.45, -0.32]}
            castShadow
            onClick={(e) => {
              e.stopPropagation();
              triggerSpot('tv', [-0.4, 0.9]);
            }}
          >
            <boxGeometry args={[isLuxury ? 2.4 : 1.75, isLuxury ? 1.25 : 0.95, 0.08]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          <SmartTvScreen
            isLuxury={isLuxury}
            watching={activeActivity === 'watching_tv'}
            onClick={() => triggerSpot('tv', [-0.4, 0.9])}
          />
          {hasAc && (
            <mesh position={[0, 2.75, -0.28]} castShadow>
              <boxGeometry args={[1.45, 0.36, 0.28]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          )}
          {hasConsole && (
            <group position={[0.72, 0.72, 0.28]}>
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.16, 0.28]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              <mesh position={[0, 0, 0.15]}>
                <boxGeometry args={[0.26, 0.04, 0.02]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
              </mesh>
            </group>
          )}
          {showLabels && activeActivity === 'idle' && (
            <Html position={[0, 2.25, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('tv', [-0.4, 0.9])}
                className="whitespace-nowrap rounded-full border border-emerald-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shadow"
              >
                📺 Watch TV
              </button>
            </Html>
          )}
        </group>

        {/* Living Room Rug, Sofa & Coffee Table */}
        <group position={[-0.4, 0, -0.6]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <planeGeometry args={[3.2, 2.2]} />
            <meshStandardMaterial color={isLuxury ? '#7c3aed' : '#0f766e'} />
          </mesh>
          <mesh position={[0, 0.35, 0.7]} castShadow>
            <boxGeometry args={[2.5, 0.55, 0.85]} />
            <meshStandardMaterial color={isLuxury ? '#312e81' : '#334155'} />
          </mesh>
          <mesh position={[0, 0.78, 1.02]} castShadow>
            <boxGeometry args={[2.5, 0.55, 0.22]} />
            <meshStandardMaterial color={isLuxury ? '#312e81' : '#334155'} />
          </mesh>
          <mesh position={[0, 0.26, -0.25]} castShadow>
            <boxGeometry args={[1.2, 0.12, 0.65]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>

        {/* --- 2. BEDROOM AREA: BED & WARM BEDSIDE LAMP --- */}
        <group
          position={[-3.7, 0, -2.2]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('bed', [-2.2, -1.5]);
          }}
        >
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[2.0, 0.42, 2.3]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 0.54, 0.1]} castShadow>
            <boxGeometry args={[1.86, 0.22, 2.0]} />
            <meshStandardMaterial color={isLuxury ? '#f59e0b' : '#38bdf8'} />
          </mesh>
          <mesh position={[-0.42, 0.68, -0.78]} castShadow>
            <boxGeometry args={[0.68, 0.16, 0.36]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.42, 0.68, -0.78]} castShadow>
            <boxGeometry args={[0.68, 0.16, 0.36]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Glowing bedside lamp */}
          <mesh position={[1.22, 0.45, -0.95]} castShadow>
            <boxGeometry args={[0.42, 0.55, 0.42]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[1.22, 0.9, -0.95]}>
            <coneGeometry args={[0.2, 0.28, 10]} />
            <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.9} />
          </mesh>
          {showLabels && activeActivity === 'idle' && (
            <Html position={[0, 1.35, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('bed', [-2.2, -1.5])}
                className="whitespace-nowrap rounded-full border border-sky-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 shadow"
              >
                🛏️ Sleep in Bed
              </button>
            </Html>
          )}
        </group>

        {/* --- 3. KITCHENETTE: FRIDGE, STOVE & LIVE COOKING STEAM --- */}
        <group
          position={[-4.2, 0, 1.9]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('kitchen', [-3.1, 2.3]);
          }}
        >
          <mesh position={[0, 1.05, -0.5]} castShadow>
            <boxGeometry args={[0.85, 2.0, 0.85]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.48, 0.55]} castShadow>
            <boxGeometry args={[0.85, 0.9, 1.05]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 0.95, 0.55]}>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 10]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {activeActivity === 'cooking' && <CookingSteamEffect />}
          {showLabels && activeActivity === 'idle' && (
            <Html position={[0.2, 2.25, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('kitchen', [-3.1, 2.3])}
                className="whitespace-nowrap rounded-full border border-orange-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-orange-300 shadow"
              >
                🍳 Cook Meal
              </button>
            </Html>
          )}
        </group>

        {/* --- 4. BATHROOM: SHOWER (WITH RUNNING WATER), TOILET & SINK --- */}
        <group
          position={[3.6, 0, -2.4]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('bathroom', [3.0, -0.5]);
          }}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <planeGeometry args={[2.7, 2.9]} />
            <meshStandardMaterial color="#bae6fd" />
          </mesh>
          <group position={[0.7, 0, -0.75]}>
            <mesh position={[0, 1.15, 0]} castShadow>
              <boxGeometry args={[1.15, 2.2, 1.15]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.28} />
            </mesh>
            {activeActivity === 'bathing' && <ShowerWaterEffect />}
          </group>
          <mesh position={[-0.75, 0.28, -0.9]} castShadow>
            <cylinderGeometry args={[0.24, 0.2, 0.46, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.75, 0.65, -1.12]} castShadow>
            <boxGeometry args={[0.42, 0.5, 0.2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.85, 0.78, 0.65]} castShadow>
            <boxGeometry args={[0.55, 0.2, 0.75]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {showLabels && activeActivity === 'idle' && (
            <Html position={[0, 2.35, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('bathroom', [3.0, -0.5])}
                className="whitespace-nowrap rounded-full border border-cyan-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300 shadow"
              >
                🚿 Take Bath
              </button>
            </Html>
          )}
        </group>

        {/* --- BOUGHT 3D FURNITURE & APPLIANCES --- */}
        {hasLaptop && (
          <group
            position={[3.9, 0, 1.4]}
            onClick={(e) => {
              e.stopPropagation();
              triggerSpot('laptop', [3.9, 2.1]);
            }}
          >
            <mesh position={[0, 0.48, 0]} castShadow>
              <boxGeometry args={[1.3, 0.08, 0.8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[-0.55, 0.24, 0]} castShadow>
              <boxGeometry args={[0.08, 0.48, 0.72]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.55, 0.24, 0]} castShadow>
              <boxGeometry args={[0.08, 0.48, 0.72]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.54, 0.06]}>
              <boxGeometry args={[0.46, 0.03, 0.32]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.7, -0.09]} rotation={[-0.2, 0, 0]}>
              <boxGeometry args={[0.46, 0.3, 0.03]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={activeActivity === 'working_remote' ? 1.6 : 0.8} />
            </mesh>
            {showLabels && activeActivity === 'idle' && (
              <Html position={[0, 1.45, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
                <button
                  type="button"
                  onClick={() => triggerSpot('laptop', [3.9, 2.1])}
                  className="whitespace-nowrap rounded-full border border-sky-400/60 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 shadow"
                >
                  💻 Remote Work (+₦18k)
                </button>
              </Html>
            )}
          </group>
        )}

        {hasInverter && (
          <group position={[4.75, 0, 2.8]}>
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[0.55, 0.9, 0.45]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[-0.29, 0.65, 0]}>
              <boxGeometry args={[0.02, 0.16, 0.24]} />
              <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.4} />
            </mesh>
          </group>
        )}

        {hasPlants && (
          <group>
            <group position={[1.45, 0, -3.3]}>
              <mesh position={[0, 0.25, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.18, 0.48, 10]} />
                <meshStandardMaterial color="#9a3412" />
              </mesh>
              <mesh position={[0, 0.85, 0]} castShadow>
                <dodecahedronGeometry args={[0.45, 1]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
            </group>
            <mesh position={[-5.06, 1.85, -0.2]}>
              <boxGeometry args={[0.06, 1.1, 1.4]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
          </group>
        )}

        {/* --- 5. FRONT EXIT DOOR --- */}
        <group
          position={[3.2, 0, 3.5]}
          onClick={(e) => {
            e.stopPropagation();
            onInteract('exit_door');
          }}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <planeGeometry args={[1.5, 0.85]} />
            <meshStandardMaterial color="#059669" />
          </mesh>
          {showLabels && activeActivity === 'idle' && (
            <Html position={[0, 0.85, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => onInteract('exit_door')}
                className="whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-500 px-3 py-1 text-[10px] font-extrabold text-slate-950 shadow-lg"
              >
                🚪 Step Outside to Ibadan
              </button>
            </Html>
          )}
        </group>

        {/* Walkable / Animated Player Inside Home */}
        <IndoorPlayer
          avatar={playerAvatar}
          playerName={playerName}
          activeActivity={activeActivity}
          showLabel={showLabels}
          targetPos={walkTarget}
          dpadVector={dpadVector}
        />

        {/* Cutaway dollhouse orbit limits so walls never block your view of the room */}
        <OrbitControls
          target={[0, 0.8, 0]}
          enablePan={false}
          minDistance={6.0}
          maxDistance={13.5}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
          minAzimuthAngle={-Math.PI / 3.4}
          maxAzimuthAngle={Math.PI / 3.4}
        />
      </Canvas>
    </div>
  );
}
