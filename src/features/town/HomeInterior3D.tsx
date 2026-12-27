import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import type { PlayableAvatar } from '../../data/characters';
import { Character3D } from './Character3D';
import type { DpadVector } from './TownCanvas3D';

export type RoomInteractableId = 'tv' | 'bed' | 'kitchen' | 'bathroom' | 'exit_door';

interface HomeInterior3DProps {
  playerAvatar: PlayableAvatar;
  playerName: string;
  homeId: string;
  dpadVector: DpadVector;
  showLabels: boolean;
  onInteract: (item: RoomInteractableId) => void;
}

function IndoorPlayer({
  avatar,
  playerName,
  showLabel,
  targetPos,
  dpadVector
}: {
  avatar: PlayableAvatar;
  playerName: string;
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

    const nowMoving = Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005;
    if (nowMoving) {
      // Keep character strictly inside the apartment walls
      g.position.x = Math.max(-4.3, Math.min(4.3, g.position.x + dx));
      g.position.z = Math.max(-3.1, Math.min(3.3, g.position.z + dz));
      g.rotation.y = Math.atan2(dx, dz);
    }

    if (movingRef.current !== nowMoving) {
      movingRef.current = nowMoving;
      setIsMoving(nowMoving);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.05, 1.4]}>
      <Character3D
        appearance={avatar.appearance}
        label={playerName}
        showLabel={showLabel}
        isPlayer
        isMoving={isMoving}
      />
    </group>
  );
}

/**
 * Full 3D Walkable Ibadan Apartment / House Interior:
 * Living Room (Smart TV, Sofa, Rug, AC), Bedroom (Bed, Wardrobe),
 * Kitchen (Fridge, Gas Cooker), and Bathroom (Shower, Toilet, Sink).
 */
