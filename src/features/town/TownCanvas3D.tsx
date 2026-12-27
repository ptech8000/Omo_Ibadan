import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Group } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';
import {
  TOWN_NPCS,
  type PlayableAvatar,
  type TownNPC
} from '../../data/characters';
import { Character3D } from './Character3D';
import {
  IbadanBrownRoofCluster,
  IbadanLandmarkMesh,
  IbadanMicraTaxi,
  KekeNapep
} from './IbadanLandmarks3D';

export interface DpadVector {
  x: number;
  z: number;
}

interface TownCanvas3DProps {
  lang: LanguageCode;
  playerAvatar: PlayableAvatar;
  playerName: string;
  speedMultiplier?: number;
  selectedBuildingId: string | null;
  selectedNpcId: string | null;
  externalWalkTarget: [number, number] | null;
  dpadVector: DpadVector;
  timeOfDay: 'day' | 'sunset';
  onSelectBuilding: (building: TownBuilding) => void;
  onSelectNpc: (npc: TownNPC) => void;
  onPlayerMove?: (pos: [number, number]) => void;
}

function StylizedTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.1, 0.15, 1.0, 6]} />
        <meshLambertMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <dodecahedronGeometry args={[0.62, 0]} />
        <meshLambertMaterial color="#15803d" />
      </mesh>
    </group>
  );
}

function RingRoadRoundabout() {
  return (
    <group position={[0, 0, 0]}>
      {/* Roundabout island */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[2.1, 2.35, 0.24, 20]} />
        <meshLambertMaterial color="#15803d" />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[1.1, 1.25, 0.14, 16]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>
      {/* Flagpole */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 3.2, 8]} />
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0.22, 3.0, 0]}>
        <boxGeometry args={[0.36, 0.56, 0.04]} />
        <meshLambertMaterial color="#059669" />
      </mesh>
      <mesh position={[0.58, 3.0, 0]}>
        <boxGeometry args={[0.36, 0.56, 0.04]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.94, 3.0, 0]}>
        <boxGeometry args={[0.36, 0.56, 0.04]} />
        <meshLambertMaterial color="#059669" />
      </mesh>
    </group>
  );
}

