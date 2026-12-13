import * as THREE from 'three';

export interface ProceduralTexturePack {
  grassColor: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  rockColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createProceduralTexturePack(maxAnisotropy: number): ProceduralTexturePack {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Lush Meadow Grass Albedo Texture
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 512;
  grassCanvas.height = 512;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#4ea843';
  gCtx.fillRect(0, 0, 512, 512);

  const randGrass = seededRand(101);
  // Soft organic soil/moss mottling
  for (let i = 0; i < 180; i++) {
    const x = randGrass() * 512;
    const y = randGrass() * 512;
    const r = 14 + randGrass() * 34;
    gCtx.fillStyle =
      i % 3 === 0 ? 'rgba(104, 194, 72, 0.25)' : i % 3 === 1 ? 'rgba(56, 132, 49, 0.25)' : 'rgba(128, 206, 88, 0.2)';
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  // Fine painted grass strokes
  for (let i = 0; i < 1600; i++) {
    const x = randGrass() * 512;
    const y = randGrass() * 512;
    const h = 5 + randGrass() * 11;
    const lean = (randGrass() - 0.5) * 4;
    gCtx.strokeStyle =
      i % 4 === 0
        ? 'rgba(148, 224, 102, 0.45)'
        : i % 4 === 1
          ? 'rgba(42, 118, 44, 0.42)'
          : 'rgba(84, 178, 66, 0.4)';
    gCtx.lineWidth = 1.4;
    gCtx.beginPath();
    gCtx.moveTo(x, y);
    gCtx.lineTo(x + lean, y - h);
    gCtx.stroke();
  }
  const grassColor = new THREE.CanvasTexture(grassCanvas);
  grassColor.colorSpace = THREE.SRGBColorSpace;
  grassColor.wrapS = THREE.RepeatWrapping;
  grassColor.wrapT = THREE.RepeatWrapping;
  grassColor.repeat.set(16, 16);
  grassColor.anisotropy = aniso;

  // 2. Oak Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 512;
  const bCtx = barkCanvas.getContext('2d')!;
  bCtx.fillStyle = '#704427';
  bCtx.fillRect(0, 0, 256, 512);
  const randBark = seededRand(202);
  for (let i = 0; i < 240; i++) {
    const x = randBark() * 256;
    const y = randBark() * 512;
    const w = 3 + randBark() * 7;
    const h = 24 + randBark() * 68;
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(54, 30, 14, 0.46)' : 'rgba(138, 92, 58, 0.34)';
    bCtx.fillRect(x, y, w, h);
  }
  const barkColor = new THREE.CanvasTexture(barkCanvas);
  barkColor.colorSpace = THREE.SRGBColorSpace;
  barkColor.wrapS = THREE.RepeatWrapping;
  barkColor.wrapT = THREE.RepeatWrapping;
  barkColor.repeat.set(2, 3);
  barkColor.anisotropy = aniso;

  // 3. Mountain & Cave Stone Texture
  const rockCanvas = document.createElement('canvas');
  rockCanvas.width = 256;
  rockCanvas.height = 256;
  const rCtx = rockCanvas.getContext('2d')!;
  rCtx.fillStyle = '#5c667a';
  rCtx.fillRect(0, 0, 256, 256);
  const randRock = seededRand(303);
  for (let i = 0; i < 260; i++) {
    const x = randRock() * 256;
    const y = randRock() * 256;
    const rad = 6 + randRock() * 22;
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(42, 48, 62, 0.32)' : 'rgba(132, 145, 170, 0.25)';
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }
  const rockColor = new THREE.CanvasTexture(rockCanvas);
  rockColor.colorSpace = THREE.SRGBColorSpace;
  rockColor.wrapS = THREE.RepeatWrapping;
  rockColor.wrapT = THREE.RepeatWrapping;
  rockColor.repeat.set(4, 4);
  rockColor.anisotropy = aniso;

  // 4. Soft Contact Shadow Sprite
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(10, 28, 18, 0.55)');
  sGrad.addColorStop(0.6, 'rgba(10, 28, 18, 0.24)');
  sGrad.addColorStop(1, 'rgba(10, 28, 18, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 5. Soft Radial Glow Sprite (for stars, fireflies, sun halo, sparkles)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const glCtx = glowCanvas.getContext('2d')!;
  const glGrad = glCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  glGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glGrad.addColorStop(0.28, 'rgba(255, 246, 180, 0.85)');
  glGrad.addColorStop(0.65, 'rgba(255, 224, 120, 0.25)');
  glGrad.addColorStop(1, 'rgba(255, 224, 120, 0)');
  glCtx.fillStyle = glGrad;
  glCtx.fillRect(0, 0, 128, 128);
  const glowSprite = new THREE.CanvasTexture(glowCanvas);
  glowSprite.colorSpace = THREE.SRGBColorSpace;

  return {
    grassColor,
    barkColor,
    rockColor,
    contactShadow,
    glowSprite,
    dispose: () => {
      grassColor.dispose();
      barkColor.dispose();
      rockColor.dispose();
      contactShadow.dispose();
      glowSprite.dispose();
    },
  };
}
