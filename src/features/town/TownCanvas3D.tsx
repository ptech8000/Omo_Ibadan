import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { Lock } from 'lucide-react';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';
import {
  TOWN_NPCS,
  type PlayableAvatar,
  type TownNPC
} from '../../data/characters';
import { Character3D } from './Character3D';

interface TownCanvas3DProps {
  lang: LanguageCode;
  playerAvatar: PlayableAvatar;
  playerName: string;
  selectedBuildingId: string | null;
  selectedNpcId: string | null;
  onSelectBuilding: (building: TownBuilding) => void;
  onSelectNpc: (npc: TownNPC) => void;
}

function StylizedTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.9, 6]} />
        <meshLambertMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshLambertMaterial color="#15803d" />
      </mesh>
    </group>
  );
}

function DanfoBus({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Main yellow body */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.0, 0.72, 2.0]} />
        <meshLambertMaterial color="#facc15" />
      </mesh>
      {/* Classic black double stripes */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.03, 0.1, 2.02]} />
        <meshLambertMaterial color="#111827" />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 0.68, 0.99]}>
        <boxGeometry args={[0.84, 0.3, 0.05]} />
        <meshLambertMaterial color="#38bdf8" />
      </mesh>
      {/* Wheels */}
      {(
        [
          [-0.48, 0.2, 0.6],
          [0.48, 0.2, 0.6],
          [-0.48, 0.2, -0.6],
          [0.48, 0.2, -0.6]
        ] as [number, number, number][]
      ).map((w, i) => (
        <mesh key={i} position={w} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 10]} />
          <meshLambertMaterial color="#1e293b" />
        </mesh>
      ))}
    </group>
  );
}

function FlagPole() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[1.15, 1.35, 0.24, 12]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 3.0, 8]} />
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0.22, 2.75, 0]}>
        <boxGeometry args={[0.35, 0.55, 0.04]} />
        <meshLambertMaterial color="#059669" />
      </mesh>
      <mesh position={[0.57, 2.75, 0]}>
        <boxGeometry args={[0.35, 0.55, 0.04]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.92, 2.75, 0]}>
        <boxGeometry args={[0.35, 0.55, 0.04]} />
        <meshLambertMaterial color="#059669" />
      </mesh>
    </group>
  );
}