function PlayerWalker({
  avatar,
  playerName,
  speedMultiplier = 1,
  targetPos,
  dpadVector,
  controlsRef,
  onPlayerMove
}: {
  avatar: PlayableAvatar;
  playerName: string;
  speedMultiplier?: number;
  targetPos: [number, number] | null;
  dpadVector: DpadVector;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onPlayerMove?: (pos: [number, number]) => void;
}) {
  const groupRef = useRef<Group>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const [isMoving, setIsMoving] = useState(false);
  const movingRef = useRef(false);
  const localTargetRef = useRef<[number, number] | null>(null);
  const lastReportRef = useRef(0);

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

  useFrame(({ camera, clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const speed = 4.6 * speedMultiplier;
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
      const diffX = tx - group.position.x;
      const diffZ = tz - group.position.z;
      const dist = Math.hypot(diffX, diffZ);
      if (dist > 0.18) {
        const step = Math.min(dist, speed * delta);
        dx = (diffX / dist) * step;
        dz = (diffZ / dist) * step;
      } else {
        localTargetRef.current = null;
      }
    }

    const nowMoving = Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005;
    if (nowMoving) {
      const nextX = Math.max(-18.5, Math.min(18.5, group.position.x + dx));
      const nextZ = Math.max(-18.5, Math.min(18.5, group.position.z + dz));
      const actualDx = nextX - group.position.x;
      const actualDz = nextZ - group.position.z;
      group.position.x = nextX;
      group.position.z = nextZ;
      group.rotation.y = Math.atan2(dx, dz);

      // Smoothly move camera + orbit target with the player (Lagos Life style follow-cam)
      if (controlsRef.current) {
        controlsRef.current.target.x += actualDx;
        controlsRef.current.target.z += actualDz;
        camera.position.x += actualDx;
        camera.position.z += actualDz;
      }

      if (onPlayerMove && clock.getElapsedTime() - lastReportRef.current > 0.25) {
        lastReportRef.current = clock.getElapsedTime();
        onPlayerMove([nextX, nextZ]);
      }
    }

    if (movingRef.current !== nowMoving) {
      movingRef.current = nowMoving;
      setIsMoving(nowMoving);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 3.4]}>
      <Character3D
        appearance={avatar.appearance}
        label={`${playerName}`}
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
  speedMultiplier = 1,
  selectedBuildingId,
  selectedNpcId,
  externalWalkTarget,
  dpadVector,
  timeOfDay,
  onSelectBuilding,
  onSelectNpc,
  onPlayerMove
}: TownCanvas3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    if (externalWalkTarget) {
      setWalkTarget(externalWalkTarget);
    }
  }, [externalWalkTarget]);

  const handleNpcTap = (npc: TownNPC) => {
    const offsetX = npc.position[0] > 0 ? -0.95 : 0.95;
    setWalkTarget([npc.position[0] + offsetX, npc.position[2] + 0.65]);
    onSelectNpc(npc);
  };

  const handleBuildingTap = (bldg: TownBuilding) => {
    setWalkTarget(bldg.walkPoint);
    onSelectBuilding(bldg);
  };

  const isSunset = timeOfDay === 'sunset';

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${
        isSunset
          ? 'bg-gradient-to-b from-orange-950 via-amber-950/90 to-slate-950'
          : 'bg-gradient-to-b from-sky-800 via-sky-900 to-emerald-950'
      }`}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 9.2, 14.5], fov: 46 }}
        gl={{ antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={isSunset ? 0.55 : 0.85} />
        <hemisphereLight
          args={isSunset ? ['#fdba74', '#451a03', 0.7] : ['#bae6fd', '#14532d', 0.65]}
        />
        <directionalLight
          position={isSunset ? [-12, 8, 10] : [10, 16, 10]}
          intensity={isSunset ? 1.15 : 1.0}
          color={isSunset ? '#fed7aa' : '#ffffff'}
        />
        <fog attach="fog" args={[isSunset ? '#431407' : '#0c4a6e', 24, 52]} />

        {/* Clickable Ibadan ground plane (laterite-warm green terrain) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            setWalkTarget([
              Math.max(-18, Math.min(18, pt.x)),
              Math.max(-18, Math.min(18, pt.z))
            ]);
          }}
        >
          <circleGeometry args={[28, 36]} />
          <meshLambertMaterial color="#166534" />
        </mesh>

        {/* Main Ibadan Cross-City Boulevards (Dugbe-Bodija & Mapo-Agodi) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[3.4, 38]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[38, 3.4]} />
          <meshLambertMaterial color="#334155" />
        </mesh>

        {/* Dashed lane markings */}
        {[-12, -8, -4, 4, 8, 12].map((pos) => (
          <group key={pos}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, pos]}>
              <planeGeometry args={[0.14, 1.4]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.03, 0]}>
              <planeGeometry args={[1.4, 0.14]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
          </group>
        ))}

        {/* Tap-to-walk glowing marker */}
        {walkTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkTarget[0], 0.05, walkTarget[1]]}>
            <ringGeometry args={[0.24, 0.4, 18]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.85} />
          </mesh>
        )}

        <RingRoadRoundabout />

        {/* Live Animated Ibadan Traffic (Micra Taxis & Keke Napep) */}
        <IbadanMicraTaxi axis="x" laneOffset={0.85} speed={3.8} range={14.5} />
        <IbadanMicraTaxi axis="x" laneOffset={-0.85} speed={-3.4} range={14.5} />
        <KekeNapep axis="z" laneOffset={0.85} speed={2.9} range={14} />
        <IbadanMicraTaxi axis="z" laneOffset={-0.85} speed={-3.5} range={14} />

        {/* Playable User Character */}
        <PlayerWalker
          avatar={playerAvatar}
          playerName={playerName}
          speedMultiplier={speedMultiplier}
          targetPos={walkTarget}
          dpadVector={dpadVector}
          controlsRef={controlsRef}
          onPlayerMove={onPlayerMove}
        />

        {/* 6 Interactive Ibadan NPCs */}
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

        {/* 8 Iconic Ibadan Landmarks */}
        {TOWN_BUILDINGS.map((bldg) => (
          <IbadanLandmarkMesh
            key={bldg.id}
            building={bldg}
            lang={lang}
            isSelected={selectedBuildingId === bldg.id}
            onSelect={() => handleBuildingTap(bldg)}
          />
        ))}

        {/* Signature Ibadan Brown-Roof Neighborhood Clusters */}
        <IbadanBrownRoofCluster position={[-15.5, 0, -5.0]} rotationY={0.3} />
        <IbadanBrownRoofCluster position={[15.5, 0, -4.5]} rotationY={-0.4} />
        <IbadanBrownRoofCluster position={[-15.0, 0, 7.5]} rotationY={0.8} />
        <IbadanBrownRoofCluster position={[15.2, 0, 7.2]} rotationY={-0.7} />
        <IbadanBrownRoofCluster position={[-5.5, 0, -15.5]} rotationY={0.1} />
        <IbadanBrownRoofCluster position={[5.8, 0, -15.5]} rotationY={-0.2} />

        {/* Trees around Ibadan */}
        <StylizedTree position={[-5.2, 0, -4.5]} />
        <StylizedTree position={[5.2, 0, -4.2]} />
        <StylizedTree position={[-5.5, 0, 5.4]} />
        <StylizedTree position={[5.4, 0, 5.2]} />
        <StylizedTree position={[-4.5, 0, 12.8]} />
        <StylizedTree position={[4.5, 0, 12.8]} />

        <OrbitControls
          ref={controlsRef}
          target={[0, 0.8, 3.4]}
          enablePan={false}
          minDistance={6.5}
          maxDistance={20}
          minPolarAngle={Math.PI / 7}
          maxPolarAngle={Math.PI / 2.35}
        />
      </Canvas>
    </div>
  );
}
