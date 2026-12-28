import * as THREE from 'three';

/**
 * Generates crisp, lightweight, 100% offline procedural CanvasTextures for
 * realistic Ibadan asphalt, tiled concrete sidewalks, lush tropical grass,
 * Nigerian red-laterite soil, and corrugated brown zinc roofs.
 */
function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random helper so textures look consistent */
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

let cachedTextures: {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  laterite: THREE.CanvasTexture;
} | null = null;

export function getIbadanTextures() {
  if (cachedTextures) return cachedTextures;

  // 1. Realistic Weathered Asphalt (aggregate speckles + subtle tire wear)
  const asphalt = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, s, s);
      // Subtle tire track bands
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(s * 0.18, 0, s * 0.16, s);
      ctx.fillRect(s * 0.66, 0, s * 0.16, s);
      // Fine asphalt stone aggregate
      for (let i = 0; i < 3600; i++) {
        const x = rand(i * 1.1) * s;
        const y = rand(i * 2.3) * s;
        const shade = Math.floor(24 + rand(i * 3.7) * 46);
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
        ctx.fillRect(x, y, 1.8, 1.8);
      }
      // Faint bitumen crack
      ctx.strokeStyle = 'rgba(9, 13, 22, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, 0);
      ctx.lineTo(52, 85);
      ctx.lineTo(44, 175);
      ctx.lineTo(56, 256);
      ctx.stroke();
    },
    1,
    12
  );

  // 2. Concrete Paved Sidewalk Slabs with Expansion Joints & Warm Dust
  const sidewalk = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(0, 0, s, s);
      // Fine concrete grain
      for (let i = 0; i < 2400; i++) {
        const x = rand(i * 4.1) * s;
        const y = rand(i * 5.7) * s;
        const v = Math.floor(132 + rand(i * 6.3) * 40);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Paving slab joint lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
      ctx.lineWidth = 3;
      for (let g = 0; g <= s; g += 64) {
        ctx.beginPath();
        ctx.moveTo(0, g);
        ctx.lineTo(s, g);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(g, 0);
        ctx.lineTo(g, s);
        ctx.stroke();
      }
    },
    2,
    14
  );

  // 3. Lush Multi-Tone Tropical Ibadan Grass
  const grass = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#2d6a36';
      ctx.fillRect(0, 0, s, s);
      // Natural sunlit & shaded organic lawn patches
      for (let i = 0; i < 85; i++) {
        const x = rand(i * 7.1) * s;
        const y = rand(i * 8.3) * s;
        const r = 12 + rand(i * 9.2) * 28;
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(58, 128, 56, 0.22)' : 'rgba(22, 78, 38, 0.24)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Fine grass blades
      for (let i = 0; i < 3200; i++) {
        const x = rand(i * 1.9) * s;
        const y = rand(i * 3.1) * s;
        const g = Math.floor(82 + rand(i * 4.7) * 58);
        ctx.fillStyle = `rgb(${Math.floor(g * 0.45)},${g},${Math.floor(g * 0.42)})`;
        ctx.fillRect(x, y, 1.5, 3.2);
      }
    },
    14,
    14
  );

  // 4. Warm Nigerian Red-Laterite Earth Soil
  const laterite = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#8b4523';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2800; i++) {
        const x = rand(i * 2.7) * s;
        const y = rand(i * 6.1) * s;
        const r = Math.floor(110 + rand(i * 8.9) * 55);
        ctx.fillStyle = `rgb(${r},${Math.floor(r * 0.48)},${Math.floor(r * 0.24)})`;
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    },
    10,
    10
  );

  cachedTextures = { asphalt, sidewalk, grass, laterite };
  return cachedTextures;
}
