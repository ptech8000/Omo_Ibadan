import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { Group } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';
import {
  TOWN_NPCS,
  type CharacterAppearance,
  type PlayableAvatar,
  type TownNPC
} from '../../data/characters';
import { Character3D } from './Character3D';
import { PlayerVehicle3D } from './PlayerVehicle3D';
import { LiveScenario3D, type ScenarioOutcomeState } from './LiveScenario3D';
import type { RealLifeScenario } from '../../data/ibadanScenarios';
import {
  IbadanBrownRoofCluster,
  IbadanLandmarkMesh,
  IbadanMicraTaxi,
  KekeNapep
} from './IbadanLandmarks3D';
import {
  getNaturalLighting,
  IbadanSkyAndWeather3D,
  type IbadanWeather
} from './IbadanSkyAndWeather3D';
import { IbadanRoadsAndTerrain3D } from './IbadanRoadsAndTerrain3D';
import {
  BROWN_ROOF_POSITIONS,
  resolvePlayerCollisions,
  TREE_POSITIONS,
  type LiveVehicleCollider
} from './collision';

export interface DpadVector {
  x: number;
  z: number;
}

interface TownCanvas3DProps {
  lang: LanguageCode;
  playerAvatar: PlayableAvatar;
  playerName: string;
  playerHomeId: string;
  activeCarId: string;
  speedMultiplier?: number;
  showLabels?: boolean;
  selectedBuildingId: string | null;
  selectedNpcId: string | null;
  activeScenario?: RealLifeScenario | null;
  scenarioResolved?: boolean;
  scenarioOutcome?: ScenarioOutcomeState;
  onSelectScenario?: () => void;
  externalWalkTarget: [number, number] | null;
  teleportTarget?: [number, number] | null;
  dpadVector: DpadVector;
  gameMinutes: number;
  weather: IbadanWeather;
  onSelectBuilding: (building: TownBuilding) => void;
  onSelectNpc: (npc: TownNPC) => void;
  onPlayerMove?: (pos: [number, number]) => void;
}

/** Lively Ibadan pedestrian strolling peacefully along a boulevard sidewalk */
function StrollingPedestrian({
  axis,
  sidewalkOffset,
  minCoord,
  maxCoord,
  speed,
  appearance
}: {
  axis: 'x' | 'z';
  sidewalkOffset: number;
  minCoord: number;
  maxCoord: number;
  speed: number;
  appearance: CharacterAppearance;
}) {
  const ref = useRef<Group>(null);
  const posRef = useRef((minCoord + maxCoord) / 2);
  const dirRef = useRef(1);

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    posRef.current += dirRef.current * speed * delta;
    if (posRef.current > maxCoord) {
      posRef.current = maxCoord;
      dirRef.current = -1;
    } else if (posRef.current < minCoord) {
      posRef.current = minCoord;
      dirRef.current = 1;
    }
    if (axis === 'x') {
      g.position.set(posRef.current, 0.08, sidewalkOffset);
      g.rotation.y = dirRef.current > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      g.position.set(sidewalkOffset, 0.08, posRef.current);
      g.rotation.y = dirRef.current > 0 ? 0 : Math.PI;
    }
  });

  return (
    <group ref={ref}>
      <Character3D appearance={appearance} isMoving showLabel={false} />
    </group>
  );
}

function StylizedTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Soft canopy shadow pool on grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.92, 14]} />
        <meshBasicMaterial color="#052e16" transparent opacity={0.28} />
      </mesh>
      {/* Root flare + tapered bark trunk */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.25, 0.28, 8]} />
        <meshStandardMaterial color="#5c2d0c" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.16, 1.15, 8]} />
        <meshStandardMaterial color="#6b3410" roughness={0.92} />
      </mesh>
      {/* Multi-layered organic tropical canopy */}
      <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#166534" roughness={0.88} />
      </mesh>
      <mesh position={[0.38, 1.38, 0.22]} castShadow>
        <dodecahedronGeometry args={[0.46, 1]} />
        <meshStandardMaterial color="#15803d" roughness={0.86} />
      </mesh>
      <mesh position={[-0.36, 1.42, -0.22]} castShadow>
        <dodecahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#14532d" roughness={0.88} />
      </mesh>
      <mesh position={[0.14, 1.92, 0.08]} castShadow>
        <dodecahedronGeometry args={[0.44, 1]} />
        <meshStandardMaterial color="#22c55e" roughness={0.82} />
      </mesh>
    </group>
  );
}

