import { TOWN_BUILDINGS } from './townBuildings';
import { TOWN_NPCS } from '../../data/characters';

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
}

export interface LiveVehicleCollider {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
}

export const BROWN_ROOF_POSITIONS: [number, number, number][] = [
  [-24.5, 0, -9.5],
  [26.5, 0, 12.0],
  [-26.0, 0, -1.5],
  [18.5, 0, 19.5],
  [-13.5, 0, -23.0],
  [13.5, 0, -23.0]
];

export const TREE_POSITIONS: [number, number, number][] = [
  [-3.2, 0, -7.8],
  [3.2, 0, -7.8],
  [-7.8, 0, -3.2],
  [7.8, 0, -3.2],
  [-7.8, 0, 3.2],
  [7.8, 0, 3.2],
  [-3.2, 0, 7.8],
  [3.2, 0, 7.8]
];

export const LAMP_POSITIONS: [number, number, number][] = [
  [-2.1, 0, -8],
  [2.1, 0, -4],
  [-2.1, 0, 4],
  [2.1, 0, 8],
  [-8, 0, -2.1],
  [-4, 0, 2.1],
  [4, 0, -2.1],
  [8, 0, 2.1]
];

const PLAYER_RADIUS = 0.42;

/** Precomputed static colliders for every solid object in 3D Ibadan */
export const STATIC_COLLIDERS: CircleCollider[] = [
  // Central Ring Road Roundabout
  { x: 0, z: 0, radius: 2.45 },

  // All 15 Ibadan Landmarks
  ...TOWN_BUILDINGS.map((b) => ({
    x: b.position[0],
    z: b.position[2],
    radius:
      b.landmarkType === 'mapo_hall'
        ? 3.1
        : b.landmarkType === 'bowers_tower' || b.landmarkType === 'agodi_gardens'
          ? 2.65
          : b.landmarkType === 'adamasingba_stadium'
            ? 2.55
            : 2.25
  })),

  // 6 Ibadan NPCs (solid people — can stand next to them, never clip through)
  ...TOWN_NPCS.map((npc) => ({
    x: npc.position[0],
    z: npc.position[2],
    radius: 0.48
  })),

  // Brown-roof house clusters
  ...BROWN_ROOF_POSITIONS.map(([x, , z]) => ({ x, z, radius: 2.35 })),

  // Trees
  ...TREE_POSITIONS.map(([x, , z]) => ({ x, z, radius: 0.55 })),

  // Streetlamp poles
  ...LAMP_POSITIONS.map(([x, , z]) => ({ x, z, radius: 0.3 }))
];

/**
 * Resolves player position against all static colliders (buildings, trees, lamps, NPCs, roundabout)
 * AND live moving vehicles (Micra taxis & Keke Napep), returning a smooth non-overlapping [x, z].
 */
export function resolvePlayerCollisions(
  targetX: number,
  targetZ: number,
  vehicles: LiveVehicleCollider[]
): { x: number; z: number; blocked: boolean; hitVehicle: boolean } {
  let x = Math.max(-23.5, Math.min(23.5, targetX));
  let z = Math.max(-23.5, Math.min(23.5, targetZ));
  let blocked = false;
  let hitVehicle = false;

  // 2 passes handle corner wedges cleanly
  for (let pass = 0; pass < 2; pass++) {
    // 1. Static circular colliders
    for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
      const col = STATIC_COLLIDERS[i];
      const dx = x - col.x;
      const dz = z - col.z;
      const minDist = col.radius + PLAYER_RADIUS;
      const distSq = dx * dx + dz * dz;

      if (distSq < minDist * minDist) {
        blocked = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = minDist - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          x += minDist;
        }
      }
    }

    // 2. Live moving Ibadan vehicles (AABB pushout)
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const padX = v.halfW + PLAYER_RADIUS;
      const padZ = v.halfD + PLAYER_RADIUS;
      const dx = x - v.x;
      const dz = z - v.z;

      if (Math.abs(dx) < padX && Math.abs(dz) < padZ) {
        blocked = true;
        hitVehicle = true;
        const overlapX = padX - Math.abs(dx);
        const overlapZ = padZ - Math.abs(dz);
        if (overlapX < overlapZ) {
          x += dx >= 0 ? overlapX + 0.05 : -(overlapX + 0.05);
        } else {
          z += dz >= 0 ? overlapZ + 0.05 : -(overlapZ + 0.05);
        }
      }
    }
  }

  return {
    x: Math.max(-23.5, Math.min(23.5, x)),
    z: Math.max(-23.5, Math.min(23.5, z)),
    blocked,
    hitVehicle
  };
}
