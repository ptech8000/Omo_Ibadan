import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { RealLifeScenario } from '../../data/ibadanScenarios';
import { IbadanMicraModel } from './IbadanMicraModel';
import { Character3D } from './Character3D';

interface LiveScenario3DProps {
  scenario: RealLifeScenario;
  lang: LanguageCode;
  showLabel: boolean;
  resolved: boolean;
  onSelect: () => void;
}

/** Animated rising smoke, water spray, or flies particles */
function RisingParticles({ color, speed = 1.4 }: { color: string; speed?: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((c, i) => {
      const cycle = (t * speed + i * 0.28) % 1;
      c.position.y = 0.25 + cycle * 1.4;
      c.scale.setScalar(0.5 + cycle * 0.8);
    });
  });

  return (
    <group ref={ref}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[((i % 2) - 0.5) * 0.25, 0.3, (i - 1.5) * 0.12]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/** Live rolling Micra taxi that actively inches forward along Iwo Road while the conductor waves! */
function RollingMicraScene({ resolved }: { resolved: boolean }) {
  const micraRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!micraRef.current) return;
    const t = clock.getElapsedTime();
    if (!resolved) {
      // Continuously rolls slowly forward & resets so you literally see a moving Micra rush!
      micraRef.current.position.x = -1.6 + ((t * 1.4) % 3.2);
    } else {
      micraRef.current.position.x = 0;
    }
  });

  return (
    <group>
      <group ref={micraRef} rotation={[0, Math.PI / 2, 0]}>
        <IbadanMicraModel scale={1.12} />
      </group>
      {/* Waving Bus Conductor NPC beside the Micra */}
      <group position={[0.4, 0.05, 1.15]} rotation={[0, -0.4, 0]}>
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
    </group>
  );
}

/**
 * Renders EVERY Real-Life Ibadan Scenario as an actual animated 3D street scene
 * with real characters, moving Micra taxis, leaking borehole, smoking generator,
 * floodwater, Dugbe scammer + students, and roadside vendor!
 */
export function LiveScenario3D({
  scenario,
  lang,
  showLabel,
  resolved,
  onSelect
}: LiveScenario3DProps) {
  const ringRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.08;
    ringRef.current.scale.set(s, 1, s);
  });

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
          <ringGeometry args={[1.35, 1.62, 26]} />
          <meshBasicMaterial
            color={resolved ? '#10b981' : '#f43f5e'}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* 1. MOVING MICRA RUSH AT IWO ROAD (Actual Rolling Micra + Waving Conductor!) */}
      {scenario.id === 'scn_iwo_micra' && <RollingMicraScene resolved={resolved} />}

      {/* 2. BROKEN STREET BOREHOLE (Water Tank + Leaking Pipe + Concerned Neighbor NPC) */}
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
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.7, 0.1, 0.45]}>
            <circleGeometry args={[0.95, 16]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.72} />
          </mesh>
          {!resolved && (
            <group position={[0.65, 0.3, 0.35]}>
              <RisingParticles color="#7dd3fc" speed={1.9} />
            </group>
          )}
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
              showLabel={false}
            />
          </group>
        </group>
      )}

      {/* 3. SMOKING GENERATOR (Yellow Gen + Thick Smoke + Neighbor NPC) */}
      {scenario.id === 'scn_gen_fumes' && (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.9, 0.62, 0.58]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.74, 0.14, 0.48]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          {!resolved && (
            <group position={[0.35, 0.5, 0]}>
              <RisingParticles color="#94a3b8" speed={1.2} />
            </group>
          )}
          <group position={[-1.0, 0.05, 0.3]} rotation={[0, 1.2, 0]}>
            <Character3D
              appearance={{
                skinColor: '#633721',
                outfitColor: '#e11d48',
                accentColor: '#ffffff',
                pantsColor: '#0f172a',
                hairColor: '#171717',
                headgear: 'gele'
              }}
              showLabel={false}
            />
          </group>
        </group>
      )}

      {/* 4. OKE-ADO FLASH FLOOD (Floodwater + Caution Cones + Stranded Pedestrian) */}
      {scenario.id === 'scn_flood' && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            <circleGeometry args={[2.0, 22]} />
            <meshStandardMaterial color="#0284c7" transparent opacity={0.8} roughness={0.2} />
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
              showLabel={false}
            />
          </group>
        </group>
      )}

      {/* 5. DUGBE "DOUBLE YOUR MONEY" SCAMMER + 2 UI STUDENTS */}
      {scenario.id === 'scn_dugbe_scam' && (
        <group>
          {/* Slick Scammer NPC */}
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
              isMoving={!resolved}
              showLabel={false}
            />
          </group>
          {/* Two UI Students listening */}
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
        </group>
      )}

      {/* 6. ROADSIDE MEAT VENDOR TABLE + VENDOR NPC */}
      {scenario.id === 'scn_spoilt_food' && (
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
            <group position={[0, 0.9, 0]}>
              <RisingParticles color="#cbd5e1" speed={1.0} />
            </group>
          )}
          <group position={[0, 0.05, -0.75]} rotation={[0, 0, 0]}>
            <Character3D
              appearance={{
                skinColor: '#6f4026',
                outfitColor: '#f97316',
                accentColor: '#fde047',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'cap'
              }}
              showLabel={false}
            />
          </group>
        </group>
      )}

      {/* 7. MALARIA FEVER ALERT (UCH Clinic Ambulance / Medical Kit + Herbal Seller) */}
      {scenario.id === 'scn_malaria' && (
        <group>
          {/* UCH White Clinic Van */}
          <mesh position={[0.7, 0.55, 0]} castShadow>
            <boxGeometry args={[1.2, 0.9, 1.9]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.7, 1.05, 0.4]}>
            <boxGeometry args={[0.5, 0.14, 0.2]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.4} />
          </mesh>
          {/* Doctor NPC */}
          <group position={[-0.75, 0.05, 0.4]} rotation={[0, 0.5, 0]}>
            <Character3D
              appearance={{
                skinColor: '#7c4a2d',
                outfitColor: '#ffffff',
                accentColor: '#ef4444',
                pantsColor: '#1e293b',
                hairColor: '#171717',
                headgear: 'afro'
              }}
              showLabel={false}
            />
          </group>
        </group>
      )}

      {/* 8. DARK 10:30 PM SHORTCUT (Shadowy Bushes + Lurking Mugger vs Safe Micra) */}
      {scenario.id === 'scn_night_shortcut' && (
        <group>
          {/* Dark Shortcut Bushes & Lurking Figure */}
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
              showLabel={false}
            />
          </group>
          {/* Safe Lit Micra waiting on the main road */}
          <group position={[1.35, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}>
            <IbadanMicraModel isNight scale={0.95} />
          </group>
        </group>
      )}

      {showLabel && (
        <Html position={[0, 2.75, 0]} center distanceFactor={14} zIndexRange={[1, 10]}>
          <button
            type="button"
            onClick={onSelect}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-extrabold shadow-xl transition ${
              resolved
                ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                : 'border-rose-300 bg-rose-600 text-white animate-bounce'
            }`}
          >
            {resolved ? '✓ Scene Resolved' : `⚡ ${scenario.translations[lang].title}`}
          </button>
        </Html>
      )}
    </group>
  );
}
