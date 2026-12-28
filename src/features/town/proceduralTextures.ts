import * as THREE from 'three';

/**
 * Generates crisp, lightweight, 100% offline procedural PBR CanvasTextures
 * (diffuse + bump/height maps) for realistic Ibadan asphalt, concrete sidewalks,
 * lush tropical grass, Nigerian red-laterite soil, weathered stucco walls,
 * corrugated rusty-brown Ibadan zinc roofs, and architectural glass facades.
 */
function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
  isColor = true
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
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function rand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

let cachedTextures: {
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  laterite: THREE.CanvasTexture;
  stucco: THREE.CanvasTexture;
  brownRoof: THREE.CanvasTexture;
  brownRoofBump: THREE.CanvasTexture;
} | null = null;

export function getIbadanTextures() {
  if (cachedTextures) return cachedTextures;

  // 1. Realistic Weathered Asphalt + Aggregate Bump Map
  const asphalt = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.fillRect(s * 0.18, 0, s * 0.16, s);
      ctx.fillRect(s * 0.66, 0, s * 0.16, s);
      for (let i = 0; i < 4200; i++) {
        const x = rand(i * 1.1) * s;
        const y = rand(i * 2.3) * s;
        const shade = Math.floor(24 + rand(i * 3.7) * 48);
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
        ctx.fillRect(x, y, 1.8, 1.8);
      }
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

  const asphaltBump = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 4200; i++) {
        const x = rand(i * 1.1) * s;
        const y = rand(i * 2.3) * s;
        const v = Math.floor(80 + rand(i * 3.7) * 110);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    },
    1,
    12,
    false
  );

  // 2. Concrete Paved Sidewalk Slabs with Expansion Joints
  const sidewalk = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2400; i++) {
        const x = rand(i * 4.1) * s;
        const y = rand(i * 5.7) * s;
        const v = Math.floor(132 + rand(i * 6.3) * 40);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.48)';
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
      for (let i = 0; i < 95; i++) {
        const x = rand(i * 7.1) * s;
        const y = rand(i * 8.3) * s;
        const r = 12 + rand(i * 9.2) * 28;
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(58, 128, 56, 0.24)' : 'rgba(22, 78, 38, 0.26)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 3400; i++) {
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

  // 5. Weathered Nigerian Stucco / Painted Concrete Plaster Wall
  const stucco = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#edeae4';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2400; i++) {
        const x = rand(i * 5.2) * s;
        const y = rand(i * 9.1) * s;
        const v = Math.floor(210 + rand(i * 2.1) * 35);
        ctx.fillStyle = `rgb(${v},${v - 3},${v - 7})`;
        ctx.fillRect(x, y, 2.5, 2.5);
      }
      // Subtle tropical rain weathering streaks near base
      const grad = ctx.createLinearGradient(0, s * 0.72, 0, s);
      grad.addColorStop(0, 'rgba(120, 90, 65, 0)');
      grad.addColorStop(1, 'rgba(120, 90, 65, 0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, s * 0.72, s, s * 0.28);
    },
    2,
    2
  );

  // 6. Signature Ibadan Corrugated Rusty-Brown Zinc Roof + Corrugation Bump Map
  const brownRoof = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, s, s);
      // Corrugated vertical zinc ridges
      for (let x = 0; x < s; x += 8) {
        ctx.fillStyle = 'rgba(255, 210, 170, 0.14)';
        ctx.fillRect(x, 0, 3, s);
        ctx.fillStyle = 'rgba(28, 10, 4, 0.34)';
        ctx.fillRect(x + 4, 0, 3, s);
      }
      // Authentic weathered rust patches
      for (let i = 0; i < 65; i++) {
        const x = rand(i * 3.3) * s;
        const y = rand(i * 6.7) * s;
        const r = 6 + rand(i * 1.7) * 18;
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(154, 52, 18, 0.32)' : 'rgba(67, 20, 7, 0.28)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    3,
    3
  );

  const brownRoofBump = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 8) {
        ctx.fillStyle = '#d8d8d8';
        ctx.fillRect(x, 0, 4, s);
        ctx.fillStyle = '#383838';
        ctx.fillRect(x + 4, 0, 4, s);
      }
    },
    3,
    3,
    false
  );

  cachedTextures = {
    asphalt,
    asphaltBump,
    sidewalk,
    grass,
    laterite,
    stucco,
    brownRoof,
    brownRoofBump
  };
  return cachedTextures;
}
