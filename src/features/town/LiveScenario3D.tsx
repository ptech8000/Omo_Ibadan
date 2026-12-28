import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { RealLifeScenario } from '../../data/ibadanScenarios';
import { IbadanMicraModel } from './IbadanMicraModel';
import { Character3D } from './Character3D';

export type ScenarioOutcomeState = 'active' | 'safe_resolved' | 'risky_resolved';

interface LiveScenario3DProps {
  scenario: RealLifeScenario;
  lang: LanguageCode;
  showLabel: boolean;
  resolved: boolean;
  outcomeState?: ScenarioOutcomeState;
  onSelect: () => void;
}

/** Animated rising smoke, water spray, fever heat, or healing sparkles */
function RisingParticles({
  color,
  speed = 1.4,
  spread = 0.28,
  count = 5
}: {
  color: string;
  speed?: number;
  spread?: number;
  count?: number;
}) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((c, i) => {
      const cycle = (t * speed + i / count) % 1;
      c.position.y = 0.2 + cycle * 1.55;
      c.scale.setScalar(0.45 + Math.sin(cycle * Math.PI) * 0.85);
    });
  });

  return (
    <group ref={ref}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * spread, 0.3, Math.sin(angle) * spread]}
          >
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={0.72} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Dramatic 3D celebration sparkles (safe choice) or crimson shockwave burst (risky choice) */
function OutcomeBurst3D({ outcomeState }: { outcomeState: ScenarioOutcomeState }) {
  const ref = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.y = t * 1.6;
      ref.current.children.forEach((child, idx) => {
        const cycle = (t * 1.4 + idx * 0.14) % 1;
        const angle = (idx / 8) * Math.PI * 2;
        const radius = 0.4 + cycle * 1.3;
        child.position.set(
          Math.cos(angle) * radius,
          0.35 + cycle * 2.1,
          Math.sin(angle) * radius
        );
        child.scale.setScalar(Math.max(0.1, 1 - cycle));
      });
    }
    if (ringRef.current) {
      const pulse = 1 + ((t * 1.8) % 1) * 1.1;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  if (outcomeState === 'active') return null;
  const isSafe = outcomeState === 'safe_resolved';
  const mainColor = isSafe ? '#34d399' : '#f43f5e';
  const accentColor = isSafe ? '#facc15' : '#fb923c';

  return (
    <group>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <ringGeometry args={[0.8, 1.05, 24]} />
        <meshBasicMaterial color={mainColor} transparent opacity={0.65} />
      </mesh>
      <group ref={ref}>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshBasicMaterial color={i % 2 === 0 ? mainColor : accentColor} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Floating comic-style 3D speech bubble above acting NPCs */
function SpeechBubble({
  position,
  text,
  tone = 'amber'
}: {
  position: [number, number, number];
  text: string;
  tone?: 'amber' | 'emerald' | 'rose' | 'sky';
}) {
  const palette =
    tone === 'emerald'
      ? 'border-emerald-400/80 bg-emerald-950/92 text-emerald-100'
      : tone === 'rose'
        ? 'border-rose-400/80 bg-rose-950/92 text-rose-100'
        : tone === 'sky'
          ? 'border-sky-400/80 bg-sky-950/92 text-sky-100'
          : 'border-amber-300/80 bg-slate-950/92 text-amber-100';

  return (
    <Html position={position} center distanceFactor={11} zIndexRange={[1, 10]}>
      <div
        className={`whitespace-nowrap rounded-2xl border px-2.5 py-1 text-[10px] font-extrabold shadow-xl ${palette}`}
      >
        “{text}”
      </div>
    </Html>
  );
}

/** 1. MOVING MICRA RUSH AT IWO ROAD: Rolling Micra + Waving Conductor + Safely Parked Micra */
function RollingMicraScene({
  outcomeState,
  showLabel
}: {
  outcomeState: ScenarioOutcomeState;
  showLabel: boolean;
}) {
  const micraRef = useRef<Group>(null);
  const conductorRef = useRef<Group>(null);
  const resolved = outcomeState !== 'active';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (micraRef.current) {
      if (!resolved) {
        micraRef.current.position.x = -1.7 + ((t * 1.65) % 3.4);
      } else if (outcomeState === 'risky_resolved') {
        micraRef.current.position.x = Math.min(3.5, micraRef.current.position.x + 0.08);
      } else {
        micraRef.current.position.x = 0.2;
      }
    }
    if (conductorRef.current && !resolved) {
      conductorRef.current.position.y = 0.05 + Math.abs(Math.sin(t * 7)) * 0.14;
    }
  });

  return (
    <group>
      {/* Rolling Moving Micra */}
      <group ref={micraRef} rotation={[0, Math.PI / 2, 0]}>
        <IbadanMicraModel scale={1.12} />
      </group>
      {/* Waving Bus Conductor jumping & shouting */}
      <group ref={conductorRef} position={[0.35, 0.05, 1.15]} rotation={[0, -0.35, 0]}>
        <Character3D
          appearance={{
            skinColor: '#5c331c',
            outfitColor: '#eab308',
            accentColor: '#7f1d1d',
            pantsColor: '#0f172a',
            hairColor: '#171717',
            headgear: 'fade'
          }}
          isMoving={!resolved}
          showLabel={false}
        />
      </group>
      {/* Second Safely Parked Micra waiting nearby */}
      <group position={[-1.4, 0, -1.35]} rotation={[0, Math.PI / 2, 0]}>
        <IbadanMicraModel scale={0.95} />
      </group>
      {showLabel && (
        <SpeechBubble
          position={[0.35, 1.85, 1.15]}
          text={
            outcomeState === 'active'
              ? 'Challenge! Iwo Road! Jump enter!'
              : outcomeState === 'safe_resolved'
                ? 'Smart move! Safe ride ready!'
                : 'Chai! You nearly slip for road!'
          }
          tone={
            outcomeState === 'safe_resolved'
              ? 'emerald'
              : outcomeState === 'risky_resolved'
                ? 'rose'
                : 'amber'
          }
        />
      )}
    </group>
  );
}