export function HomeInterior3D({
  playerAvatar,
  playerName,
  homeId,
  dpadVector,
  showLabels,
  onInteract
}: HomeInterior3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const isUpgraded = homeId !== 'home_mokola_rent';
  const isLuxury = homeId === 'home_jericho_mansion' || homeId === 'home_akobo_duplex';

  const floorColor = isLuxury ? '#d6c7b2' : isUpgraded ? '#cbd5e1' : '#94a3b8';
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
        camera={{ position: [0, 7.6, 8.8], fov: 44 }}
      >
        <color attach="background" args={['#0f172a']} />
        <ambientLight intensity={0.78} />
        <pointLight position={[0, 4.5, 0]} intensity={14} distance={18} color="#fef3c7" castShadow />
        <pointLight position={[3.2, 3.5, -2.0]} intensity={6} distance={10} color="#e0f2fe" />

        {/* Floor (tap to walk inside your home) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            setWalkTarget([
              Math.max(-4.2, Math.min(4.2, e.point.x)),
              Math.max(-3.0, Math.min(3.2, e.point.z))
            ]);
          }}
        >
          <planeGeometry args={[10.4, 8.0]} />
          <meshStandardMaterial color={floorColor} roughness={0.65} />
        </mesh>

        {/* Back & Side Interior Walls */}
        <mesh position={[0, 1.8, -4.0]} receiveShadow>
          <boxGeometry args={[10.4, 3.6, 0.2]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>
        <mesh position={[-5.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.2, 3.6, 8.0]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>
        <mesh position={[5.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.2, 3.6, 8.0]} />
          <meshStandardMaterial color={wallColor} roughness={0.85} />
        </mesh>

        {/* Bathroom Partition Wall (Right Rear Corner) */}
        <mesh position={[2.2, 1.5, -2.5]} castShadow>
          <boxGeometry args={[0.16, 3.0, 2.9]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>

        {/* --- 1. LIVING ROOM: SMART TV, SOFA, RUG & AC --- */}
        <group position={[-0.4, 0, -3.5]}>
          {/* TV Console */}
          <mesh position={[0, 0.35, 0.25]} castShadow>
            <boxGeometry args={[2.2, 0.55, 0.55]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          {/* Wall-Mounted Smart TV */}
          <mesh
            position={[0, 1.45, -0.32]}
            castShadow
            onClick={(e) => {
              e.stopPropagation();
              triggerSpot('tv', [-0.4, -2.2]);
            }}
          >
            <boxGeometry args={[isLuxury ? 2.4 : 1.75, isLuxury ? 1.25 : 0.95, 0.08]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          {/* Glowing TV Screen */}
          <mesh
            position={[0, 1.45, -0.27]}
            onClick={(e) => {
              e.stopPropagation();
              triggerSpot('tv', [-0.4, -2.2]);
            }}
          >
            <planeGeometry args={[isLuxury ? 2.24 : 1.6, isLuxury ? 1.1 : 0.82]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.65} />
          </mesh>

          {/* Split AC Unit (shown on Bodija / Akobo / Jericho upgraded homes) */}
          {isUpgraded && (
            <mesh position={[0, 2.75, -0.28]} castShadow>
              <boxGeometry args={[1.45, 0.36, 0.28]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          )}

          {showLabels && (
            <Html position={[0, 2.25, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('tv', [-0.4, -2.2])}
                className="whitespace-nowrap rounded-full border border-emerald-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shadow"
              >
                📺 Smart TV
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
          {/* Sofa */}
          <mesh position={[0, 0.35, 0.7]} castShadow>
            <boxGeometry args={[2.5, 0.55, 0.85]} />
            <meshStandardMaterial color={isLuxury ? '#312e81' : '#334155'} />
          </mesh>
          <mesh position={[0, 0.78, 1.02]} castShadow>
            <boxGeometry args={[2.5, 0.55, 0.22]} />
            <meshStandardMaterial color={isLuxury ? '#312e81' : '#334155'} />
          </mesh>
          {/* Coffee table */}
          <mesh position={[0, 0.26, -0.25]} castShadow>
            <boxGeometry args={[1.2, 0.12, 0.65]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>

        {/* --- 2. BEDROOM AREA (Left Side): BED & WARDROBE --- */}
        <group
          position={[-3.7, 0, -2.2]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('bed', [-2.5, -1.5]);
          }}
        >
          {/* Bed Frame */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[2.0, 0.42, 2.3]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {/* Mattress & Duvet */}
          <mesh position={[0, 0.54, 0.1]} castShadow>
            <boxGeometry args={[1.86, 0.22, 2.0]} />
            <meshStandardMaterial color={isLuxury ? '#f59e0b' : '#38bdf8'} />
          </mesh>
          {/* Pillows */}
          <mesh position={[-0.42, 0.68, -0.78]} castShadow>
            <boxGeometry args={[0.68, 0.16, 0.36]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.42, 0.68, -0.78]} castShadow>
            <boxGeometry args={[0.68, 0.16, 0.36]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {showLabels && (
            <Html position={[0, 1.35, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('bed', [-2.5, -1.5])}
                className="whitespace-nowrap rounded-full border border-sky-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 shadow"
              >
                🛏️ Bed (Sleep)
              </button>
            </Html>
          )}
        </group>

        {/* --- 3. KITCHENETTE (Left Front): FRIDGE & GAS COOKER --- */}
        <group
          position={[-4.2, 0, 1.9]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('kitchen', [-3.0, 1.9]);
          }}
        >
          {/* Fridge */}
          <mesh position={[0, 1.05, -0.5]} castShadow>
            <boxGeometry args={[0.85, 2.0, 0.85]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.3} />
          </mesh>
          {/* Gas Cooker & Counter */}
          <mesh position={[0, 0.48, 0.55]} castShadow>
            <boxGeometry args={[0.85, 0.9, 1.05]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 0.95, 0.55]}>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 10]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {showLabels && (
            <Html position={[0.2, 2.25, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('kitchen', [-3.0, 1.9])}
                className="whitespace-nowrap rounded-full border border-orange-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-orange-300 shadow"
              >
                🍳 Kitchen (Cook)
              </button>
            </Html>
          )}
        </group>

        {/* --- 4. BATHROOM (Right Rear): SHOWER, TOILET & SINK --- */}
        <group
          position={[3.6, 0, -2.4]}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpot('bathroom', [2.8, -0.5]);
          }}
        >
          {/* Tiled Bathroom Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <planeGeometry args={[2.7, 2.9]} />
            <meshStandardMaterial color="#bae6fd" />
          </mesh>
          {/* Glass Shower Cubicle */}
          <mesh position={[0.7, 1.15, -0.75]} castShadow>
            <boxGeometry args={[1.1, 2.2, 1.1]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} />
          </mesh>
          {/* Toilet */}
          <mesh position={[-0.75, 0.28, -0.9]} castShadow>
            <cylinderGeometry args={[0.24, 0.2, 0.46, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.75, 0.65, -1.12]} castShadow>
            <boxGeometry args={[0.42, 0.5, 0.2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Sink & Mirror */}
          <mesh position={[0.85, 0.78, 0.65]} castShadow>
            <boxGeometry args={[0.55, 0.2, 0.75]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {showLabels && (
            <Html position={[0, 2.35, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={() => triggerSpot('bathroom', [2.8, -0.5])}
                className="whitespace-nowrap rounded-full border border-cyan-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300 shadow"
              >
                🚿 Bathroom (Shower)
              </button>
            </Html>
          )}
        </group>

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
          {showLabels && (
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

        {/* Walkable Player Character Inside Home */}
        <IndoorPlayer
          avatar={playerAvatar}
          playerName={playerName}
          showLabel={showLabels}
          targetPos={walkTarget}
          dpadVector={dpadVector}
        />

        <OrbitControls
          target={[0, 0.8, 0]}
          enablePan={false}
          minDistance={5.5}
          maxDistance={13.5}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
        />
      </Canvas>
    </div>
  );
}
