import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Lock } from 'lucide-react';
import type { Group } from 'three';
import type { LanguageCode } from '../../types/domain';
import type { TownBuilding } from './townBuildings';
import type { LiveVehicleCollider } from './collision';
import { CustomGlbOrFallback } from './CustomGlbModel';
import { IbadanMicraModel } from './IbadanMicraModel';
import { getIbadanTextures } from './proceduralTextures';

export function IbadanLandmarkMesh({
  building,
  lang,
  isSelected,
  isNight = false,
  showLabel = true,
  playerHomeId = 'home_mokola_rent',
  onSelect
}: {
  building: TownBuilding;
  lang: LanguageCode;
  isSelected: boolean;
  isNight?: boolean;
  showLabel?: boolean;
  playerHomeId?: string;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const scale = isSelected ? 1.04 : hovered ? 1.015 : 1;
  const label = building.translations[lang];
  const windowColor = isNight ? '#fde047' : '#38bdf8';
  const windowEmissive = isNight ? '#facc15' : '#000000';
  const windowEmissiveIntensity = isNight ? 0.85 : 0;

  const labelHeight =
    building.landmarkType === 'cocoa_house'
      ? 6.9
      : building.landmarkType === 'bowers_tower'
        ? 5.7
        : building.landmarkType === 'mapo_hall'
          ? 4.2
          : 3.3;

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
      {/* Clean concrete plaza base + subtle selection glow ring */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 4.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
          <ringGeometry args={[2.45, 2.7, 28]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.9} />
        </mesh>
      )}

      <CustomGlbOrFallback
        landmarkType={building.landmarkType}
        targetHeight={Math.max(2.6, labelHeight - 0.6)}
        fallback={
          <>
            {/* 1. COCOA HOUSE (Dugbe) — Real-Life Inspired 26-Story Skyscraper with Concrete Fins */}
            {building.landmarkType === 'cocoa_house' && (
              <group>
                {/* Dugbe podium base */}
              <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[3.2, 1.0, 2.5]} />
                <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
              </mesh>
              {/* Main slender high-rise shaft */}
              <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.25, 5.9, 1.65]} />
                <meshStandardMaterial color="#f5f5f4" roughness={0.7} />
              </mesh>
              {/* Glowing office window bands */}
              {[1.5, 2.2, 2.9, 3.6, 4.3, 5.0, 5.7].map((y) => (
                <group key={y}>
                  <mesh position={[0, y, 0]}>
                    <boxGeometry args={[2.3, 0.32, 1.7]} />
                    <meshStandardMaterial
                      color={windowColor}
                      emissive={windowEmissive}
                      emissiveIntensity={windowEmissiveIntensity}
                    />
                  </mesh>
                  <mesh position={[0, y - 0.24, 0]}>
                    <boxGeometry args={[2.42, 0.12, 1.82]} />
                    <meshStandardMaterial color="#92400e" />
                  </mesh>
                </group>
              ))}
              {/* Vertical modernist concrete fins */}
              {[-0.85, 0, 0.85].map((x) => (
                <mesh key={x} position={[x, 3.6, 0.86]} castShadow>
                  <boxGeometry args={[0.14, 5.6, 0.12]} />
                  <meshStandardMaterial color="#e7e5e4" />
                </mesh>
              ))}
              {/* Rooftop penthouse & mast */}
              <mesh position={[0, 6.75, 0]} castShadow>
                <boxGeometry args={[1.35, 0.45, 1.05]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              <mesh position={[0, 7.35, 0]}>
                <cylinderGeometry args={[0.04, 0.06, 0.9, 6]} />
                <meshStandardMaterial color="#f59e0b" />
              </mesh>
            </group>
      )}

      {/* 2. MAPO HALL (Oja Oba Hill) — Hilltop Colonial Hall with White Pillars */}
      {building.landmarkType === 'mapo_hall' && (
        <group>
          {/* Oja Oba hill mound */}
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[2.8, 3.5, 0.7, 16]} />
            <meshLambertMaterial color="#78350f" />
          </mesh>
          {/* Grand steps */}
          <mesh position={[0, 0.85, 1.35]}>
            <boxGeometry args={[2.6, 0.3, 0.8]} />
            <meshLambertMaterial color="#cbd5e1" />
          </mesh>
          {/* Main neoclassical hall */}
          <mesh position={[0, 1.75, -0.1]}>
            <boxGeometry args={[3.4, 1.6, 2.2]} />
            <meshLambertMaterial color="#f8fafc" />
          </mesh>
          {/* Iconic front pillars */}
          {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
            <mesh key={x} position={[x, 1.75, 1.1]}>
              <cylinderGeometry args={[0.11, 0.13, 1.6, 8]} />
              <meshLambertMaterial color="#e2e8f0" />
            </mesh>
          ))}
          {/* Rust-brown Ibadan roof */}
          <mesh position={[0, 2.9, 0.05]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.6, 0.9, 4]} />
            <meshLambertMaterial color="#9a3412" />
          </mesh>
        </group>
      )}

      {/* 3. UNIVERSITY OF IBADAN (UI Gate & Trenchard Hall) */}
      {building.landmarkType === 'ui_gate' && (
        <group>
          {/* Iconic UI Gate Archway in front */}
          <mesh position={[-1.25, 1.1, 1.35]}>
            <boxGeometry args={[0.42, 2.2, 0.42]} />
            <meshLambertMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[1.25, 1.1, 1.35]}>
            <boxGeometry args={[0.42, 2.2, 0.42]} />
            <meshLambertMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[0, 2.15, 1.35]}>
            <boxGeometry args={[3.1, 0.42, 0.5]} />
            <meshLambertMaterial color="#059669" />
          </mesh>
          {/* Trenchard Hall behind gate */}
          <mesh position={[0, 0.95, -0.55]}>
            <boxGeometry args={[2.9, 1.7, 1.8]} />
            <meshLambertMaterial color="#f1f5f9" />
          </mesh>
          <mesh position={[0, 2.1, -0.55]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.1, 0.75, 4]} />
            <meshLambertMaterial color="#7c2d12" />
          </mesh>
        </group>
      )}

      {/* 4. BODIJA MARKET — Bustling Colorful Stalls & Umbrellas */}
      {building.landmarkType === 'bodija_market' && (
        <group>
          {[
            { x: -1.1, z: -0.7, color: '#ef4444' },
            { x: 0.9, z: -0.7, color: '#f59e0b' },
            { x: -1.0, z: 0.9, color: '#0ea5e9' },
            { x: 1.0, z: 0.9, color: '#10b981' }
          ].map((stall, i) => (
            <group key={i} position={[stall.x, 0, stall.z]}>
              {/* Stall wooden counter */}
              <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[1.15, 0.65, 0.85]} />
                <meshLambertMaterial color="#92400e" />
              </mesh>
              {/* Pole */}
              <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 1.4, 6]} />
                <meshLambertMaterial color="#d6d3d1" />
              </mesh>
              {/* Bright market umbrella */}
              <mesh position={[0, 1.75, 0]}>
                <coneGeometry args={[0.92, 0.45, 6]} />
                <meshLambertMaterial color={stall.color} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 5. CHALLENGE POLLING UNIT 04 — Civic Canopy, Booth & Ballot Box */}
      {building.landmarkType === 'polling_unit' && (
        <group>
          {/* Canopy poles */}
          {[
            [-1.3, 1.0, -1.0],
            [1.3, 1.0, -1.0],
            [-1.3, 1.0, 1.0],
            [1.3, 1.0, 1.0]
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <cylinderGeometry args={[0.06, 0.06, 2.0, 6]} />
              <meshLambertMaterial color="#e2e8f0" />
            </mesh>
          ))}
          {/* Green & white civic tent roof */}
          <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.25, 0.85, 4]} />
            <meshLambertMaterial color="#059669" />
          </mesh>
          {/* Accreditation desk */}
          <mesh position={[-0.7, 0.45, 0]}>
            <boxGeometry args={[1.0, 0.75, 0.6]} />
            <meshLambertMaterial color="#f59e0b" />
          </mesh>
          {/* Private voting cubicle */}
          <mesh position={[0.75, 0.85, -0.25]}>
            <boxGeometry args={[0.8, 1.5, 0.8]} />
            <meshLambertMaterial color="#f8fafc" />
          </mesh>
          {/* Transparent-style ballot box */}
          <mesh position={[0.25, 0.45, 0.65]}>
            <boxGeometry args={[0.45, 0.65, 0.45]} />
            <meshLambertMaterial color="#38bdf8" />
          </mesh>
        </group>
      )}

      {/* 6. BOWER'S TOWER (Oke Are Hill) — Real-Life Spiral Staircase Tower */}
      {building.landmarkType === 'bowers_tower' && (
        <CustomGlbOrFallback
          landmarkType="bowers_tower"
          fallback={
            <group>
              <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[2.1, 2.9, 0.9, 16]} />
                <meshStandardMaterial color="#365314" roughness={0.9} />
              </mesh>
              <mesh position={[0, 2.7, 0]} castShadow>
                <cylinderGeometry args={[0.72, 0.95, 3.8, 14]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
              </mesh>
              {/* Iconic spiral steps wrapping around Bower's Tower */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => {
                const ang = step * 0.72;
                const y = 1.05 + step * 0.34;
                const r = 0.92;
                return (
                  <mesh
                    key={step}
                    position={[Math.cos(ang) * r, y, Math.sin(ang) * r]}
                    rotation={[0, -ang, 0]}
                    castShadow
                  >
                    <boxGeometry args={[0.38, 0.1, 0.24]} />
                    <meshStandardMaterial color="#94a3b8" />
                  </mesh>
                );
              })}
              {/* Observation balcony */}
              <mesh position={[0, 4.7, 0]} castShadow>
                <cylinderGeometry args={[1.15, 0.92, 0.48, 12]} />
                <meshStandardMaterial color="#9a3412" />
              </mesh>
              <mesh position={[0, 5.18, 0]} castShadow>
                <coneGeometry args={[1.2, 0.55, 12]} />
                <meshStandardMaterial color="#7c2d12" />
              </mesh>
            </group>
          }
        />
      )}

      {/* 7. AGODI GARDENS — Lush Park, Pond & Palm Trees */}
      {building.landmarkType === 'agodi_gardens' && (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[2.4, 2.5, 0.14, 18]} />
            <meshLambertMaterial color="#16a34a" />
          </mesh>
          {/* Blue pond */}
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[1.15, 1.15, 0.06, 16]} />
            <meshLambertMaterial color="#38bdf8" />
          </mesh>
          {/* Fountain centerpiece */}
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.22, 0.34, 0.75, 8]} />
            <meshLambertMaterial color="#e2e8f0" />
          </mesh>
          {/* Park benches & palm trees */}
          {[-1.55, 1.55].map((x) => (
            <group key={x} position={[x, 0.2, -0.6]}>
              <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.09, 0.13, 1.6, 6]} />
                <meshLambertMaterial color="#78350f" />
              </mesh>
              <mesh position={[0, 1.65, 0]}>
                <dodecahedronGeometry args={[0.6, 0]} />
                <meshLambertMaterial color="#22c55e" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 8. ADAMASINGBA STADIUM (Lekan Salami Arena) */}
      {building.landmarkType === 'adamasingba_stadium' && (
        <group>
          {/* Stadium outer bowl */}
          <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.85, 0.58, 10, 20]} />
            <meshLambertMaterial color="#e11d48" />
          </mesh>
          {/* Pitch */}
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[1.45, 1.45, 0.1, 18]} />
            <meshLambertMaterial color="#16a34a" />
          </mesh>
          {/* 4 Floodlight towers */}
          {[
            [-1.7, 1.5, -1.7],
            [1.7, 1.5, -1.7],
            [-1.7, 1.5, 1.7],
            [1.7, 1.5, 1.7]
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <cylinderGeometry args={[0.06, 0.08, 2.8, 6]} />
              <meshLambertMaterial color="#cbd5e1" />
            </mesh>
          ))}
        </group>
      )}

      {/* 9. PLAYER HOME — Visually upgrades as you buy better Ibadan houses! */}
      {building.landmarkType === 'player_home' && (
        <group>
          {/* Perimeter compound fence */}
          <mesh position={[-1.95, 0.35, 0]} castShadow>
            <boxGeometry args={[0.12, 0.7, 3.6]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[1.95, 0.35, 0]} castShadow>
            <boxGeometry args={[0.12, 0.7, 3.6]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[0, 0.35, -1.75]} castShadow>
            <boxGeometry args={[4.0, 0.7, 0.12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>

          {/* Main house body (taller duplex/villa when upgraded) */}
          <mesh
            position={[0, playerHomeId === 'home_mokola_rent' ? 0.85 : 1.35, -0.2]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[
                playerHomeId === 'home_jericho_mansion' ? 3.0 : 2.4,
                playerHomeId === 'home_mokola_rent' ? 1.6 : 2.55,
                2.0
              ]}
            />
            <meshStandardMaterial
              color={
                playerHomeId === 'home_jericho_mansion'
                  ? '#f8fafc'
                  : playerHomeId === 'home_akobo_duplex'
                    ? '#fef9c3'
                    : '#fef3c7'
              }
              roughness={0.75}
            />
          </mesh>

          {/* Pitched Ibadan terracotta/brown roof */}
          <mesh
            position={[0, playerHomeId === 'home_mokola_rent' ? 2.0 : 2.95, -0.2]}
            rotation={[0, Math.PI / 4, 0]}
            castShadow
          >
            <coneGeometry
              args={[playerHomeId === 'home_jericho_mansion' ? 2.45 : 2.0, 0.88, 4]}
            />
            <meshStandardMaterial
              color={playerHomeId === 'home_jericho_mansion' ? '#4c1d95' : '#9a3412'}
              roughness={0.7}
            />
          </mesh>

          {/* Front door */}
          <mesh position={[0, 0.55, 0.82]}>
            <boxGeometry args={[0.52, 0.9, 0.06]} />
            <meshStandardMaterial color="#0f766e" />
          </mesh>

          {/* Glowing night windows */}
          {[-0.72, 0.72].map((wx) => (
            <mesh key={wx} position={[wx, 0.95, 0.82]}>
              <boxGeometry args={[0.45, 0.45, 0.05]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowEmissive}
                emissiveIntensity={windowEmissiveIntensity}
              />
            </mesh>
          ))}
          {playerHomeId !== 'home_mokola_rent' && (
            <mesh position={[0, 1.95, 0.82]}>
              <boxGeometry args={[1.4, 0.48, 0.06]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowEmissive}
                emissiveIntensity={windowEmissiveIntensity}
              />
            </mesh>
          )}

          {/* Porch veranda */}
          <mesh position={[0, 0.14, 1.15]} receiveShadow>
            <boxGeometry args={[1.9, 0.18, 0.7]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      )}

      {/* 10. OLUYOLE WORK HUB (Modern Office Complex) */}
      {building.landmarkType === 'oluyole_work' && (
        <group>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[2.6, 2.9, 1.8]} />
            <meshLambertMaterial color="#1d4ed8" />
          </mesh>
          <mesh position={[0, 1.5, 0.92]}>
            <boxGeometry args={[2.2, 2.2, 0.06]} />
            <meshLambertMaterial color="#93c5fd" />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <boxGeometry args={[1.8, 0.35, 1.4]} />
            <meshLambertMaterial color="#1e3a8a" />
          </mesh>
        </group>
      )}

      {/* 11. IYA BASIRA AMALA BUKA (Warm Food Spot) */}
      {building.landmarkType === 'amala_buka' && (
        <group>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[2.4, 1.35, 1.8]} />
            <meshLambertMaterial color="#fed7aa" />
          </mesh>
          <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.0, 0.7, 4]} />
            <meshLambertMaterial color="#ea580c" />
          </mesh>
          {/* Outdoor eating tables */}
          {[-0.7, 0.7].map((x) => (
            <mesh key={x} position={[x, 0.35, 1.35]}>
              <cylinderGeometry args={[0.35, 0.35, 0.5, 8]} />
              <meshLambertMaterial color="#92400e" />
            </mesh>
          ))}
        </group>
      )}

      {/* 12. RING ROAD AUTO MART (Car Dealership Showroom) */}
      {building.landmarkType === 'auto_mart' && (
        <group>
          <mesh position={[0, 0.95, -0.4]}>
            <boxGeometry args={[2.8, 1.8, 1.4]} />
            <meshLambertMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 1.95, -0.4]}>
            <boxGeometry args={[3.0, 0.25, 1.6]} />
            <meshLambertMaterial color="#eab308" />
          </mesh>
          {/* Display cars outside */}
          <mesh position={[-0.75, 0.35, 1.0]}>
            <boxGeometry args={[0.9, 0.45, 1.3]} />
            <meshLambertMaterial color="#facc15" />
          </mesh>
          <mesh position={[0.75, 0.4, 1.0]}>
            <boxGeometry args={[0.95, 0.55, 1.4]} />
            <meshLambertMaterial color="#a855f7" />
          </mesh>
        </group>
      )}

      {/* 13. IWO ROAD LIVE EVENTS HUB (Interchange & Stage) */}
      {building.landmarkType === 'iwo_road_events' && (
        <group>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[2.1, 2.3, 0.55, 16]} />
            <meshLambertMaterial color="#831843" />
          </mesh>
          <mesh position={[0, 1.5, -0.6]}>
            <boxGeometry args={[2.6, 1.9, 0.35]} />
            <meshLambertMaterial color="#ec4899" />
          </mesh>
          <mesh position={[0, 2.55, -0.6]}>
            <boxGeometry args={[2.8, 0.35, 0.5]} />
            <meshLambertMaterial color="#fde047" />
          </mesh>
        </group>
      )}

      {/* 14. JERICHO GRA & AKOBO LUXURY ESTATE */}
      {building.landmarkType === 'jericho_estate' && (
        <group>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[2.9, 2.2, 2.1]} />
            <meshLambertMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <boxGeometry args={[3.1, 0.28, 2.3]} />
            <meshLambertMaterial color="#6d28d9" />
          </mesh>
          <mesh position={[0, 1.2, 1.08]}>
            <boxGeometry args={[1.6, 0.7, 0.12]} />
            <meshLambertMaterial color="#c4b5fd" />
          </mesh>
        </group>
      )}

      {/* 15. UCH IBADAN HOSPITAL (University College Hospital) */}
      {building.landmarkType === 'uch_hospital' && (
        <group>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[2.8, 2.1, 1.8]} />
            <meshLambertMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 2.28, 0]}>
            <boxGeometry args={[3.0, 0.25, 2.0]} />
            <meshLambertMaterial color="#dc2626" />
          </mesh>
          {/* Red medical cross on front */}
          <mesh position={[0, 1.35, 0.93]}>
            <boxGeometry args={[0.75, 0.22, 0.05]} />
            <meshLambertMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, 1.35, 0.93]}>
            <boxGeometry args={[0.22, 0.75, 0.05]} />
            <meshLambertMaterial color="#dc2626" />
          </mesh>
        </group>
      )}

      {/* 16. ITEM7GO (Vibrant Orange Quick-Service Eatery) */}
      {building.landmarkType === 'item7go' && (
        <group>
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 1.7, 2.0]} />
            <meshStandardMaterial color="#f97316" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.88, 0]} castShadow>
            <boxGeometry args={[3.1, 0.28, 2.2]} />
            <meshStandardMaterial color="#fde047" />
          </mesh>
          {/* Glowing front showcase glass */}
          <mesh position={[0, 0.9, 1.03]}>
            <boxGeometry args={[2.1, 0.95, 0.05]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* 17. OSUNTOKUN AVENUE (Upscale Modern Lounge & Cafe Strip) */}
      {building.landmarkType === 'osuntokun_strip' && (
        <group>
          <mesh position={[-0.75, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 2.2, 1.9]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.95, 0.9, 0.1]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 1.7, 1.7]} />
            <meshStandardMaterial color="#9333ea" />
          </mesh>
          <mesh position={[0, 1.2, 0.98]}>
            <boxGeometry args={[2.5, 0.75, 0.05]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* 18. FOODCO SUPERMARKET (Iconic Red & White Ibadan Grocery) */}
      {building.landmarkType === 'foodco' && (
        <group>
          <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 1.9, 2.2]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 2.05, 0]} castShadow>
            <boxGeometry args={[3.4, 0.35, 2.4]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, 0.85, 1.13]}>
            <boxGeometry args={[2.4, 1.0, 0.05]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* 19. SHOPRITE / PALMS MALL (Grand Ring Road Shopping Complex) */}
      {building.landmarkType === 'shoprite_palms' && (
        <group>
          <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.8, 2.4, 2.6]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          {/* Red Shoprite arch fascia */}
          <mesh position={[0, 2.55, 0.1]} castShadow>
            <boxGeometry args={[4.0, 0.45, 2.8]} />
            <meshStandardMaterial color="#e11d48" />
          </mesh>
          <mesh position={[0, 1.05, 1.33]}>
            <boxGeometry args={[3.0, 1.35, 0.06]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* 20. VENTURA MALL (Samonda Cinema & Entertainment Mall) */}
      {building.landmarkType === 'ventura_mall' && (
        <group>
          <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.3, 2.3, 2.2]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[1.4, 1.6, 0.45, 12]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 1.1, 1.13]}>
            <boxGeometry args={[2.5, 1.1, 0.05]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* 21. FIRST HEALTH DYNAMIC SYNERGY WELLNESS CENTRE */}
      {building.landmarkType === 'first_health' && (
        <group>
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.0, 2.2, 2.0]} />
            <meshStandardMaterial color="#ecfdf5" />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow>
            <boxGeometry args={[3.2, 0.3, 2.2]} />
            <meshStandardMaterial color="#10b981" />
          </mesh>
          {/* Glowing Emerald Wellness Cross */}
          <mesh position={[0, 1.35, 1.03]}>
            <boxGeometry args={[0.85, 0.24, 0.05]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 1.35, 1.03]}>
            <boxGeometry args={[0.24, 0.85, 0.05]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {/* 22. HERITAGE MALL (Dugbe Glass Mall) */}
      {building.landmarkType === 'heritage_mall' && (
        <group>
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 2.5, 2.2]} />
            <meshStandardMaterial color="#4f46e5" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.3, 1.13]}>
            <boxGeometry args={[2.7, 1.8, 0.06]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
          <mesh position={[0, 2.65, 0]} castShadow>
            <boxGeometry args={[3.6, 0.25, 2.4]} />
            <meshStandardMaterial color="#e0e7ff" />
          </mesh>
        </group>
      )}

      {/* 23. OYO STATE SECRETARIAT (Grand Multi-Wing Agodi Civic Complex + Columns + Flags) */}
      {building.landmarkType === 'oyo_secretariat' && (
        <group>
          {/* Elevated Concrete Plinth & Grand Entrance Steps */}
          <mesh position={[0, 0.14, 0.1]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.28, 2.5]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          {/* Central 3-Story Secretariat Block */}
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 2.6, 1.9]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          {/* Left & Right 2-Story Ministry Wings */}
          {[-1.55, 1.55].map((wx, i) => (
            <group key={i} position={[wx, 1.12, 0.05]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.15, 1.72, 1.65]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.94, 0]} castShadow>
                <boxGeometry args={[1.28, 0.22, 1.78]} />
                <meshStandardMaterial color="#059669" roughness={0.5} />
              </mesh>
              {/* Front & Back Ministry Glass Window Bands */}
              {[0.84, -0.84].map((wz, j) => (
                <mesh key={j} position={[0, 0.1, wz]}>
                  <boxGeometry args={[0.82, 0.95, 0.04]} />
                  <meshStandardMaterial
                    color={windowColor}
                    emissive={windowEmissive}
                    emissiveIntensity={windowEmissiveIntensity}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Iconic Emerald-Green & Gold Oyo Secretariat Roof */}
          <mesh position={[0, 2.95, 0]} castShadow>
            <boxGeometry args={[2.35, 0.3, 2.15]} />
            <meshStandardMaterial color="#047857" roughness={0.45} />
          </mesh>
          <mesh position={[0, 3.16, 0]} castShadow>
            <boxGeometry args={[1.5, 0.16, 1.4]} />
            <meshStandardMaterial color="#facc15" metalness={0.4} roughness={0.35} />
          </mesh>
          {/* 4 Classical White Front Columns */}
          {[-0.78, -0.28, 0.28, 0.78].map((cx, i) => (
            <mesh key={i} position={[cx, 1.42, 1.04]} castShadow>
              <cylinderGeometry args={[0.075, 0.085, 2.35, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
          ))}
          {/* Front & Back Central Glass Facades */}
          {[0.96, -0.96].map((fz, i) => (
            <mesh key={i} position={[0, 1.65, fz]}>
              <boxGeometry args={[1.65, 1.6, 0.05]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowEmissive}
                emissiveIntensity={windowEmissiveIntensity}
              />
            </mesh>
          ))}
          {/* Twin Nigerian Flagpoles in Front Courtyard */}
          {[-1.25, 1.25].map((fx, i) => (
            <group key={i} position={[fx, 0, 1.38]}>
              <mesh position={[0, 1.45, 0]}>
                <cylinderGeometry args={[0.03, 0.04, 2.9, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
              </mesh>
              <mesh position={[0.22, 2.65, 0]}>
                <boxGeometry args={[0.42, 0.24, 0.03]} />
                <meshStandardMaterial color="#059669" />
              </mesh>
              <mesh position={[0.22, 2.65, 0.018]}>
                <boxGeometry args={[0.14, 0.24, 0.01]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 24. OYO STATE GOVERNMENT HOUSE (Stately Agodi GRA Governor's Mansion & Gatehouse) */}
      {building.landmarkType === 'government_house' && (
        <group>
          {/* Manicured Courtyard Platform & Red Carpet Steps */}
          <mesh position={[0, 0.14, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.28, 3.0]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.29, 1.15]}>
            <boxGeometry args={[0.95, 0.04, 1.1]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.85} />
          </mesh>
          {/* Main Stately 2-Story White Governor's Mansion */}
          <mesh position={[0, 1.35, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[3.6, 2.2, 2.0]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.5} />
          </mesh>
          {/* Stepped Emerald-Green Royal Hip Roof + Gold Finial */}
          <mesh position={[0, 2.8, -0.15]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.75, 0.95, 4]} />
            <meshStandardMaterial color="#065f46" roughness={0.5} />
          </mesh>
          <mesh position={[0, 3.35, -0.15]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Grand Front Portico & 4 Classical Columns */}
          <mesh position={[0, 2.22, 0.95]} castShadow>
            <boxGeometry args={[1.95, 0.26, 0.65]} />
            <meshStandardMaterial color="#047857" roughness={0.45} />
          </mesh>
          {[-0.75, -0.28, 0.28, 0.75].map((cx, i) => (
            <mesh key={i} position={[cx, 1.2, 1.08]} castShadow>
              <cylinderGeometry args={[0.08, 0.095, 1.95, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
          ))}
          {/* Warm Palace Windows (Front & Back) */}
          {[0.86, -1.16].map((wz, j) => (
            <group key={j} position={[0, 1.35, wz]}>
              {[-1.2, 0, 1.2].map((wx, k) => (
                <mesh key={k} position={[wx, 0.1, 0]}>
                  <boxGeometry args={[0.68, 1.15, 0.05]} />
                  <meshStandardMaterial
                    color={windowColor}
                    emissive={windowEmissive}
                    emissiveIntensity={windowEmissiveIntensity}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Ceremonial Gold-Topped Gate Pillars */}
          {[-1.45, 1.45].map((gx, i) => (
            <group key={i} position={[gx, 0.65, 1.65]}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 1.05, 0.32]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              <mesh position={[0, 0.62, 0]}>
                <sphereGeometry args={[0.14, 8, 8]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.3} />
              </mesh>
            </group>
          ))}
          {/* Tall Nigerian Flagpole */}
          <group position={[0, 0, 1.68]}>
            <mesh position={[0, 1.75, 0]}>
              <cylinderGeometry args={[0.035, 0.045, 3.5, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.65} />
            </mesh>
            <mesh position={[0.28, 3.22, 0]}>
              <boxGeometry args={[0.54, 0.3, 0.03]} />
              <meshStandardMaterial color="#059669" />
            </mesh>
            <mesh position={[0.28, 3.22, 0.018]}>
              <boxGeometry args={[0.18, 0.3, 0.01]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        </group>
      )}

      {/* 25. AKOBO / BASORUN HUB */}
      {building.landmarkType === 'akobo_hub' && (
        <group>
          <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.9, 2.0, 2.0]} />
            <meshStandardMaterial color="#f0fdfa" />
          </mesh>
          <mesh position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.3, 0.85, 4]} />
            <meshStandardMaterial color="#0f766e" />
          </mesh>
          <mesh position={[0, 1.15, 1.03]}>
            <boxGeometry args={[1.9, 0.7, 0.05]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
            />
          </mesh>
        </group>
      )}
          </>
        }
      />

      {/* Floating landmark badge — cleanly layered behind HUD & hidden when modals are open */}
      {showLabel && (
        <Html position={[0, labelHeight, 0]} center distanceFactor={17} zIndexRange={[1, 10]}>
          <button
            type="button"
            onClick={onSelect}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-lg transition ${
              isSelected
                ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                : building.unlocked
                  ? 'border-white/25 bg-slate-950/90 text-white hover:bg-slate-800'
                  : 'border-slate-600 bg-slate-900/85 text-slate-300'
            }`}
          >
            {!building.unlocked && <Lock className="h-3 w-3 text-slate-400" />}
            <span>{label.name}</span>
          </button>
        </Html>
      )}
    </group>
  );
}

/** Signature Ibadan brown-roof neighborhood houses around the city perimeter */
export function IbadanBrownRoofCluster({
  position,
  rotationY = 0,
  isNight = false
}: {
  position: [number, number, number];
  rotationY?: number;
  isNight?: boolean;
}) {
  const textures = useMemo(() => getIbadanTextures(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[
        { x: 0, z: 0, w: 1.5, h: 1.05, d: 1.3, wall: '#e7e5e4', roof: '#9a3412' },
        { x: 1.8, z: 0.4, w: 1.3, h: 0.9, d: 1.2, wall: '#fef3c7', roof: '#7c2d12' },
        { x: -1.6, z: 0.5, w: 1.2, h: 1.0, d: 1.1, wall: '#d6d3d1', roof: '#b45309' }
      ].map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh position={[0, h.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[h.w, h.h, h.d]} />
            <meshStandardMaterial map={textures.stucco} color={h.wall} roughness={0.86} />
          </mesh>
          {/* Glowing house window at night */}
          <mesh position={[0, h.h * 0.52, h.d / 2 + 0.02]}>
            <boxGeometry args={[0.38, 0.3, 0.03]} />
            <meshStandardMaterial
              color={isNight ? '#fde047' : '#38bdf8'}
              emissive={isNight ? '#facc15' : '#000000'}
              emissiveIntensity={isNight ? 0.8 : 0}
            />
          </mesh>
          <mesh position={[0, h.h + 0.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[h.w * 0.82, 0.62, 4]} />
            <meshStandardMaterial
              map={textures.brownRoof}
              bumpMap={textures.brownRoofBump}
              bumpScale={0.06}
              color={h.roof}
              roughness={0.72}
              metalness={0.18}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const ROUNDABOUT_R = 3.12;

/**
 * Computes realistic vehicle position & heading along an Ibadan boulevard,
 * smoothly curving around the central Mokola Roundabout (r = 3.12)
 * so cars NEVER drive through the roundabout monument island.
 */
function sampleBoulevardWithRoundabout(
  s: number,
  axis: 'x' | 'z',
  laneOffset: number,
  speedSign: number
): { x: number; z: number; rotY: number } {
  const entryDist = Math.sqrt(
    Math.max(0.1, ROUNDABOUT_R * ROUNDABOUT_R - laneOffset * laneOffset)
  );
  const side = laneOffset >= 0 ? 1 : -1;

  const evalPos = (u: number): [number, number] => {
    if (Math.abs(u) >= entryDist) {
      return axis === 'x' ? [u, laneOffset] : [laneOffset, u];
    }
    const arcCoord = side * Math.sqrt(Math.max(0, ROUNDABOUT_R * ROUNDABOUT_R - u * u));
    return axis === 'x' ? [u, arcCoord] : [arcCoord, u];
  };

  const [x, z] = evalPos(s);
  const [nx, nz] = evalPos(s + speedSign * 0.15);
  const rotY = Math.atan2(nx - x, nz - z);
  return { x, z, rotY };
}

/** Animated Ibadan Micra Taxi (Yellow & Maroon) curving naturally around the roundabout */
export function IbadanMicraTaxi({
  id,
  axis,
  laneOffset,
  speed = 3.6,
  range = 19,
  vehiclesRef
}: {
  id: string;
  axis: 'x' | 'z';
  laneOffset: number;
  speed?: number;
  range?: number;
  vehiclesRef?: React.RefObject<LiveVehicleCollider[]>;
}) {
  const ref = useRef<Group>(null);
  const posRef = useRef(-range + Math.random() * range * 2);

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    posRef.current += speed * delta;
    if (posRef.current > range) posRef.current = -range;
    if (posRef.current < -range) posRef.current = range;

    const { x: vx, z: vz, rotY } = sampleBoulevardWithRoundabout(
      posRef.current,
      axis,
      laneOffset,
      speed >= 0 ? 1 : -1
    );

    g.position.set(vx, 0.09, vz);
    g.rotation.y = rotY;

    if (vehiclesRef?.current) {
      const halfW = 0.72;
      const halfD = 0.72;
      const existing = vehiclesRef.current.find((v) => v.id === id);
      if (existing) {
        existing.x = vx;
        existing.z = vz;
        existing.halfW = halfW;
        existing.halfD = halfD;
      } else {
        vehiclesRef.current.push({ id, x: vx, z: vz, halfW, halfD });
      }
    }
  });

  return (
    <group ref={ref}>
      <IbadanMicraModel />
    </group>
  );
}

/** Animated Yellow Keke Napep tricycle curving naturally around the roundabout */
export function KekeNapep({
  id,
  axis,
  laneOffset,
  speed = -2.8,
  range = 18,
  vehiclesRef
}: {
  id: string;
  axis: 'x' | 'z';
  laneOffset: number;
  speed?: number;
  range?: number;
  vehiclesRef?: React.RefObject<LiveVehicleCollider[]>;
}) {
  const ref = useRef<Group>(null);
  const posRef = useRef(-range + Math.random() * range * 2);

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    posRef.current += speed * delta;
    if (posRef.current > range) posRef.current = -range;
    if (posRef.current < -range) posRef.current = range;

    const { x: vx, z: vz, rotY } = sampleBoulevardWithRoundabout(
      posRef.current,
      axis,
      laneOffset,
      speed >= 0 ? 1 : -1
    );

    g.position.set(vx, 0.09, vz);
    g.rotation.y = rotY;

    if (vehiclesRef?.current) {
      const halfW = 0.6;
      const halfD = 0.6;
      const existing = vehiclesRef.current.find((v) => v.id === id);
      if (existing) {
        existing.x = vx;
        existing.z = vz;
        existing.halfW = halfW;
        existing.halfD = halfD;
      } else {
        vehiclesRef.current.push({ id, x: vx, z: vz, halfW, halfD });
      }
    }
  });

  return (
    <group ref={ref}>
      {/* Iconic Nigerian Yellow Keke Napep 3-Wheeler */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.78, 0.36, 1.24]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.15} />
      </mesh>
      {/* Rounded front nose */}
      <mesh position={[0, 0.42, 0.62]} castShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.46, 10]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
      {/* Single center headlight */}
      <mesh position={[0, 0.42, 0.99]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 10]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={0.8} />
      </mesh>
      {/* Front windshield */}
      <mesh position={[0, 0.72, 0.56]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.66, 0.34, 0.05]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* Open passenger canopy pillars & black/yellow roof */}
      <mesh position={[0, 0.96, -0.04]} castShadow>
        <boxGeometry args={[0.8, 0.09, 1.15]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {[-0.36, 0.36].map((px, i) => (
        <mesh key={i} position={[px, 0.72, -0.52]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      ))}
      {/* 3 Wheels (1 front, 2 rear) */}
      {[
        [0, 0.14, 0.68],
        [-0.4, 0.14, -0.4],
        [0.4, 0.14, -0.4]
      ].map((w, i) => (
        <mesh key={i} position={w as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
    </group>
  );
}