/** 7. MALARIA FEVER ALERT: Full UCH Ambulance w/ Flashing Red-Blue Siren + Doctor + Hustler Friend + Fever Waves */
function MalariaAmbulanceScene({
  outcomeState,
  showLabel
}: {
  outcomeState: ScenarioOutcomeState;
  showLabel: boolean;
}) {
  const redLightRef = useRef<MeshStandardMaterial>(null);
  const blueLightRef = useRef<MeshStandardMaterial>(null);
  const doctorRef = useRef<Group>(null);
  const friendRef = useRef<Group>(null);
  const resolved = outcomeState !== 'active';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const flash = Math.sin(t * 10) > 0;
    if (redLightRef.current) {
      redLightRef.current.emissiveIntensity = resolved ? 0.3 : flash ? 2.4 : 0.2;
    }
    if (blueLightRef.current) {
      blueLightRef.current.emissiveIntensity = resolved ? 0.3 : !flash ? 2.4 : 0.2;
    }
    if (doctorRef.current && !resolved) {
      doctorRef.current.position.y = 0.05 + Math.abs(Math.sin(t * 4.5)) * 0.08;
    }
    if (friendRef.current) {
      if (!resolved) {
        friendRef.current.rotation.y = -0.6 + Math.sin(t * 3) * 0.25;
      } else if (outcomeState === 'safe_resolved') {
        friendRef.current.rotation.y = Math.PI;
      }
    }
  });

  return (
    <group>
      {/* Full Detailed UCH Ibadan Ambulance Van */}
      <group position={[0.75, 0, -0.15]} rotation={[0, -0.25, 0]}>
        {/* Main White Ambulance Body */}
        <mesh position={[0, 0.56, -0.15]} castShadow>
          <boxGeometry args={[1.18, 0.88, 1.55]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Front Cab & Hood */}
        <mesh position={[0, 0.44, 0.86]} castShadow>
          <boxGeometry args={[1.12, 0.62, 0.56]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Ambulance Windshield */}
        <mesh position={[0, 0.72, 0.76]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[1.0, 0.36, 0.06]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.2} />
        </mesh>
        {/* Red Emergency Stripe Around Body */}
        <mesh position={[0, 0.44, -0.15]}>
          <boxGeometry args={[1.21, 0.14, 1.56]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Side Red Crosses */}
        {[-0.61, 0.61].map((sx, i) => (
          <group key={i} position={[sx, 0.72, -0.15]}>
            <mesh>
              <boxGeometry args={[0.02, 0.32, 0.1]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.02, 0.1, 0.32]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
          </group>
        ))}
        {/* Alternating Flashing Red & Blue Siren Beacons */}
        <mesh position={[-0.22, 1.07, 0.45]}>
          <boxGeometry args={[0.26, 0.14, 0.2]} />
          <meshStandardMaterial
            ref={redLightRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={2.0}
          />
        </mesh>
        <mesh position={[0.22, 1.07, 0.45]}>
          <boxGeometry args={[0.26, 0.14, 0.2]} />
          <meshStandardMaterial
            ref={blueLightRef}
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* 4 Ambulance Wheels */}
        {[
          [-0.58, 0.18, 0.72],
          [0.58, 0.18, 0.72],
          [-0.58, 0.18, -0.55],
          [0.58, 0.18, -0.55]
        ].map((w, i) => (
          <mesh key={i} position={w as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* UCH Doctor NPC with First-Aid Kit */}
      <group ref={doctorRef} position={[-0.68, 0.05, 0.55]} rotation={[0, 0.65, 0]}>
        <Character3D
          appearance={{
            skinColor: '#7c4a2d',
            outfitColor: '#ffffff',
            accentColor: '#ef4444',
            pantsColor: '#1e293b',
            hairColor: '#171717',
            headgear: 'afro'
          }}
          isMoving={!resolved}
          showLabel={false}
        />
        {/* Handheld Medical Box */}
        <mesh position={[0.32, 0.52, 0.12]}>
          <boxGeometry args={[0.22, 0.18, 0.12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.32, 0.52, 0.19]}>
          <boxGeometry args={[0.1, 0.04, 0.01]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* Friend telling you to "Ignore am go hustle" */}
      <group ref={friendRef} position={[-1.45, 0.05, -0.65]} rotation={[0, -0.6, 0]}>
        <Character3D
          appearance={{
            skinColor: '#5c331c',
            outfitColor: '#f59e0b',
            accentColor: '#0f172a',
            pantsColor: '#1e293b',
            hairColor: '#171717',
            headgear: 'cap'
          }}
          isMoving={!resolved}
          showLabel={false}
        />
      </group>

      {/* Fever / Chills Heat Waves while active */}
      {!resolved && (
        <group position={[-0.1, 0.25, 0.75]}>
          <RisingParticles color="#fb7185" speed={1.5} spread={0.45} />
        </group>
      )}

      {showLabel && (
        <>
          <SpeechBubble
            position={[-0.68, 1.85, 0.55]}
            text={
              outcomeState === 'active'
                ? 'UCH Doctor: Quick malaria test!'
                : outcomeState === 'safe_resolved'
                  ? 'Treated! You are strong again!'
                  : 'Oh no! Fever getting worse!'
            }
            tone={
              outcomeState === 'safe_resolved'
                ? 'emerald'
                : outcomeState === 'risky_resolved'
                  ? 'rose'
                  : 'sky'
            }
          />
          {outcomeState === 'active' && (
            <SpeechBubble
              position={[-1.45, 1.75, -0.65]}
              text="Guy, ignore am go hustle!"
              tone="amber"
            />
          )}
        </>
      )}
    </group>
  );
}

/** 3. VIBRATING SMOKING GENERATOR + CHOKING NEIGHBOR */
function SmokingGeneratorScene({
  outcomeState,
  showLabel
}: {
  outcomeState: ScenarioOutcomeState;
  showLabel: boolean;
}) {
  const genRef = useRef<Group>(null);
  const resolved = outcomeState !== 'active';

  useFrame(({ clock }) => {
    if (genRef.current && !resolved) {
      const t = clock.getElapsedTime();
      genRef.current.position.x = Math.sin(t * 45) * 0.035;
      genRef.current.position.z = Math.cos(t * 38) * 0.025;
    }
  });

  return (
    <group>
      <group ref={genRef}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.92, 0.62, 0.58]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.74, 0.14, 0.48]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Exhaust Pipe */}
        <mesh position={[0.48, 0.44, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.24, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
      {outcomeState !== 'safe_resolved' && (
        <group position={[0.55, 0.45, 0]}>
          <RisingParticles color="#94a3b8" speed={1.35} spread={0.25} count={6} />
        </group>
      )}
      <group position={[-1.05, 0.05, 0.35]} rotation={[0, 1.15, 0]}>
        <Character3D
          appearance={{
            skinColor: '#633721',
            outfitColor: '#e11d48',
            accentColor: '#ffffff',
            pantsColor: '#0f172a',
            hairColor: '#171717',
            headgear: 'gele'
          }}
          isMoving={!resolved}
          showLabel={false}
        />
      </group>
      {showLabel && (
        <SpeechBubble
          position={[-1.05, 1.8, 0.35]}
          text={
            outcomeState === 'active'
              ? 'Cough! Move di gen outside!'
              : outcomeState === 'safe_resolved'
                ? 'Fresh air! Safe home!'
                : 'Smoke choking everybody!'
          }
          tone={
            outcomeState === 'safe_resolved'
              ? 'emerald'
              : outcomeState === 'risky_resolved'
                ? 'rose'
                : 'amber'
          }
        />
      )}
    </group>
  );
}

/** 6. ROADSIDE MEAT VENDOR WITH ORBITING BUZZING FLIES */
function RoadsideVendorScene({
  outcomeState,
  showLabel
}: {
  outcomeState: ScenarioOutcomeState;
  showLabel: boolean;
}) {
  const fliesRef = useRef<Group>(null);
  const resolved = outcomeState !== 'active';

  useFrame(({ clock }) => {
    if (!fliesRef.current) return;
    const t = clock.getElapsedTime();
    fliesRef.current.children.forEach((fly, i) => {
      const a = t * (4 + i) + i * 1.4;
      fly.position.set(
        Math.cos(a) * (0.35 + (i % 2) * 0.18),
        1.15 + Math.sin(t * 7 + i) * 0.14,
        Math.sin(a) * 0.24
      );
    });
  });

  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.45, 0.75, 0.75]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[1.15, 0.14, 0.5]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      {!resolved && (
        <>
          <group position={[0, 0.9, 0]}>
            <RisingParticles color="#cbd5e1" speed={1.0} />
          </group>
          {/* Orbiting Buzzing Flies */}
          <group ref={fliesRef}>
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh key={i}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
            ))}
          </group>
        </>
      )}
      <group position={[0, 0.05, -0.78]} rotation={[0, 0, 0]}>
        <Character3D
          appearance={{
            skinColor: '#6f4026',
            outfitColor: '#f97316',
            accentColor: '#fde047',
            pantsColor: '#1e293b',
            hairColor: '#171717',
            headgear: 'cap'
          }}
          isMoving={!resolved}
          showLabel={false}
        />
      </group>
      {showLabel && (
        <SpeechBubble
          position={[0, 1.85, -0.78]}
          text={
            outcomeState === 'active'
              ? 'Hot suya ₦500! Come chop!'
              : outcomeState === 'safe_resolved'
                ? 'Good choice — clean buka safer!'
                : 'Omo! Running stomach alert!'
          }
          tone={
            outcomeState === 'safe_resolved'
              ? 'emerald'
              : outcomeState === 'risky_resolved'
                ? 'rose'
                : 'amber'
          }
        />
      )}
    </group>
  );
}

