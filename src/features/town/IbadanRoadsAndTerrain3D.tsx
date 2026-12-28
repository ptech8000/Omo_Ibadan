import { useMemo } from 'react';
import { getIbadanTextures } from './proceduralTextures';

/**
 * Rich Ibadan city terrain, raised concrete sidewalks, asphalt boulevards,
 * outer Ring Road loop, zebra crosswalks, distant Ibadan 7-Hills horizon,
 * and central landscaped roundabout with procedural PBR textures.
 */
export function IbadanRoadsAndTerrain3D() {
  const textures = useMemo(() => getIbadanTextures(), []);
  const hills = useMemo(
    () => [
      { pos: [-34, 2.6, -24] as [number, number, number], r: 12, h: 6.2 },
      { pos: [-12, 3.1, -36] as [number, number, number], r: 14, h: 7.4 },
      { pos: [18, 2.8, -34] as [number, number, number], r: 13, h: 6.8 },
      { pos: [36, 2.5, -14] as [number, number, number], r: 12, h: 5.8 },
      { pos: [35, 3.0, 18] as [number, number, number], r: 14, h: 7.0 },
      { pos: [10, 2.4, 37] as [number, number, number], r: 13, h: 5.6 },
      { pos: [-24, 2.9, 32] as [number, number, number], r: 14, h: 6.8 },
      { pos: [-37, 2.4, 6] as [number, number, number], r: 12, h: 5.8 }
    ],
    []
  );
  const dashPositions = useMemo(
    () => [-17, -14.5, -12, -9.5, -7, -4.8, 4.8, 7, 9.5, 12, 14.5, 17],
    []
  );

  const ringLoopSides = useMemo(
    () => [
      { pos: [0, 0.025, -10.2] as [number, number, number], size: [22.4, 2.2] as [number, number] },
      { pos: [0, 0.025, 10.2] as [number, number, number], size: [22.4, 2.2] as [number, number] },
      { pos: [-10.2, 0.025, 0] as [number, number, number], size: [2.2, 22.4] as [number, number] },
      { pos: [10.2, 0.025, 0] as [number, number, number], size: [2.2, 22.4] as [number, number] }
    ],
    []
  );

  return (
    <group>
      {/* Warm Nigerian red-laterite outer earth border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[46, 56]} />
        <meshStandardMaterial map={textures.laterite} roughness={0.96} />
      </mesh>

      {/* Distant Rolling Ibadan 7-Hills Horizon (Mapo, Oke-Are, Oke-Ado ridges) */}
      {hills.map((hill, idx) => (
        <mesh key={idx} position={hill.pos} receiveShadow>
          <coneGeometry args={[hill.r, hill.h, 12]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#2b5e38' : '#35663f'}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Lush Ibadan green terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[35.5, 56]} />
        <meshStandardMaterial map={textures.grass} roughness={0.94} />
      </mesh>

      {/* Raised Concrete Sidewalks along the main cross-city boulevards */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.08, 48]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[48, 0.08, 4.8]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>

      {/* Raised Concrete Sidewalks along the Outer Ring Road Loop */}
      <mesh position={[0, 0.035, -10.2]} receiveShadow>
        <boxGeometry args={[23.8, 0.07, 3.2]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.035, 10.2]} receiveShadow>
        <boxGeometry args={[23.8, 0.07, 3.2]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>
      <mesh position={[-10.2, 0.035, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.07, 23.8]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>
      <mesh position={[10.2, 0.035, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.07, 23.8]} />
        <meshStandardMaterial map={textures.sidewalk} roughness={0.86} />
      </mesh>

      {/* Main Asphalt Boulevards (Dugbe-Bodija & Mapo-Agodi) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]} receiveShadow>
        <planeGeometry args={[3.5, 48]} />
        <meshStandardMaterial
          map={textures.asphalt}
          bumpMap={textures.asphaltBump}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]} receiveShadow>
        <planeGeometry args={[48, 3.5]} />
        <meshStandardMaterial
          map={textures.asphalt}
          bumpMap={textures.asphaltBump}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>

      {/* Outer Ring Road Asphalt Loop */}
      {ringLoopSides.map((r, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[r.pos[0], 0.076, r.pos[2]]} receiveShadow>
          <planeGeometry args={r.size} />
          <meshStandardMaterial
            map={textures.asphalt}
            bumpMap={textures.asphaltBump}
            bumpScale={0.04}
            roughness={0.86}
          />
        </mesh>
      ))}

      {/* Central Roundabout Asphalt Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.088, 0]} receiveShadow>
        <ringGeometry args={[2.1, 4.1, 36]} />
        <meshStandardMaterial
          map={textures.asphalt}
          bumpMap={textures.asphaltBump}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      {/* Roundabout white guide ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.092, 0]}>
        <ringGeometry args={[3.05, 3.16, 32]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.7} />
      </mesh>

      {/* Dashed Amber Lane Markings on Main Boulevards */}
      {dashPositions.map((pos) => (
        <group key={pos}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.092, pos]}>
            <planeGeometry args={[0.12, 1.25]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.092, 0]}>
            <planeGeometry args={[1.25, 0.12]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        </group>
      ))}

      {/* White Zebra Crosswalks around Central Roundabout */}
      {[
        { x: 0, z: 4.35, horiz: false },
        { x: 0, z: -4.35, horiz: false },
        { x: 4.35, z: 0, horiz: true },
        { x: -4.35, z: 0, horiz: true }
      ].map((cw, idx) => (
        <group key={idx} position={[cw.x, 0.094, cw.z]}>
          {[-1.1, -0.55, 0, 0.55, 1.1].map((offset) => (
            <mesh
              key={offset}
              rotation={[-Math.PI / 2, 0, 0]}
              position={cw.horiz ? [0, 0, offset] : [offset, 0, 0]}
            >
              <planeGeometry args={cw.horiz ? [0.95, 0.26] : [0.26, 0.95]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Central Ring Road Landscaped Monument Island */}
      <group position={[0, 0, 0]}>
        {/* Concrete curb ring */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.15, 2.28, 0.28, 28]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>
        {/* Lush grass mound */}
        <mesh position={[0, 0.29, 0]} receiveShadow>
          <cylinderGeometry args={[1.88, 2.0, 0.12, 24]} />
          <meshStandardMaterial color="#15803d" roughness={0.9} />
        </mesh>
        {/* Decorative flower bushes */}
        {[0, 1.57, 3.14, 4.71].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 1.35, 0.48, Math.sin(ang) * 1.35]}
            castShadow
          >
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#f59e0b' : '#ec4899'} roughness={0.8} />
          </mesh>
        ))}
        {/* Monument pedestal & Nigerian flagpole */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.85, 0.45, 16]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 3.4, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0.24, 3.5, 0]} castShadow>
          <boxGeometry args={[0.38, 0.6, 0.04]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        <mesh position={[0.62, 3.5, 0]} castShadow>
          <boxGeometry args={[0.38, 0.6, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[1.0, 3.5, 0]} castShadow>
          <boxGeometry args={[0.38, 0.6, 0.04]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
      </group>
    </group>
  );
}
