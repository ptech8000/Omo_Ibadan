import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { PlayableAvatar } from '../../data/characters';
import type { TownBuilding } from './townBuildings';
import { Character3D } from './Character3D';
import type { DpadVector } from './TownCanvas3D';
import { IbadanMicraModel } from './IbadanMicraModel';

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

/** Gently rotating showroom display car (Micra or SUV) */
function ShowroomDisplayCar({
  position,
  bodyColor,
  roofColor,
  isSuv = false
}: {
  position: [number, number, number];
  bodyColor: string;
  roofColor: string;
  isSuv?: boolean;
}) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.45;
  });

  return (
    <group position={position}>
      {/* Illuminated showroom turntable */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.65, 0.16, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.17, 0]}>
        <ringGeometry args={[1.42, 1.54, 24]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <group ref={ref} position={[0, 0.16, 0]}>
        {!isSuv ? (
          <IbadanMicraModel scale={1.15} />
        ) : (
          <>
            <mesh position={[0, 0.36, 0]} castShadow>
              <boxGeometry args={[1.05, 0.52, 2.0]} />
              <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.8, -0.08]} castShadow>
              <boxGeometry args={[0.92, 0.42, 1.25]} />
              <meshStandardMaterial color={roofColor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.78, 0.56]}>
              <boxGeometry args={[0.82, 0.28, 0.05]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.6} roughness={0.2} />
            </mesh>
            {[
              [-0.54, 0.18, 0.58],
              [0.54, 0.18, 0.58],
              [-0.54, 0.18, -0.58],
              [0.54, 0.18, -0.58]
            ].map((w, i) => (
              <mesh key={i} position={w as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.19, 0.19, 0.14, 10]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
            ))}
          </>
        )}
      </group>
    </group>
  );
}