/**
 * Renders EVERY Real-Life Ibadan Scenario as an interactive, animated 3D street scene
 * with acting NPCs, live comic speech bubbles, vehicles/props, and real-time 3D outcome reactions!
 */
export function LiveScenario3D({
  scenario,
  lang,
  showLabel,
  resolved,
  outcomeState = resolved ? 'safe_resolved' : 'active',
  onSelect
}: LiveScenario3DProps) {
  const ringRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 4.5) * 0.08;
    ringRef.current.scale.set(s, 1, s);
  });

  const ringColor =
    outcomeState === 'safe_resolved'
      ? '#10b981'
      : outcomeState === 'risky_resolved'
        ? '#f97316'
        : '#f43f5e';

  return (
    <group
      position={scenario.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Pulsing ground event ring */}
      <group ref={ringRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
          <ringGeometry args={[1.4, 1.68, 28]} />
          <meshBasicMaterial color={ringColor} transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Real-Time 3D Outcome Celebration / Warning Burst */}
      <OutcomeBurst3D outcomeState={outcomeState} />

      {/* 1. MOVING MICRA RUSH AT IWO ROAD */}
      {scenario.id === 'scn_iwo_micra' && (
        <RollingMicraScene outcomeState={outcomeState} showLabel={showLabel} />
      )}

      {/* 2. BROKEN STREET BOREHOLE (Water Tank + Leaking Pipe + 3 Yellow Jerrycans + Neighbor) */}
      {scenario.id === 'scn_community_borehole' && (
        <group>
          {[-0.45, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.9, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          ))}
          <mesh position={[0, 2.05, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 1.1, 14]} />
            <meshStandardMaterial color="#15803d" roughness={0.6} />
          </mesh>
          <mesh position={[0.6, 0.35, 0.3]} rotation={[0, 0, Math.PI / 3]}>
            <cylinderGeometry args={[0.06, 0.06, 0.7, 8]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          {/* Yellow 25L Ibadan Jerrycans waiting for water */}
          {[-0.45, -0.1, 0.25].map((jx, i) => (
            <mesh key={i} position={[jx, 0.26, 0.95]} castShadow>
              <boxGeometry args={[0.24, 0.42, 0.18]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.7, 0.1, 0.45]}>
            <circleGeometry args={[0.95, 16]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.74} />
          </mesh>
          <group position={[0.65, 0.3, 0.35]}>
            <RisingParticles
              color={outcomeState === 'safe_resolved' ? '#38bdf8' : '#7dd3fc'}
              speed={outcomeState === 'safe_resolved' ? 1.1 : 2.1}
            />
          </group>
          <group position={[-1.1, 0.05, 0.6]} rotation={[0, 0.8, 0]}>
            <Character3D
              appearance={{
                skinColor: '#7c4a2d',
                outfitColor: '#0284c7',
                accentColor: '#fef08a',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'cap'
              }}
              isMoving={outcomeState === 'active'}
              showLabel={false}
            />
          </group>
          {showLabel && (
            <SpeechBubble
              position={[-1.1, 1.85, 0.6]}
              text={
                outcomeState === 'active'
                  ? 'Help write open receipt for plumber!'
                  : outcomeState === 'safe_resolved'
                    ? 'Pump fixed! Clean water flowing!'
                    : 'No water for compound today!'
              }
              tone={
                outcomeState === 'safe_resolved'
                  ? 'emerald'
                  : outcomeState === 'risky_resolved'
                    ? 'rose'
                    : 'sky'
              }
            />
          )}
        </group>
      )}

      {/* 3. SMOKING GENERATOR */}
      {scenario.id === 'scn_gen_fumes' && (
        <SmokingGeneratorScene outcomeState={outcomeState} showLabel={showLabel} />
      )}

      {/* 4. OKE-ADO FLASH FLOOD */}
      {scenario.id === 'scn_flood' && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            <circleGeometry args={[2.05, 24]} />
            <meshStandardMaterial color="#0284c7" transparent opacity={0.82} roughness={0.2} />
          </mesh>
          {[-1.2, 1.2].map((cx) => (
            <mesh key={cx} position={[cx, 0.32, 0.85]} castShadow>
              <coneGeometry args={[0.2, 0.55, 8]} />
              <meshStandardMaterial color="#f97316" />
            </mesh>
          ))}
          <group position={[-1.4, 0.05, -0.5]} rotation={[0, 0.9, 0]}>
            <Character3D
              appearance={{
                skinColor: '#8d5534',
                outfitColor: '#10b981',
                accentColor: '#fde047',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'hijab'
              }}
              isMoving={outcomeState === 'active'}
              showLabel={false}
            />
          </group>
          {showLabel && (
            <SpeechBubble
              position={[-1.4, 1.85, -0.5]}
              text={
                outcomeState === 'active'
                  ? 'Flood deep o! No enter water!'
                  : outcomeState === 'safe_resolved'
                    ? 'Safe dry detour!'
                    : 'Ah! Flood sweep shoes away!'
              }
              tone={
                outcomeState === 'safe_resolved'
                  ? 'emerald'
                  : outcomeState === 'risky_resolved'
                    ? 'rose'
                    : 'sky'
              }
            />
          )}
        </group>
      )}

      {/* 5. DUGBE "DOUBLE YOUR MONEY" SCAMMER + 2 UI STUDENTS */}
      {scenario.id === 'scn_dugbe_scam' && (
        <group>
          <group position={[0, 0.05, 0]} rotation={[0, 0, 0]}>
            <Character3D
              appearance={{
                skinColor: '#633721',
                outfitColor: '#9333ea',
                accentColor: '#fde047',
                pantsColor: '#0f172a',
                hairColor: '#171717',
                headgear: 'fade'
              }}
              isMoving={outcomeState === 'active'}
              showLabel={false}
            />
            {/* Flashy Fake Phone/Cash Box in Scammer's Hand */}
            <mesh position={[0.32, 0.72, 0.16]}>
              <boxGeometry args={[0.2, 0.12, 0.14]} />
              <meshStandardMaterial
                color={outcomeState === 'risky_resolved' ? '#64748b' : '#facc15'}
                emissive={outcomeState === 'active' ? '#f59e0b' : '#000000'}
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
          <group position={[-1.0, 0.05, 0.9]} rotation={[0, 2.4, 0]}>
            <Character3D
              appearance={{
                skinColor: '#7c4a2d',
                outfitColor: '#10b981',
                accentColor: '#ffffff',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'afro'
              }}
              showLabel={false}
            />
          </group>
          <group position={[1.0, 0.05, 0.9]} rotation={[0, -2.4, 0]}>
            <Character3D
              appearance={{
                skinColor: '#5c331c',
                outfitColor: '#0ea5e9',
                accentColor: '#f59e0b',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'cap'
              }}
              showLabel={false}
            />
          </group>
          {showLabel && (
            <SpeechBubble
              position={[0, 1.9, 0]}
              text={
                outcomeState === 'active'
                  ? 'Bring ₦10k collect ₦50k sharp!'
                  : outcomeState === 'safe_resolved'
                    ? 'Students warned! Scam busted!'
                    : 'Chai! Na soap inside box!'
              }
              tone={
                outcomeState === 'safe_resolved'
                  ? 'emerald'
                  : outcomeState === 'risky_resolved'
                    ? 'rose'
                    : 'amber'
              }
            />
          )}
        </group>
      )}

      {/* 6. ROADSIDE MEAT VENDOR */}
      {scenario.id === 'scn_spoilt_food' && (
        <RoadsideVendorScene outcomeState={outcomeState} showLabel={showLabel} />
      )}

      {/* 7. MALARIA FEVER ALERT */}
      {scenario.id === 'scn_malaria' && (
        <MalariaAmbulanceScene outcomeState={outcomeState} showLabel={showLabel} />
      )}

      {/* 8. DARK 10:30 PM SHORTCUT */}
      {scenario.id === 'scn_night_shortcut' && (
        <group>
          <mesh position={[-1.2, 0.65, -0.4]} castShadow>
            <dodecahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#14532d" />
          </mesh>
          <group position={[-0.6, 0.05, 0.2]} rotation={[0, 0.6, 0]}>
            <Character3D
              appearance={{
                skinColor: '#5c331c',
                outfitColor: '#1e293b',
                accentColor: '#ef4444',
                pantsColor: '#020617',
                hairColor: '#171717',
                headgear: 'fade'
              }}
              isMoving={outcomeState === 'active'}
              showLabel={false}
            />
          </group>
          <group position={[1.35, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}>
            <IbadanMicraModel isNight scale={0.95} />
          </group>
          {showLabel && (
            <SpeechBubble
              position={[1.35, 1.75, 0.2]}
              text={
                outcomeState === 'active'
                  ? 'Safe lit Micra here! Enter!'
                  : outcomeState === 'safe_resolved'
                    ? 'Arrived home safe & sound!'
                    : 'Omo! Phone & cash gone!'
              }
              tone={
                outcomeState === 'safe_resolved'
                  ? 'emerald'
                  : outcomeState === 'risky_resolved'
                    ? 'rose'
                    : 'amber'
              }
            />
          )}
        </group>
      )}

      {showLabel && (
        <Html position={[0, 2.75, 0]} center distanceFactor={14} zIndexRange={[1, 10]}>
          <button
            type="button"
            onClick={onSelect}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-extrabold shadow-xl transition ${
              outcomeState === 'safe_resolved'
                ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                : outcomeState === 'risky_resolved'
                  ? 'border-amber-300 bg-amber-500 text-slate-950'
                  : 'border-rose-300 bg-rose-600 text-white animate-bounce'
            }`}
          >
            {outcomeState === 'safe_resolved'
              ? '✓ Smart Outcome!'
              : outcomeState === 'risky_resolved'
                ? '⚠️ Tough Lesson!'
                : `🎬 LIVE: ${scenario.translations[lang].title}`}
          </button>
        </Html>
      )}
    </group>
  );
}