function PlayerWalker({
  avatar,
  playerName,
  activeCarId,
  isNight,
  showLabel,
  speedMultiplier = 1,
  targetPos,
  teleportPos,
  dpadVector,
  controlsRef,
  vehiclesRef,
  onPlayerMove
}: {
  avatar: PlayableAvatar;
  playerName: string;
  activeCarId: string;
  isNight: boolean;
  showLabel: boolean;
  speedMultiplier?: number;
  targetPos: [number, number] | null;
  teleportPos?: [number, number] | null;
  dpadVector: DpadVector;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  vehiclesRef: React.RefObject<LiveVehicleCollider[]>;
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

  const pendingTeleportRef = useRef<[number, number] | null>(null);
  useEffect(() => {
    if (teleportPos) {
      pendingTeleportRef.current = teleportPos;
      localTargetRef.current = null;
    }
  }, [teleportPos]);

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

    if (pendingTeleportRef.current) {
      const [tx, tz] = pendingTeleportRef.current;
      pendingTeleportRef.current = null;
      const dxJump = tx - group.position.x;
      const dzJump = tz - group.position.z;
      group.position.x = tx;
      group.position.z = tz;
      if (controlsRef.current) {
        controlsRef.current.target.x += dxJump;
        controlsRef.current.target.z += dzJump;
        camera.position.x += dxJump;
        camera.position.z += dzJump;
      }
      onPlayerMove?.([tx, tz]);
      return;
    }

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

    const desiredX = group.position.x + dx;
    const desiredZ = group.position.z + dz;
    const resolved = resolvePlayerCollisions(desiredX, desiredZ, vehiclesRef.current);

    const actualDx = resolved.x - group.position.x;
    const actualDz = resolved.z - group.position.z;
    const actuallyMoved = Math.abs(actualDx) > 0.0005 || Math.abs(actualDz) > 0.0005;

    if (actuallyMoved) {
      group.position.x = resolved.x;
      group.position.z = resolved.z;

      if (Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005) {
        group.rotation.y = Math.atan2(dx, dz);
      }

      if (controlsRef.current) {
        controlsRef.current.target.x += actualDx;
        controlsRef.current.target.z += actualDz;
        camera.position.x += actualDx;
        camera.position.z += actualDz;
      }

      if (onPlayerMove && clock.getElapsedTime() - lastReportRef.current > 0.25) {
        lastReportRef.current = clock.getElapsedTime();
        onPlayerMove([resolved.x, resolved.z]);
      }
    }

    if (localTargetRef.current && resolved.blocked && !actuallyMoved) {
      localTargetRef.current = null;
    }

    const nowMoving = (Math.abs(dx) > 0.0005 || Math.abs(dz) > 0.0005) && actuallyMoved;
    if (movingRef.current !== nowMoving) {
      movingRef.current = nowMoving;
      setIsMoving(nowMoving);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.08, 4.6]}>
      {activeCarId !== 'car_foot' ? (
        <PlayerVehicle3D
          carId={activeCarId}
          label={playerName}
          showLabel={showLabel}
          isNight={isNight}
        />
      ) : (
        <Character3D
          appearance={avatar.appearance}
          modelId={avatar.id}
          label={playerName}
          showLabel={showLabel}
          isPlayer
          isMoving={isMoving}
        />
      )}
    </group>
  );
}