/** Rising steam puffs above Item7Go / Iya Basira hot food counter */
function EaterySteam() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((c, i) => {
      const cyc = (t * 0.8 + i * 0.3) % 1;
      c.position.y = 1.2 + cyc * 0.85;
      c.scale.setScalar(0.45 + cyc * 0.65);
    });
  });

  return (
    <group ref={ref} position={[0, 0, -2.5]}>
      {[-1.2, 0, 1.2].map((x, i) => (
        <mesh key={i} position={[x, 1.3, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
        </mesh>
      ))}
    </group>
  );
}

/** Simple solid collision resolver so visitors walk around side displays & counter cleanly */
function resolveVisitorPos(tx: number, tz: number): [number, number] {
  let x = Math.max(-4.6, Math.min(4.6, tx));
  let z = Math.max(-1.5, Math.min(3.4, tz));

  const boxes = [
    { x: -3.6, z: 0.3, hw: 1.25, hd: 1.75 }, // Left props/shelves/beds/cars
    { x: 3.6, z: 0.3, hw: 1.25, hd: 1.75 } // Right props/shelves/beds/cars
  ];
  const r = 0.35;

  for (const b of boxes) {
    const px = b.hw + r;
    const pz = b.hd + r;
    const dx = x - b.x;
    const dz = z - b.z;
    if (Math.abs(dx) < px && Math.abs(dz) < pz) {
      const ox = px - Math.abs(dx);
      const oz = pz - Math.abs(dz);
      if (ox < oz) x += dx >= 0 ? ox + 0.02 : -(ox + 0.02);
      else z += dz >= 0 ? oz + 0.02 : -(oz + 0.02);
    }
  }
  return [Math.max(-4.6, Math.min(4.6, x)), Math.max(-1.5, Math.min(3.4, z))];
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

    if (Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005) {
      const [nx, nz] = resolveVisitorPos(g.position.x + dx, g.position.z + dz);
      const moved = Math.hypot(nx - g.position.x, nz - g.position.z) > 0.0005;
      g.position.x = nx;
      g.position.z = nz;
      if (moved) g.rotation.y = Math.atan2(dx, dz);
      else localTargetRef.current = null;
      if (movingRef.current !== moved) {
        movingRef.current = moved;
        setIsMoving(moved);
      }
    } else if (movingRef.current) {
      movingRef.current = false;
      setIsMoving(false);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.05, 2.3]}>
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
 * Rich, Detailed Walkable 3D Interiors for EVERY Ibadan Building!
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
        ? '#fde68a'
        : theme === 'mall'
          ? '#e2e8f0'
          : theme === 'showroom'
            ? '#cbd5e1'
            : '#d6d3d1';

  const wallAccent = building.color;

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 7.6, 9.4], fov: 43 }}>
        <color attach="background" args={['#0f172a']} />
        <ambientLight intensity={0.9} />
        <pointLight position={[0, 4.8, 0]} intensity={16} distance={22} color="#fffbeb" castShadow />
        <pointLight position={[-3.5, 3.6, 0]} intensity={6} distance={12} color="#e0f2fe" />
        <pointLight position={[3.5, 3.6, 0]} intensity={6} distance={12} color="#fef3c7" />

        {/* Floor & Tile Grid */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            setWalkTarget(resolveVisitorPos(e.point.x, e.point.z));
          }}
        >
          <planeGeometry args={[11.6, 8.8]} />
          <meshStandardMaterial color={floorColor} roughness={0.55} />
        </mesh>
        <gridHelper args={[11.2, 12, '#64748b', '#94a3b8']} position={[0, 0.01, 0]} />

        {/* Back & Side Architectural Walls + Baseboards */}
        <mesh position={[0, 1.95, -4.3]} receiveShadow>
          <boxGeometry args={[11.6, 3.9, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.4, -4.16]}>
          <boxGeometry args={[11.2, 0.72, 0.06]} />
          <meshStandardMaterial color={wallAccent} />
        </mesh>
        <mesh position={[-5.8, 1.95, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.9, 8.8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
        <mesh position={[5.8, 1.95, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.9, 8.8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>

        {/* Overhead Glowing Ceiling Light Strips */}
        {[-2.8, 0, 2.8].map((lx) => (
          <mesh key={lx} position={[lx, 3.78, -0.5]}>
            <boxGeometry args={[1.6, 0.08, 0.35]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={1.2} />
          </mesh>
        ))}

        {/* --- MAIN SERVICE COUNTER + POS / MONITOR + INDOOR ATTENDANT --- */}
        <group
          position={[0, 0, -2.55]}
          onClick={(e) => {
            e.stopPropagation();
            setWalkTarget([0, -1.1]);
            onUseCounter();
          }}
        >
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.6, 1.05, 0.88]} />
            <meshStandardMaterial color={wallAccent} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[4.75, 0.1, 0.98]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          {/* Counter POS / Computer Monitor */}
          <mesh position={[1.25, 1.38, 0.1]} castShadow>
            <boxGeometry args={[0.55, 0.42, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[1.25, 1.38, 0.15]}>
            <planeGeometry args={[0.46, 0.32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
          </mesh>

          {/* Attendant NPC behind counter */}
          <group position={[0, 0.05, -0.88]}>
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
            <Html position={[0, 2.35, 0]} center distanceFactor={10} zIndexRange={[1, 10]}>
              <button
                type="button"
                onClick={onUseCounter}
                className="whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-500 px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-xl hover:bg-emerald-400"
              >
                ✨ Open Counter ({copy.name})
              </button>
            </Html>
          )}
        </group>

        {/* --- 1. SHOPPING MALL / SUPERMARKET INTERIOR --- */}
        {theme === 'mall' && (
          <group>
            {/* Glowing Mall Promo Screen on Back Wall */}
            <mesh position={[0, 2.25, -4.14]}>
              <boxGeometry args={[4.4, 1.1, 0.08]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 2.25, -4.08]}>
              <planeGeometry args={[4.1, 0.88]} />
              <meshStandardMaterial color={wallAccent} emissive={wallAccent} emissiveIntensity={0.65} />
            </mesh>

            {/* Stocked Supermarket Shelves (Left & Right) */}
            {[-3.8, 3.8].map((sx) => (
              <group key={sx} position={[sx, 0, 0.3]}>
                <mesh position={[0, 1.0, 0]} castShadow>
                  <boxGeometry args={[1.05, 1.95, 3.8]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                {[0.45, 0.95, 1.45, 1.85].map((sy, idx) => (
                  <mesh key={sy} position={[sx < 0 ? 0.54 : -0.54, sy, 0]}>
                    <boxGeometry args={[0.2, 0.24, 3.4]} />
                    <meshStandardMaterial
                      color={['#ef4444', '#f59e0b', '#10b981', '#38bdf8'][idx]}
                    />
                  </mesh>
                ))}
              </group>
            ))}

            {/* Browsing Shopper NPC */}
            <group position={[-2.1, 0.05, 0.6]} rotation={[0, -1.4, 0]}>
              <Character3D
                appearance={{
                  skinColor: '#8d5534',
                  outfitColor: '#a855f7',
                  accentColor: '#fde047',
                  pantsColor: '#1e293b',
                  hairColor: '#171717',
                  headgear: 'hijab'
                }}
                showLabel={false}
              />
            </group>
          </group>
        )}

        {/* --- 2. EATERY INTERIOR (Item7Go / Iya Basira Amala Buka) --- */}
        {theme === 'eatery' && (
          <group>
            <EaterySteam />
            {/* Glowing Menu Board on Back Wall */}
            <mesh position={[0, 2.25, -4.14]}>
              <boxGeometry args={[4.8, 1.15, 0.08]} />
              <meshStandardMaterial color="#1c1917" />
            </mesh>
            <mesh position={[0, 2.25, -4.08]}>
              <planeGeometry args={[4.5, 0.92]} />
              <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.65} />
            </mesh>

            {/* Cold Drinks Fridge on Back Right */}
            <mesh position={[4.5, 1.15, -3.55]} castShadow>
              <boxGeometry args={[1.05, 2.2, 0.85]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[4.5, 1.25, -3.1]}>
              <planeGeometry args={[0.8, 1.55]} />
              <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>

            {/* 4 Dining Tables with Chairs & Food Plates */}
            {[
              [-3.6, 1.1],
              [3.6, 1.1],
              [-3.6, -0.7],
              [3.6, -0.7]
            ].map(([tx, tz], i) => (
              <group key={i} position={[tx, 0, tz]}>
                <mesh position={[0, 0.52, 0]} castShadow>
                  <cylinderGeometry args={[0.66, 0.66, 0.08, 14]} />
                  <meshStandardMaterial color="#92400e" />
                </mesh>
                <mesh position={[0, 0.26, 0]}>
                  <cylinderGeometry args={[0.08, 0.14, 0.52, 8]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                {/* Plates on table */}
                <mesh position={[-0.22, 0.58, 0]}>
                  <cylinderGeometry args={[0.16, 0.14, 0.04, 10]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.22, 0.58, 0]}>
                  <cylinderGeometry args={[0.16, 0.14, 0.04, 10]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                {/* Chairs */}
                {[-0.85, 0.85].map((cx) => (
                  <mesh key={cx} position={[cx, 0.28, 0]} castShadow>
                    <boxGeometry args={[0.36, 0.5, 0.36]} />
                    <meshStandardMaterial color="#ea580c" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        )}

        {/* --- 3. HOSPITAL & FIRST HEALTH WELLNESS INTERIOR --- */}
        {theme === 'hospital' && (
          <group>
            {/* Glowing Medical Cross on Back Wall */}
            <mesh position={[0, 2.25, -4.12]}>
              <boxGeometry args={[1.15, 0.32, 0.06]} />
              <meshStandardMaterial color={wallAccent} emissive={wallAccent} emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 2.25, -4.12]}>
              <boxGeometry args={[0.32, 1.15, 0.06]} />
              <meshStandardMaterial color={wallAccent} emissive={wallAccent} emissiveIntensity={0.8} />
            </mesh>

            {/* 2 Detailed Hospital Examination Beds + IV Stands */}
            {[-3.6, 3.6].map((bx) => (
              <group key={bx} position={[bx, 0, 0.2]}>
                <mesh position={[0, 0.36, 0]} castShadow>
                  <boxGeometry args={[1.45, 0.25, 2.3]} />
                  <meshStandardMaterial color="#cbd5e1" />
                </mesh>
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[1.35, 0.18, 2.15]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0.65, 0.4]}>
                  <boxGeometry args={[1.36, 0.08, 1.15]} />
                  <meshStandardMaterial color="#38bdf8" />
                </mesh>
                <mesh position={[0, 0.68, -0.78]}>
                  <boxGeometry args={[0.95, 0.16, 0.38]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
                {/* IV Drip Stand */}
                <mesh position={[bx < 0 ? 0.92 : -0.92, 1.0, -0.7]}>
                  <cylinderGeometry args={[0.03, 0.04, 2.0, 6]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.6} />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* --- 4. CHALLENGE POLLING UNIT INTERIOR --- */}
        {theme === 'polling' && (
          <group>
            {/* Civic Banner on Back Wall */}
            <mesh position={[-1.4, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 0.95, 0.05]} />
              <meshStandardMaterial color="#059669" />
            </mesh>
            <mesh position={[0, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 0.95, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[1.4, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 0.95, 0.05]} />
              <meshStandardMaterial color="#059669" />
            </mesh>

            {/* Private Voting Cubicles */}
            <mesh position={[-3.6, 0.98, 0.2]} castShadow>
              <boxGeometry args={[1.5, 1.95, 1.5]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Transparent Ballot Box on Pedestal */}
            <mesh position={[3.5, 0.35, 0.2]} castShadow>
              <boxGeometry args={[1.1, 0.7, 1.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[3.5, 1.15, 0.2]} castShadow>
              <boxGeometry args={[0.85, 0.95, 0.85]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.55} />
            </mesh>
          </group>
        )}

        {/* --- 5. AUTO SHOWROOM & WORK HUB INTERIOR --- */}
        {theme === 'showroom' && (
          <group>
            <ShowroomDisplayCar
              position={[-3.6, 0, 0.3]}
              bodyColor="#facc15"
              roofColor="#881337"
            />
            <ShowroomDisplayCar
              position={[3.6, 0, 0.3]}
              bodyColor="#7c3aed"
              roofColor="#4c1d95"
              isSuv
            />
          </group>
        )}

        {/* --- 6. CIVIC HALL / ACADEMY / LANDMARK INTERIOR --- */}
        {theme === 'civic' && (
          <group>
            {/* Nigerian Green-White-Green Civic Banner */}
            <mesh position={[-1.4, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 1.0, 0.05]} />
              <meshStandardMaterial color="#059669" />
            </mesh>
            <mesh position={[0, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 1.0, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[1.4, 2.25, -4.12]}>
              <boxGeometry args={[1.4, 1.0, 0.05]} />
              <meshStandardMaterial color="#059669" />
            </mesh>

            {/* Auditorium Seating Rows + Decorative Palms */}
            {[-3.5, 3.5].map((bx) => (
              <group key={bx}>
                {[-0.6, 0.4, 1.4].map((bz) => (
                  <mesh key={bz} position={[bx, 0.32, bz]} castShadow>
                    <boxGeometry args={[2.1, 0.48, 0.55]} />
                    <meshStandardMaterial color="#78350f" />
                  </mesh>
                ))}
                {/* Potted indoor palm at back corner */}
                <group position={[bx > 0 ? 4.8 : -4.8, 0, -3.4]}>
                  <mesh position={[0, 0.28, 0]} castShadow>
                    <cylinderGeometry args={[0.28, 0.22, 0.55, 10]} />
                    <meshStandardMaterial color="#9a3412" />
                  </mesh>
                  <mesh position={[0, 0.95, 0]} castShadow>
                    <dodecahedronGeometry args={[0.5, 1]} />
                    <meshStandardMaterial color="#16a34a" />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
        )}

        {/* --- EXIT DOOR BACK TO 3D IBADAN --- */}
        <group
          position={[0, 0, 3.9]}
          onClick={(e) => {
            e.stopPropagation();
            onExit();
          }}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <planeGeometry args={[2.3, 0.92]} />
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
          maxDistance={14.0}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
          minAzimuthAngle={-Math.PI / 3.4}
          maxAzimuthAngle={Math.PI / 3.4}
        />
      </Canvas>
    </div>
  );
}
