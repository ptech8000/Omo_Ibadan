import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { RealLifeScenario } from '../../data/ibadanScenarios';

interface LiveScenario3DProps {
  scenario: RealLifeScenario;
  lang: LanguageCode;
  showLabel: boolean;
  resolved: boolean;
  onSelect: () => void;
}

/** Animated rising smoke or water spray particles for live 3D street events */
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

/**
 * Renders the active Real-Life Ibadan Scenario directly inside the 3D city
 * with real 3D props (broken leaking borehole tank, smoking generator,
 * flooded street + cones, roadside grill, or street character)!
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
    const s = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.1;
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
      {/* Pulsing in-world event ground beacon */}
      <group ref={ringRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
          <ringGeometry args={[1.15, 1.45, 24]} />
          <meshBasicMaterial
            color={resolved ? '#10b981' : '#f43f5e'}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* 1. BROKEN STREET BOREHOLE (Water Tank + Leaking Pipe Spray) */}
      {scenario.id === 'scn_community_borehole' && (
        <group>
          {/* Metal tank stand */}
          {[-0.45, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.9, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          ))}
          {/* Green GeePee Water Tank */}
          <mesh position={[0, 2.05, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 1.1, 14]} />
            <meshStandardMaterial color="#15803d" roughness={0.6} />
          </mesh>
          {/* Broken Pipe & Water Puddle */}
          <mesh position={[0.6, 0.35, 0.3]} rotation={[0, 0, Math.PI / 3]}>
            <cylinderGeometry args={[0.06, 0.06, 0.7, 8]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.7, 0.1, 0.45]}>
            <circleGeometry args={[0.95, 16]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.7} />
          </mesh>
          {!resolved && (
            <group position={[0.65, 0.3, 0.35]}>
              <RisingParticles color="#7dd3fc" speed={1.9} />
            </group>
          )}
        </group>
      )}

      {/* 2. SMOKING GENERATOR (I-better-pass-my-neighbor) */}
      {scenario.id === 'scn_gen_fumes' && (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.85, 0.6, 0.55]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <boxGeometry args={[0.7, 0.14, 0.45]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          {!resolved && (
            <group position={[0.35, 0.5, 0]}>
              <RisingParticles color="#94a3b8" speed={1.1} />
            </group>
          )}
        </group>
      )}

      {/* 3. OKE-ADO FLASH FLOOD & CAUTION CONES */}
      {scenario.id === 'scn_flood' && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            <circleGeometry args={[1.95, 22]} />
            <meshStandardMaterial color="#0284c7" transparent opacity={0.78} roughness={0.2} />
          </mesh>
          {[-1.2, 1.2].map((cx) => (
            <mesh key={cx} position={[cx, 0.32, 0.8]} castShadow>
              <coneGeometry args={[0.2, 0.55, 8]} />
              <meshStandardMaterial color="#f97316" />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. ROADSIDE MEAT VENDOR TABLE */}
      {scenario.id === 'scn_spoilt_food' && (
        <group>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.4, 0.75, 0.75]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[1.1, 0.14, 0.5]} />
            <meshStandardMaterial color="#991b1b" />
          </mesh>
          {!resolved && (
            <group position={[0, 0.9, 0]}>
              <RisingParticles color="#cbd5e1" speed={0.9} />
            </group>
          )}
        </group>
      )}

      {/* 5. OTHER STREET ENCOUNTERS (Micra Rush / Dugbe Scam / Malaria / Night Shortcut) */}
      {!['scn_community_borehole', 'scn_gen_fumes', 'scn_flood', 'scn_spoilt_food'].includes(
        scenario.id
      ) && (
        <group>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.35, 1.5, 10]} />
            <meshStandardMaterial color={resolved ? '#10b981' : '#f43f5e'} />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {showLabel && (
        <Html position={[0, 2.85, 0]} center distanceFactor={14} zIndexRange={[1, 10]}>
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
