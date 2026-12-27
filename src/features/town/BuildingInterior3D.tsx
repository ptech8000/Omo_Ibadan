import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { PlayableAvatar } from '../../data/characters';
import type { TownBuilding } from './townBuildings';
import { Character3D } from './Character3D';
import type { DpadVector } from './TownCanvas3D';

interface BuildingInterior3DProps {
  building: TownBuilding;
  lang: LanguageCode;
  playerAvatar: PlayableAvatar;
  playerName: string;
  dpadVector: DpadVector;
  showLabels: boolean;
  onUseCounter: () => void;
  onExit: () => void;
}

type InteriorTheme = 'mall' | 'eatery' | 'hospital' | 'civic' | 'polling' | 'showroom';

function getInteriorTheme(bldg: TownBuilding): InteriorTheme {
  switch (bldg.landmarkType) {
    case 'shoprite_palms':
    case 'foodco':
    case 'ventura_mall':
    case 'heritage_mall':
    case 'osuntokun_strip':
    case 'bodija_market':
      return 'mall';
    case 'item7go':
    case 'amala_buka':
      return 'eatery';
    case 'uch_hospital':
    case 'first_health':
      return 'hospital';
    case 'polling_unit':
      return 'polling';
    case 'auto_mart':
    case 'oluyole_work':
    case 'iwo_road_events':
      return 'showroom';
    default:
      return 'civic';
  }
}

function WalkableVisitor({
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
    const speed = 3.5;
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
      // Keep visitor cleanly inside room & in front of the main counter
      g.position.x = Math.max(-4.5, Math.min(4.5, g.position.x + dx));
      g.position.z = Math.max(-1.4, Math.min(3.4, g.position.z + dz));
      g.rotation.y = Math.atan2(dx, dz);
    }

    if (movingRef.current !== nowMoving) {
      movingRef.current = nowMoving;
      setIsMoving(nowMoving);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.05, 2.2]}>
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
 * Walkable 3D Interior for EVERY Ibadan Building (Shoprite, FoodCo, Ventura, Heritage Mall,
 * Item7Go, Iya Basira, UCH Hospital, First Health, Cocoa House, Mapo Hall, UI, Polling Unit, Auto Mart, etc.)
 */