function BuildingMesh({
  building,
  lang,
  isSelected,
  onSelect
}: {
  building: TownBuilding;
  lang: LanguageCode;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const scale = isSelected ? 1.07 : hovered ? 1.03 : 1;
  const label = building.translations[lang];

  return (
    <group
      position={building.position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.1, 0.16, 1.9]} />
        <meshLambertMaterial color={isSelected ? '#34d399' : '#334155'} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[1.65, 1.25, 1.45]} />
        <meshLambertMaterial color={building.unlocked ? building.color : '#475569'} />
      </mesh>
      <mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.38, 0.72, 4]} />
        <meshLambertMaterial color={building.unlocked ? building.roofColor : '#334155'} />
      </mesh>
      <mesh position={[0, 0.45, 0.74]}>
        <boxGeometry args={[0.42, 0.62, 0.05]} />
        <meshLambertMaterial color="#0f172a" />
      </mesh>

      <Html position={[0, 2.45, 0]} center distanceFactor={13}>
        <button
          type="button"
          onClick={onSelect}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-lg transition ${
            isSelected
              ? 'border-emerald-300 bg-emerald-500 text-slate-950'
              : building.unlocked
                ? 'border-white/25 bg-slate-900/90 text-white hover:bg-slate-800'
                : 'border-slate-600 bg-slate-900/80 text-slate-300'
          }`}
        >
          {!building.unlocked && <Lock className="h-3 w-3 text-slate-400" />}
          <span>{label.name}</span>
        </button>
      </Html>
    </group>
  );
}

function PlayerWalker({
  avatar,
  playerName,
  targetPos
}: {
  avatar: PlayableAvatar;
  playerName: string;
  targetPos: [number, number] | null;
}) {
  const groupRef = useRef<Group>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const [isMoving, setIsMoving] = useState(false);
  const movingRef = useRef(false);
  const localTargetRef = useRef<[number, number] | null>(null);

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
    const onUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const speed = 3.2;
    let dx = 0;
    let dz = 0;

    const keys = keysRef.current;
    if (keys.has('w') || keys.has('arrowup')) dz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dz += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    if (dx !== 0 || dz !== 0) {
      const len = Math.hypot(dx, dz);
      dx = (dx / len) * speed * delta;
      dz = (dz / len) * speed * delta;
    } else if (localTargetRef.current) {
      const [tx, tz] = localTargetRef.current;
      const diffX = tx - group.position.x;
      const diffZ = tz - group.position.z;
      const dist = Math.hypot(diffX, diffZ);
      if (dist > 0.14) {
        const step = Math.min(dist, speed * delta);
        dx = (diffX / dist) * step;
        dz = (diffZ / dist) * step;
      } else {
        localTargetRef.current = null;
      }
    }

    const nowMoving = Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005;
    if (nowMoving) {
      const nextX = Math.max(-6.5, Math.min(6.5, group.position.x + dx));
      const nextZ = Math.max(-6.5, Math.min(6.5, group.position.z + dz));
      group.position.x = nextX;
      group.position.z = nextZ;
      group.rotation.y = Math.atan2(dx, dz);
    }

    if (movingRef.current !== nowMoving) {
      movingRef.current = nowMoving;
      setIsMoving(nowMoving);
    }
  });

  return (
    <group ref={groupRef} position={[0.4, 0, 2.3]}>
      <Character3D
        appearance={avatar.appearance}
        label={`${playerName} (You)`}
        isPlayer
        isMoving={isMoving}
      />
    </group>
  );
}

export function TownCanvas3D({
  lang,
  playerAvatar,
  playerName,
  selectedBuildingId,
  selectedNpcId,
  onSelectBuilding,
  onSelectNpc
}: TownCanvas3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);

  const handleNpcTap = (npc: TownNPC) => {
    // Walk close to the NPC so it feels like walking up to chat
    const offsetX = npc.position[0] > 0 ? -0.85 : 0.85;
    setWalkTarget([npc.position[0] + offsetX, npc.position[2] + 0.55]);
    onSelectNpc(npc);
  };

  const handleBuildingTap = (bldg: TownBuilding) => {
    setWalkTarget([bldg.position[0] * 0.65, bldg.position[2] + 1.35]);
    onSelectBuilding(bldg);
  };

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-sky-950 via-slate-900 to-emerald-950 sm:h-[450px]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.6, 10.2], fov: 44 }}
        gl={{ antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.78} />
        <hemisphereLight args={['#bae6fd', '#064e3b', 0.6]} />
        <directionalLight position={[6, 10, 6]} intensity={0.95} />

        {/* Clickable Town ground plane for tap-to-walk */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            setWalkTarget([
              Math.max(-6.2, Math.min(6.2, pt.x)),
              Math.max(-6.2, Math.min(6.2, pt.z))
            ]);
          }}
        >
          <circleGeometry args={[9.5, 24]} />
          <meshLambertMaterial color="#14532d" />
        </mesh>

        {/* Cross roads */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[1.5, 13]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[13, 1.5]} />
          <meshLambertMaterial color="#334155" />
        </mesh>

        {/* Tap-to-walk destination ring */}
        {walkTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkTarget[0], 0.04, walkTarget[1]]}>
            <ringGeometry args={[0.18, 0.3, 16]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.8} />
          </mesh>
        )}

        <FlagPole />
        <DanfoBus position={[5.2, 0, 0.1]} />

        {/* Playable User Character */}
        <PlayerWalker
          avatar={playerAvatar}
          playerName={playerName}
          targetPos={walkTarget}
        />

        {/* Interactive Nigerian NPCs */}
        {TOWN_NPCS.map((npc) => (
          <group key={npc.id} position={npc.position} rotation={[0, npc.rotationY, 0]}>
            <Character3D
              appearance={npc.appearance}
              label={npc.name}
              isSelected={selectedNpcId === npc.id}
              onClick={() => handleNpcTap(npc)}
            />
          </group>
        ))}

        {/* Town Buildings */}
        {TOWN_BUILDINGS.map((bldg) => (
          <BuildingMesh
            key={bldg.id}
            building={bldg}
            lang={lang}
            isSelected={selectedBuildingId === bldg.id}
            onSelect={() => handleBuildingTap(bldg)}
          />
        ))}

        {/* Decorative trees */}
        <StylizedTree position={[-5.6, 0, -4.2]} />
        <StylizedTree position={[5.6, 0, -4.0]} />
        <StylizedTree position={[-5.8, 0, 0.4]} />
        <StylizedTree position={[0, 0, 5.1]} />

        <OrbitControls
          enablePan={false}
          minDistance={6.5}
          maxDistance={14.5}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] text-slate-200 backdrop-blur-sm">
        {lang === 'en'
          ? 'Tap ground or use WASD to walk • Tap any character or building to talk'
          : 'Tap ground or use WASD to waka • Tap any person or building to yarn'}
      </div>
    </div>
  );
}
