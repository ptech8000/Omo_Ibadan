import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { Lock } from 'lucide-react';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';

interface TownCanvas3DProps {
  lang: LanguageCode;
  selectedId: string | null;
  onSelectBuilding: (building: TownBuilding) => void;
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

function FlagPole() {
  return (
    <group position={[0, 0, 0]}>
      {/* Central plaza pedestal */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[1.3, 1.5, 0.24, 12]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 3.0, 8]} />
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>
      {/* Stylized green-white-green civic banner */}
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
  const scale = isSelected ? 1.08 : hovered ? 1.04 : 1;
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
      {/* Base pad */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.1, 0.16, 1.9]} />
        <meshLambertMaterial color={isSelected ? '#34d399' : '#334155'} />
      </mesh>

      {/* Main low-poly structure */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[1.65, 1.25, 1.45]} />
        <meshLambertMaterial color={building.unlocked ? building.color : '#475569'} />
      </mesh>

      {/* Pitched low-poly roof */}
      <mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.38, 0.72, 4]} />
        <meshLambertMaterial color={building.unlocked ? building.roofColor : '#334155'} />
      </mesh>

      {/* Doorway accent */}
      <mesh position={[0, 0.45, 0.74]}>
        <boxGeometry args={[0.42, 0.62, 0.05]} />
        <meshLambertMaterial color="#0f172a" />
      </mesh>

      {/* Floating interactive label */}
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

export function TownCanvas3D({ lang, selectedId, onSelectBuilding }: TownCanvas3DProps) {
  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-sky-950 via-slate-900 to-emerald-950 sm:h-[430px]">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.2, 9.6], fov: 44 }}
        gl={{ antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#bae6fd', '#064e3b', 0.6]} />
        <directionalLight position={[6, 10, 6]} intensity={0.95} />

        {/* Town ground plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[9.5, 24]} />
          <meshLambertMaterial color="#14532d" />
        </mesh>

        {/* Cross roads */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[1.4, 12]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[12, 1.4]} />
          <meshLambertMaterial color="#334155" />
        </mesh>

        <FlagPole />

        {TOWN_BUILDINGS.map((bldg) => (
          <BuildingMesh
            key={bldg.id}
            building={bldg}
            lang={lang}
            isSelected={selectedId === bldg.id}
            onSelect={() => onSelectBuilding(bldg)}
          />
        ))}

        {/* Decorative low-poly trees */}
        <StylizedTree position={[-5.6, 0, -4.2]} />
        <StylizedTree position={[5.6, 0, -4.0]} />
        <StylizedTree position={[-5.8, 0, 0.4]} />
        <StylizedTree position={[5.8, 0, 0.5]} />
        <StylizedTree position={[0, 0, 4.8]} />

        <OrbitControls
          enablePan={false}
          minDistance={6.5}
          maxDistance={14}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
        {lang === 'en'
          ? 'Drag to orbit • Tap any building to inspect'
          : 'Drag to turn camera • Tap any building to open'}
      </div>
    </div>
  );
}