export function TownCanvas3D({
  lang,
  playerAvatar,
  playerName,
  playerHomeId,
  activeCarId,
  speedMultiplier = 1,
  showLabels = true,
  selectedBuildingId,
  selectedNpcId,
  activeScenario = null,
  scenarioResolved = false,
  scenarioOutcome = 'active',
  onSelectScenario,
  externalWalkTarget,
  teleportTarget = null,
  dpadVector,
  gameMinutes,
  weather,
  onSelectBuilding,
  onSelectNpc,
  onPlayerMove
}: TownCanvas3DProps) {
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const vehiclesRef = useRef<LiveVehicleCollider[]>([]);
  const { isNight } = getNaturalLighting(gameMinutes, weather);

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

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 7.2, 12.6], fov: 43 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          powerPreference: 'low-power'
        }}
      >
        <IbadanSkyAndWeather3D gameMinutes={gameMinutes} weather={weather} />

        {/* Invisible click-to-walk receiver plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.095, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            setWalkTarget([
              Math.max(-23, Math.min(23, pt.x)),
              Math.max(-23, Math.min(23, pt.z))
            ]);
          }}
        >
          <circleGeometry args={[35, 36]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Rich Ibadan Roads, Sidewalks, Crosswalks, Ring Road & Monument Roundabout */}
        <IbadanRoadsAndTerrain3D />

        {/* Tap-to-walk glowing marker */}
        {walkTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkTarget[0], 0.11, walkTarget[1]]}>
            <ringGeometry args={[0.24, 0.42, 18]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.9} />
          </mesh>
        )}

        {/* Live Animated Ibadan Traffic (Solid Colliders — Micra Taxis & Keke Napep) */}
        <IbadanMicraTaxi id="micra_1" axis="x" laneOffset={0.85} speed={3.8} range={16.5} vehiclesRef={vehiclesRef} />
        <IbadanMicraTaxi id="micra_2" axis="x" laneOffset={-0.85} speed={-3.4} range={16.5} vehiclesRef={vehiclesRef} />
        <KekeNapep id="keke_1" axis="z" laneOffset={0.85} speed={2.9} range={16} vehiclesRef={vehiclesRef} />
        <IbadanMicraTaxi id="micra_3" axis="z" laneOffset={-0.85} speed={-3.5} range={16.5} vehiclesRef={vehiclesRef} />

        {/* Playable User Character or Equipped 3D Ibadan Vehicle */}
        <PlayerWalker
          avatar={playerAvatar}
          playerName={playerName}
          activeCarId={activeCarId}
          isNight={isNight}
          showLabel={showLabels}
          speedMultiplier={speedMultiplier}
          targetPos={walkTarget}
          teleportPos={teleportTarget}
          dpadVector={dpadVector}
          controlsRef={controlsRef}
          vehiclesRef={vehiclesRef}
          onPlayerMove={onPlayerMove}
        />

        {/* 6 Interactive Ibadan NPCs */}
        {TOWN_NPCS.map((npc) => (
          <group key={npc.id} position={[npc.position[0], 0.06, npc.position[2]]} rotation={[0, npc.rotationY, 0]}>
            <Character3D
              appearance={npc.appearance}
              modelId={npc.id}
              label={npc.name}
              showLabel={showLabels}
              isSelected={selectedNpcId === npc.id}
              onClick={() => handleNpcTap(npc)}
            />
          </group>
        ))}

        {/* Strolling Ibadan Pedestrians on Sidewalks (makes city feel alive!) */}
        <StrollingPedestrian
          axis="z"
          sidewalkOffset={2.15}
          minCoord={5.2}
          maxCoord={13.5}
          speed={1.35}
          appearance={{
            skinColor: '#7c4a2d',
            outfitColor: '#ec4899',
            accentColor: '#fef08a',
            pantsColor: '#1e293b',
            hairColor: '#171717',
            headgear: 'gele'
          }}
        />
        <StrollingPedestrian
          axis="z"
          sidewalkOffset={-2.15}
          minCoord={-13.5}
          maxCoord={-5.2}
          speed={1.5}
          appearance={{
            skinColor: '#5c331c',
            outfitColor: '#0ea5e9',
            accentColor: '#ffffff',
            pantsColor: '#0f172a',
            hairColor: '#171717',
            headgear: 'cap'
          }}
        />
        <StrollingPedestrian
          axis="x"
          sidewalkOffset={-2.15}
          minCoord={5.2}
          maxCoord={13.5}
          speed={1.25}
          appearance={{
            skinColor: '#8d5534',
            outfitColor: '#f59e0b',
            accentColor: '#065f46',
            pantsColor: '#1e293b',
            hairColor: '#171717',
            headgear: 'hijab'
          }}
        />
        <StrollingPedestrian
          axis="x"
          sidewalkOffset={2.15}
          minCoord={-13.5}
          maxCoord={-5.2}
          speed={1.45}
          appearance={{
            skinColor: '#633721',
            outfitColor: '#10b981',
            accentColor: '#fde047',
            pantsColor: '#0f172a',
            hairColor: '#171717',
            headgear: 'fade'
          }}
        />

        {/* 15 Iconic Ibadan Landmarks & Upgraded Player Home */}
        {TOWN_BUILDINGS.map((bldg) => (
          <IbadanLandmarkMesh
            key={bldg.id}
            building={bldg}
            lang={lang}
            isSelected={selectedBuildingId === bldg.id}
            isNight={isNight}
            showLabel={showLabels}
            playerHomeId={playerHomeId}
            onSelect={() => handleBuildingTap(bldg)}
          />
        ))}

        {/* Live In-World 3D Real-Life Street Scenario Scene */}
        {activeScenario && (
          <LiveScenario3D
            scenario={activeScenario}
            lang={lang}
            showLabel={showLabels}
            resolved={scenarioResolved}
            outcomeState={scenarioOutcome}
            onSelect={() => {
              setWalkTarget(activeScenario.walkPoint);
              onSelectScenario?.();
            }}
          />
        )}

        {/* Signature Ibadan Brown-Roof Neighborhood Clusters (Zero Overlap) */}
        {BROWN_ROOF_POSITIONS.map((pos, idx) => (
          <IbadanBrownRoofCluster
            key={idx}
            position={pos}
            rotationY={idx % 2 === 0 ? 0.3 : -0.35}
            isNight={isNight}
          />
        ))}

        {/* Trees around Ibadan (Synced with Collision Engine) */}
        {TREE_POSITIONS.map((pos, idx) => (
          <StylizedTree key={idx} position={pos} />
        ))}

        <OrbitControls
          ref={controlsRef}
          target={[0, 1.0, 4.6]}
          enablePan={false}
          minDistance={6.0}
          maxDistance={22}
          minPolarAngle={Math.PI / 6.5}
          maxPolarAngle={Math.PI / 2.25}
        />

        {/* Post-Processing: Soft Emissive Bloom (Headlights, Streetlamps, Sirens), Vignette & ACES Filmic */}
        <EffectComposer multisampling={2}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.92}
            intensity={isNight ? 0.72 : 0.26}
          />
          <Vignette eskil={false} offset={0.24} darkness={isNight ? 0.45 : 0.22} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