export function BuildingInterior3D({
  building,
  lang,
  playerAvatar,
  playerName,
  dpadVector,
  showLabels,
  onUseCounter,
  onExit
}: BuildingInterior3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const theme = getInteriorTheme(building);
  const copy = building.translations[lang];

  const floorColor =
    theme === 'hospital'
      ? '#e0f2fe'
      : theme === 'eatery'
        ? '#fed7aa'
        : theme === 'mall'
          ? '#e2e8f0'
          : theme === 'showroom'
            ? '#cbd5e1'
            : '#d6d3d1';

  const wallAccent = building.color;

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 7.5, 9.2], fov: 43 }}>
        <color attach="background" args={['#0f172a']} />
        <ambientLight intensity={0.88} />
        <pointLight position={[0, 4.8, 0]} intensity={16} distance={20} color="#fffbeb" castShadow />

        {/* Floor */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            setWalkTarget([
              Math.max(-4.5, Math.min(4.5, e.point.x)),
              Math.max(-1.4, Math.min(3.4, e.point.z))
            ]);
          }}
        >
          <planeGeometry args={[11.2, 8.6]} />
          <meshStandardMaterial color={floorColor} roughness={0.6} />
        </mesh>
        <gridHelper args={[11, 11, '#64748b', '#94a3b8']} position={[0, 0.01, 0]} />

        {/* Back & Side Walls */}
        <mesh position={[0, 1.9, -4.2]} receiveShadow>
          <boxGeometry args={[11.2, 3.8, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.85} />
        </mesh>
        {/* Branded accent stripe across back wall */}
        <mesh position={[0, 3.25, -4.06]}>
          <boxGeometry args={[10.8, 0.65, 0.06]} />
          <meshStandardMaterial color={wallAccent} />
        </mesh>
        <mesh position={[-5.6, 1.9, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.8, 8.6]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.85} />
        </mesh>
        <mesh position={[5.6, 1.9, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.8, 8.6]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.85} />
        </mesh>

        {/* --- MAIN SERVICE COUNTER + INDOOR ATTENDANT NPC --- */}
        <group
          position={[0, 0, -2.5]}
          onClick={(e) => {
            e.stopPropagation();
            setWalkTarget([0, -1.1]);
            onUseCounter();
          }}
        >
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 1.05, 0.85]} />
            <meshStandardMaterial color={wallAccent} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[4.55, 0.1, 0.95]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>

          {/* Indoor Attendant Character behind the counter */}
          <group position={[0, 0.05, -0.85]}>
            <Character3D
              appearance={{
                skinColor: '#6f4026',
                outfitColor: wallAccent,
                accentColor: '#fef08a',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: theme === 'eatery' ? 'gele' : theme === 'hospital' ? 'afro' : 'cap'
              }}
              showLabel={false}
            />
          </group>

          {showLabels && (
            <Html position={[0, 2.25, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={onUseCounter}
                className="whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-500 px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-xl hover:bg-emerald-400"
              >
                ✨ {copy.cta}
              </button>
            </Html>
          )}
        </group>

        {/* --- THEME-SPECIFIC 3D INTERIOR PROPS --- */}
        {theme === 'mall' && (
          <group>
            {/* Stocked Supermarket / Mall Aisle Shelves on Left & Right */}
            {[-3.8, 3.8].map((sx) => (
              <group key={sx} position={[sx, 0, 0.3]}>
                <mesh position={[0, 0.95, 0]} castShadow>
                  <boxGeometry args={[1.0, 1.85, 3.6]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                {[0.5, 1.0, 1.5].map((sy, idx) => (
                  <mesh key={sy} position={[sx < 0 ? 0.52 : -0.52, sy, 0]}>
                    <boxGeometry args={[0.16, 0.28, 3.2]} />
                    <meshStandardMaterial
                      color={idx === 0 ? '#ef4444' : idx === 1 ? '#f59e0b' : '#10b981'}
                    />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        )}

        {theme === 'eatery' && (
          <group>
            {/* Dining Tables & Chairs */}
            {[
              [-3.4, 0.6],
              [3.4, 0.6],
              [-3.4, -0.9],
              [3.4, -0.9]
            ].map(([tx, tz], i) => (
              <group key={i} position={[tx, 0, tz]}>
                <mesh position={[0, 0.48, 0]} castShadow>
                  <cylinderGeometry args={[0.62, 0.62, 0.08, 12]} />
                  <meshStandardMaterial color="#92400e" />
                </mesh>
                <mesh position={[0, 0.24, 0]}>
                  <cylinderGeometry args={[0.08, 0.14, 0.48, 8]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {theme === 'hospital' && (
          <group>
            {/* Clinic Examination Beds on Left & Right */}
            {[-3.6, 3.6].map((bx) => (
              <group key={bx} position={[bx, 0, 0.2]}>
                <mesh position={[0, 0.42, 0]} castShadow>
                  <boxGeometry args={[1.4, 0.35, 2.2]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0.62, -0.75]}>
                  <boxGeometry args={[1.1, 0.16, 0.4]} />
                  <meshStandardMaterial color="#38bdf8" />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {theme === 'polling' && (
          <group>
            {/* Private Voting Cubicle & Transparent Ballot Box */}
            <mesh position={[-3.4, 0.95, 0.2]} castShadow>
              <boxGeometry args={[1.4, 1.9, 1.4]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[3.2, 0.55, 0.2]} castShadow>
              <boxGeometry args={[0.85, 1.0, 0.85]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
            </mesh>
          </group>
        )}

        {theme === 'showroom' && (
          <group>
            {/* Display Cars / Workstations inside Auto Mart or Oluyole Hub */}
            <mesh position={[-3.4, 0.45, 0.4]} castShadow>
              <boxGeometry args={[1.4, 0.65, 2.1]} />
              <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.3} />
            </mesh>
            <mesh position={[3.4, 0.5, 0.4]} castShadow>
              <boxGeometry args={[1.45, 0.72, 2.2]} />
              <meshStandardMaterial color="#7c3aed" roughness={0.3} metalness={0.3} />
            </mesh>
          </group>
        )}

        {theme === 'civic' && (
          <group>
            {/* Auditorium Benches */}
            {[-3.4, 3.4].map((bx) => (
              <group key={bx}>
                <mesh position={[bx, 0.35, -0.4]} castShadow>
                  <boxGeometry args={[2.0, 0.5, 0.6]} />
                  <meshStandardMaterial color="#78350f" />
                </mesh>
                <mesh position={[bx, 0.35, 1.1]} castShadow>
                  <boxGeometry args={[2.0, 0.5, 0.6]} />
                  <meshStandardMaterial color="#78350f" />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* --- EXIT DOOR BACK TO 3D IBADAN --- */}
        <group
          position={[0, 0, 3.85]}
          onClick={(e) => {
            e.stopPropagation();
            onExit();
          }}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <planeGeometry args={[2.2, 0.9]} />
            <meshStandardMaterial color="#059669" />
          </mesh>
          {showLabels && (
            <Html position={[0, 0.85, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={onExit}
                className="whitespace-nowrap rounded-full border border-emerald-300 bg-slate-950/90 px-3 py-1 text-[10px] font-extrabold text-emerald-300 shadow-lg"
              >
                🚪 Step Outside to Ibadan
              </button>
            </Html>
          )}
        </group>

        <WalkableVisitor
          avatar={playerAvatar}
          playerName={playerName}
          showLabel={showLabels}
          targetPos={walkTarget}
          dpadVector={dpadVector}
        />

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
