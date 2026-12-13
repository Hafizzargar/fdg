import * as THREE from 'three';
import { ProceduralTexturePack } from './textures';

export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const clearingBlend = THREE.MathUtils.smoothstep(dist, 5.5, 22);
  const gentleRoll =
    Math.sin(x * 0.17) * Math.cos(z * 0.16) * 0.55 +
    Math.sin((x + z) * 0.09) * 0.45;
  const hillRim = Math.max(0, dist - 20) * 0.12;
  return clearingBlend * gentleRoll + hillRim;
}

function createRealTree3D(
  barkTex: THREE.Texture,
  scale = 1,
  variant = 0,
  interactTag = 'prop:tree'
): THREE.Group {
  const tree = new THREE.Group();
  const species = variant % 3; // 0 = Hero Storybook Oak, 1 = Spring Blossom Tree, 2 = Deep Woodland Maple

  const barkColors = [0x7b4c2a, 0x6b4228, 0x875634];
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: barkColors[species],
    roughness: 0.92,
  });
  const mossCollarMat = new THREE.MeshStandardMaterial({
    color: 0x4d8b31,
    roughness: 0.88,
    flatShading: true,
  });

  const deepGreens = [0x1c7a30, 0x267f3a, 0x186a35];
  const midGreens = [0x2ea043, 0x3db54a, 0x2a944a];
  const tipGreens = [0x58cf55, 0x74df65, 0x4ec45d];

  const leafMatDeep = new THREE.MeshStandardMaterial({
    color: deepGreens[species],
    roughness: 0.84,
    flatShading: true,
  });
  const leafMatMid = new THREE.MeshStandardMaterial({
    color: midGreens[species],
    roughness: 0.8,
    flatShading: true,
  });
  const leafMatTip = new THREE.MeshStandardMaterial({
    color: tipGreens[species],
    roughness: 0.74,
    flatShading: true,
  });

  // 1. Splayed Buttress Roots + Mossy Ground Collar
  const rootBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38 * scale, 0.76 * scale, 0.62 * scale, 10),
    barkMat
  );
  rootBase.position.y = 0.28 * scale;
  rootBase.castShadow = true;
  rootBase.receiveShadow = true;
  tree.add(rootBase);

  for (let r = 0; r < 5; r++) {
    const rAngle = (r / 5) * Math.PI * 2 + variant * 0.4;
    const buttress = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14 * scale, 0.56 * scale, 5, 8),
      barkMat
    );
    buttress.position.set(
      Math.cos(rAngle) * 0.46 * scale,
      0.16 * scale,
      Math.sin(rAngle) * 0.46 * scale
    );
    buttress.rotation.order = 'YXZ';
    buttress.rotation.y = -rAngle;
    buttress.rotation.z = -1.06;
    buttress.castShadow = true;
    buttress.receiveShadow = true;
    tree.add(buttress);
  }

  // Mossy turf cushion hugging the root collar
  for (let m = 0; m < 3; m++) {
    const mAng = m * 2.1 + variant * 0.8;
    const moss = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28 * scale, 0),
      mossCollarMat
    );
    moss.scale.set(1.2, 0.36, 0.95);
    moss.position.set(Math.cos(mAng) * 0.45 * scale, 0.1 * scale, Math.sin(mAng) * 0.45 * scale);
    moss.receiveShadow = true;
    tree.add(moss);
  }

  // 2. Sculpted Two-Tier Trunk with subtle organic bend
  const lowerTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29 * scale, 0.43 * scale, 1.75 * scale, 11),
    barkMat
  );
  lowerTrunk.position.set(0, 1.15 * scale, 0);
  lowerTrunk.rotation.z = species === 1 ? 0.04 : -0.03;
  lowerTrunk.castShadow = true;
  lowerTrunk.receiveShadow = true;
  tree.add(lowerTrunk);

  const upperTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, 1.7 * scale, 10),
    barkMat
  );
  upperTrunk.position.set((species === 1 ? -0.06 : 0.05) * scale, 2.55 * scale, 0.03 * scale);
  upperTrunk.rotation.z = species === 1 ? -0.07 : 0.06;
  upperTrunk.castShadow = true;
  upperTrunk.receiveShadow = true;
  tree.add(upperTrunk);

  // Trunk knot detail
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 8, 8), barkMat);
  knot.scale.set(0.85, 1.15, 0.7);
  knot.position.set(0.24 * scale, 1.75 * scale, 0.16 * scale);
  tree.add(knot);

  // 3. Forked Primary & Secondary Canopy Limbs
  const branchAngles = [0.25, 1.85, 3.35, 4.95];
  branchAngles.forEach((ang, idx) => {
    const startY = (2.35 + (idx % 2) * 0.32) * scale;
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * scale, 0.16 * scale, 1.55 * scale, 8),
      barkMat
    );
    const tilt = 0.62 + (idx % 3) * 0.07;
    limb.position.set(
      Math.cos(ang) * 0.56 * scale,
      startY + 0.32 * scale,
      Math.sin(ang) * 0.56 * scale
    );
    limb.rotation.order = 'YXZ';
    limb.rotation.y = -ang;
    limb.rotation.z = -tilt;
    limb.castShadow = true;
    tree.add(limb);

    // Forked secondary twig off each primary branch
    const twig = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04 * scale, 0.075 * scale, 0.9 * scale, 6),
      barkMat
    );
    const twigAng = ang + (idx % 2 === 0 ? 0.55 : -0.55);
    twig.position.set(
      Math.cos(ang) * 0.92 * scale + Math.cos(twigAng) * 0.24 * scale,
      startY + 0.78 * scale,
      Math.sin(ang) * 0.92 * scale + Math.sin(twigAng) * 0.24 * scale
    );
    twig.rotation.order = 'YXZ';
    twig.rotation.y = -twigAng;
    twig.rotation.z = -0.85;
    twig.castShadow = true;
    tree.add(twig);
  });

  // 4. Layered Crown Group (animated gentle breeze sway)
  const crownGroup = new THREE.Group();
  tree.add(crownGroup);
  tree.userData.crownGroup = crownGroup;

  // Inner shaded core + mid canopy + bright sunlit upper foliage pockets
  const foliageSpecs: [number, number, number, number, 'deep' | 'mid' | 'tip'][] = [
    [0.0, 3.65, 0.0, 1.32, 'deep'],
    [-1.12, 3.15, 0.42, 0.98, 'deep'],
    [1.1, 3.22, -0.35, 1.02, 'deep'],
    [0.2, 3.2, 1.08, 0.94, 'deep'],
    [-0.3, 3.25, -1.05, 0.96, 'deep'],
    [-0.75, 3.92, 0.72, 1.04, 'mid'],
    [0.85, 3.98, 0.52, 0.98, 'mid'],
    [-0.7, 4.02, -0.68, 0.96, 'mid'],
    [0.72, 3.85, -0.78, 0.95, 'mid'],
    [0.08, 4.48, 0.12, 1.08, 'tip'],
    [-0.55, 4.55, 0.35, 0.74, 'tip'],
    [0.58, 4.52, -0.25, 0.72, 'tip'],
    [0.0, 5.05, 0.0, 0.78, 'tip'],
  ];

  foliageSpecs.forEach(([cx, cy, cz, rad, tier], idx) => {
    const mat = tier === 'deep' ? leafMatDeep : tier === 'mid' ? leafMatMid : leafMatTip;
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(rad * scale, 1),
      mat
    );
    puff.position.set(cx * scale, cy * scale, cz * scale);
    puff.scale.set(
      1.12 + (idx % 3) * 0.05,
      0.82 + (idx % 2) * 0.1,
      1.06 + ((idx + 1) % 3) * 0.05
    );
    puff.rotation.set((idx % 3) * 0.2, idx * 0.68, (idx % 2) * 0.15);
    puff.castShadow = true;
    puff.receiveShadow = true;
    crownGroup.add(puff);
  });

  // 5. Storybook Details: Spring Blossoms on Blossom Trees OR Golden Acorns + Lantern on Hero Oak
  if (species === 1) {
    const blossomMat = new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      emissive: 0xf472b6,
      emissiveIntensity: 0.18,
      roughness: 0.55,
    });
    const blossomSpots: [number, number, number][] = [
      [-1.32, 3.3, 0.62],
      [1.24, 3.55, 0.44],
      [0.35, 4.65, 0.62],
      [-0.65, 4.4, -0.58],
      [0.82, 3.9, -0.82],
      [-0.1, 3.45, 1.28],
    ];
    blossomSpots.forEach(([bx, by, bz], bIdx) => {
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 0), blossomMat);
      bloom.position.set(bx * scale, by * scale, bz * scale);
      bloom.rotation.y = bIdx * 0.9;
      crownGroup.add(bloom);
    });
  } else if (scale >= 1.32 && variant === 0) {
    // Cozy warm glowing lantern hanging from Hero Oak lower branch!
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015 * scale, 0.015 * scale, 0.42 * scale, 6),
      barkMat
    );
    cord.position.set(1.18 * scale, 2.38 * scale, 0.45 * scale);
    const lanternCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.16 * scale, 0.14 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5, metalness: 0.3 })
    );
    lanternCap.position.set(1.18 * scale, 2.2 * scale, 0.45 * scale);
    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * scale, 0.09 * scale, 0.22 * scale, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.05,
        roughness: 0.2,
      })
    );
    lanternGlass.position.set(1.18 * scale, 2.04 * scale, 0.45 * scale);
    crownGroup.add(cord, lanternCap, lanternGlass);
  }

  tree.userData.interactTag = interactTag;
  tree.traverse((c) => {
    c.userData.interactTag = interactTag;
  });
  return tree;
}

function createTaperedGrassGeometry(): THREE.BufferGeometry {
  // 2-segment curved grass blade (5 vertices -> 3 triangles)
  const positions = new Float32Array([
    -0.065, 0.0, 0.0,
    0.065, 0.0, 0.0,
    -0.042, 0.28, 0.02,
    0.042, 0.28, 0.02,
    0.0, 0.58, 0.08,
  ]);
  const indices = [0, 1, 2, 1, 3, 2, 2, 3, 4];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface WorldCollider {
  id: string;
  kind: 'stone' | 'tree' | 'prop' | 'cave';
  x: number;
  z: number;
  radius: number;
  height: number;
  topFlat?: boolean;
}

function createStone3D(
  rockTex: THREE.Texture,
  radius: number,
  heightScale: number,
  variant: number
): THREE.Group {
  const g = new THREE.Group();
  const rockTints = [0x7b8798, 0x68768a, 0x8b857a, 0x64748b];
  const stoneMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    color: rockTints[variant % rockTints.length],
    roughness: 0.9,
    flatShading: true,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x4d8b31,
    roughness: 0.88,
    flatShading: true,
  });

  const mainRock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius, 1),
    stoneMat
  );
  mainRock.scale.set(1.06, heightScale, 0.96);
  mainRock.position.y = radius * heightScale * 0.58;
  mainRock.rotation.y = variant * 1.1;
  mainRock.castShadow = true;
  mainRock.receiveShadow = true;
  g.add(mainRock);

  // Secondary shoulder rock for organic boulder silhouette
  const sideRock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius * 0.52, 0),
    stoneMat
  );
  sideRock.scale.set(1.0, heightScale * 0.82, 1.0);
  sideRock.position.set(
    Math.cos(variant * 1.7) * radius * 0.58,
    radius * heightScale * 0.34,
    Math.sin(variant * 1.7) * radius * 0.52
  );
  sideRock.castShadow = true;
  sideRock.receiveShadow = true;
  g.add(sideRock);

  // Subtle moss patch on upper ledge
  const moss = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius * 0.42, 0),
    mossMat
  );
  moss.scale.set(1.1, 0.28, 0.95);
  moss.position.set(-radius * 0.12, radius * heightScale * 1.02, radius * 0.08);
  moss.receiveShadow = true;
  g.add(moss);

  g.userData.interactTag = 'prop:stone';
  g.traverse((c) => {
    c.userData.interactTag = 'prop:stone';
  });
  return g;
}

export const RABBIT_HOME_POS = {
  x: -6.2,
  z: 0.6,
  parentsRoomX: -7.4,
  parentsRoomZ: 0.72,
  childRoomX: -5.05,
  childRoomZ: 0.75,
  washWorldX: -4.55,
  washWorldZ: 0.05,
  doorWorldX: -3.82,
  doorWorldZ: 1.25,
  outsideDoorX: -2.75,
  outsideDoorZ: 1.3,
};

export const FAMILY_CAR_HOME = {
  x: -5.5,
  z: 3.55,
  yaw: 0.28,
};

function createFamilyBunnyCar3D(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Group[];
  headlightMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const orangeHullMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.34,
    metalness: 0.14,
  });
  const creamTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    roughness: 0.42,
  });
  const tealSeatMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.68,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.65,
    roughness: 0.15,
    metalness: 0.25,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.3 });
  const whitewallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.28,
  });
  const pinkEarMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.55 });
  const greenLeafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 0.5,
  });

  // 1. Sculpted Tapered Carrot-Pod Lower Chassis (rounded front & tail)
  const mainHull = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.05, 8, 16), orangeHullMat);
  mainHull.rotation.x = Math.PI / 2;
  mainHull.scale.set(1.22, 1.0, 0.72);
  mainHull.position.set(0, 0.44, 0);
  mainHull.castShadow = true;
  mainHull.receiveShadow = true;
  bodyGroup.add(mainHull);

  // Cream Side Accent Ribbon & Running Boards
  const creamBelt = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.48), creamTrimMat);
  creamBelt.position.set(0, 0.48, -0.02);
  creamBelt.castShadow = true;
  bodyGroup.add(creamBelt);

  // Rounded Hood Nose & Bunny Whisker Grille Stripes
  const noseCone = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), orangeHullMat);
  noseCone.scale.set(1.12, 0.68, 1.05);
  noseCone.position.set(0, 0.44, 0.85);
  noseCone.castShadow = true;
  bodyGroup.add(noseCone);

  const bumperFront = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.88, 6, 10), creamTrimMat);
  bumperFront.rotation.z = Math.PI / 2;
  bumperFront.position.set(0, 0.28, 1.18);
  const bumperBack = bumperFront.clone();
  bumperBack.position.set(0, 0.3, -1.06);
  bodyGroup.add(bumperFront, bumperBack);

  // Golden Mini-Carrot Hood Ornament on the nose!
  const hoodCarrot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 10), goldMat);
  hoodCarrot.rotation.x = Math.PI / 2 - 0.18;
  hoodCarrot.position.set(0, 0.7, 0.88);
  const hoodLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), greenLeafMat);
  hoodLeaf.rotation.x = -Math.PI / 2 + 0.15;
  hoodLeaf.position.set(0, 0.72, 0.7);
  bodyGroup.add(hoodCarrot, hoodLeaf);

  // Open Storybook Cabin, Seats & Steering Wheel
  const cabinTub = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.96), creamTrimMat);
  cabinTub.position.set(0, 0.66, -0.1);
  const frontBench = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.32), tealSeatMat);
  frontBench.position.set(0, 0.8, 0.14);
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.34, 0.3), tealSeatMat);
  rearBench.position.set(0, 0.86, -0.38);
  bodyGroup.add(cabinTub, frontBench, rearBench);

  const steerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), tireMat);
  steerPost.position.set(-0.22, 0.88, 0.38);
  steerPost.rotation.x = -0.48;
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 14), goldMat);
  steerWheel.position.set(-0.22, 0.98, 0.32);
  steerWheel.rotation.x = -0.45;
  bodyGroup.add(steerPost, steerWheel);

  // Angled Panorama Windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 0.06), glassMat);
  windshield.position.set(0, 0.9, 0.46);
  windshield.rotation.x = -0.4;
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.08), creamTrimMat);
  frameTop.position.set(0, 1.07, 0.39);
  bodyGroup.add(windshield, frameTop);

  // Signature Bunny-Ear Canopy Arch at the rear!
  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.26, 1.02, -0.5);
    ear.rotation.z = side * -0.16;
    ear.rotation.x = -0.18;
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.38, 6, 10), creamTrimMat);
    outer.position.y = 0.24;
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 6, 8), pinkEarMat);
    inner.position.set(0, 0.24, 0.06);
    ear.add(outer, inner);
    bodyGroup.add(ear);
  });

  // Cute Green Leaf Tail Spoiler!
  [-0.22, 0, 0.22].forEach((lx, idx) => {
    const spoilLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 7), greenLeafMat);
    spoilLeaf.position.set(lx, 0.72, -0.96);
    spoilLeaf.rotation.x = -0.95;
    spoilLeaf.rotation.z = (idx - 1) * -0.25;
    bodyGroup.add(spoilLeaf);
  });

  // Glowing Round Headlights & Taillights
  [-0.36, 0.36].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), headlightMat);
    hl.position.set(hx, 0.5, 1.12);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), tailLightMat);
    tl.position.set(hx, 0.52, -1.0);
    bodyGroup.add(hl, tl);
  });

  // Four Whitewall Rolling Wheels
  const wheels: THREE.Group[] = [];
  const wheelOffsets: [number, number, number][] = [
    [-0.64, 0.26, 0.62],
    [0.64, 0.26, 0.62],
    [-0.64, 0.26, -0.58],
    [0.64, 0.26, -0.58],
  ];
  wheelOffsets.forEach(([wx, wy, wz]) => {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const whitewall = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.17, 14), whitewallMat);
    whitewall.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.19, 10), rimMat);
    hub.rotation.z = Math.PI / 2;
    wPivot.add(tire, whitewall, hub);
    group.add(wPivot);
    wheels.push(wPivot);
  });

  group.userData.interactTag = 'prop:car';
  group.traverse((c) => {
    c.userData.interactTag = 'prop:car';
  });

  return { group, bodyGroup, wheels, headlightMat };
}

function createRabbitBurrowHome3D(
  barkTex: THREE.Texture,
  rockTex: THREE.Texture,
  grassTex: THREE.Texture
): {
  group: THREE.Group;
  doorPivot: THREE.Group;
  shutterGroups: { left: THREE.Group; right: THREE.Group }[];
  windowGlassMats: THREE.MeshStandardMaterial[];
  houseLights: THREE.PointLight[];
} {
  const group = new THREE.Group();

  // Warm Storybook Cottage & Soil Palette
  const soilMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    color: 0x6c4123,
    roughness: 0.94,
  });
  const darkSoilMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    color: 0x4f2e17,
    roughness: 0.96,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.86,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0xb47b48,
    roughness: 0.76,
  });
  const turfMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0x45a33d,
    roughness: 0.85,
  });
  const mossCapMat = new THREE.MeshStandardMaterial({
    color: 0x62be4b,
    roughness: 0.84,
    flatShading: true,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0x7c4a21,
    roughness: 0.76,
  });
  const warmWoodMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0xa46d3d,
    roughness: 0.72,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0xd49e66,
    roughness: 0.78,
  });
  const stoneTrimMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    color: 0x94a3b8,
    roughness: 0.88,
    flatShading: true,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.62,
    roughness: 0.25,
  });

  // 1. Cozy Planked Cottage Floor + Front Stone Stoop Step
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 2.75), floorMat);
  floor.position.set(0, 0.05, 0.05);
  floor.receiveShadow = true;
  floor.userData.interactTag = 'ground';
  group.add(floor);

  const floorTrimFront = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.16), timberMat);
  floorTrimFront.position.set(0, 0.05, 1.44);
  floorTrimFront.userData.interactTag = 'ground';
  group.add(floorTrimFront);

  // Stepping Stones outside the right doorway
  [
    [2.9, 0.03, 0.72, 0.42],
    [3.52, 0.03, 0.78, 0.36],
  ].forEach(([sx, sy, sz, sr]) => {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(sr, sr * 1.08, 0.06, 9), stoneTrimMat);
    step.position.set(sx, sy, sz);
    step.receiveShadow = true;
    step.userData.interactTag = 'ground';
    group.add(step);
  });

  // 2. Dual-Layer Walls: Dark Soil Masonry Outside + Bright Cream Plaster & Wood Wainscot Inside
  const backOuter = new THREE.Mesh(new THREE.BoxGeometry(5.25, 2.28, 0.36), soilMat);
  backOuter.position.set(0, 1.15, -1.28);
  backOuter.castShadow = true;
  backOuter.receiveShadow = true;
  group.add(backOuter);

  const backPlaster = new THREE.Mesh(new THREE.BoxGeometry(4.82, 2.1, 0.08), plasterMat);
  backPlaster.position.set(0, 1.12, -1.07);
  backPlaster.receiveShadow = true;
  group.add(backPlaster);

  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(4.84, 0.62, 0.1), wainscotMat);
  backWainscot.position.set(0, 0.38, -1.05);
  group.add(backWainscot);

  const leftOuter = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.28, 2.86), soilMat);
  leftOuter.position.set(-2.5, 1.15, 0.05);
  leftOuter.castShadow = true;
  leftOuter.receiveShadow = true;
  group.add(leftOuter);

  const leftPlaster = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 2.58), plasterMat);
  leftPlaster.position.set(-2.28, 1.12, 0.05);
  leftPlaster.receiveShadow = true;
  group.add(leftPlaster);

  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 2.58), wainscotMat);
  leftWainscot.position.set(-2.26, 0.38, 0.05);
  group.add(leftWainscot);

  // Handcrafted Oak Corner Timber Posts & Front Porch Frame
  [
    [-2.42, 1.15, 1.38],
    [0.0, 1.15, -1.02],
    [2.38, 1.15, -1.16],
    [2.38, 1.15, 1.44],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.28, 0.22), timberMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    group.add(post);
  });

  // Right Wall (Children's Room wall with Glowing Window & Arched Burrow Door)
  const rightBackPillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.26, 0.96), soilMat);
  rightBackPillar.position.set(2.38, 1.15, -0.78);
  rightBackPillar.castShadow = true;
  group.add(rightBackPillar);

  const rightPlasterBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.92), plasterMat);
  rightPlasterBack.position.set(2.17, 1.12, -0.76);
  group.add(rightPlasterBack);

  const rightLintel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 1.92), soilMat);
  rightLintel.position.set(2.38, 2.04, 0.52);
  group.add(rightLintel);

  const doorHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.02), timberMat);
  doorHeaderTrim.position.set(2.38, 1.78, 0.72);
  group.add(doorHeaderTrim);

  const rightFrontPost = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.26, 0.32), soilMat);
  rightFrontPost.position.set(2.38, 1.15, 1.42);
  group.add(rightFrontPost);

  // Glowing Brass Porch Lantern beside the Front Door
  const lanternArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), timberMat);
  lanternArm.position.set(2.58, 1.82, 1.32);
  const porchLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.07, 0.2, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );
  porchLantern.position.set(2.68, 1.68, 1.32);
  const porchCap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 8), timberMat);
  porchCap.position.set(2.68, 1.81, 1.32);
  group.add(lanternArm, porchLantern, porchCap);

  // 3. Sculpted Soil Hillock Berm, Moss Cushions & Woodland Mushrooms wrapping Left & Rear
  [
    [-2.78, 0.68, -0.45, 0.96],
    [-2.62, 0.52, 0.85, 0.78],
    [-1.75, 0.76, -1.62, 1.08],
    [-0.1, 0.84, -1.68, 1.15],
    [1.62, 0.75, -1.58, 1.02],
  ].forEach(([sx, sy, sz, sr], idx) => {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 1), darkSoilMat);
    mound.scale.set(1.16, 0.86, 0.95);
    mound.position.set(sx, sy, sz);
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);

    const mossTop = new THREE.Mesh(new THREE.DodecahedronGeometry(sr * 0.72, 1), mossCapMat);
    mossTop.scale.set(1.12, 0.34, 0.92);
    mossTop.position.set(sx, sy + sr * 0.62, sz + 0.05);
    mossTop.receiveShadow = true;
    group.add(mossTop);

    // Tiny storybook red-cap toadstool beside the earthen berm
    if (idx % 2 === 0) {
      const mStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.14, 7),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 })
      );
      mStem.position.set(sx - 0.15, 0.12, sz + sr * 0.78);
      const mCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.09, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })
      );
      mCap.position.set(sx - 0.15, 0.21, sz + sr * 0.78);
      group.add(mStem, mCap);
    }
  });

  // 4. Layered Turf & Thatch Burrow Roof Dome (kept at y >= 2.28 so interior stays wide open!)
  const roofSoil = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    soilMat
  );
  roofSoil.scale.set(1.07, 0.42, 0.68);
  roofSoil.position.set(0, 2.26, -0.1);
  roofSoil.castShadow = true;
  roofSoil.receiveShadow = true;
  group.add(roofSoil);

  const roofTurf = new THREE.Mesh(
    new THREE.SphereGeometry(2.88, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
    turfMat
  );
  roofTurf.scale.set(1.07, 0.41, 0.68);
  roofTurf.position.set(0, 2.36, -0.1);
  roofTurf.receiveShadow = true;
  group.add(roofTurf);

  // Overhanging Front Eave Timber Beam & Cute Scalloped Gable Crest
  const frontFascia = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.16, 0.26), timberMat);
  frontFascia.position.set(0, 2.24, 1.38);
  frontFascia.castShadow = true;
  group.add(frontFascia);

  // Decorative Grass Tuft Crown & Roof Flowers on the dome
  const roofFlowerColors = [0xf472b6, 0xfacc15, 0xffffff, 0xfb7185];
  [
    [-1.7, 2.95, 0.25],
    [-0.6, 3.35, -0.25],
    [0.85, 3.28, 0.15],
    [1.85, 2.86, 0.2],
  ].forEach(([fx, fy, fz], fIdx) => {
    const fl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: roofFlowerColors[fIdx], roughness: 0.45 })
    );
    fl.position.set(fx, fy, fz);
    group.add(fl);
  });

  // Brick & Stone Cozy Chimney with Smoke Puff Rings
  const chimneyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.62, 8), stoneTrimMat);
  chimneyBase.position.set(-1.2, 3.32, -0.32);
  const chimneyCap = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.26, 0.1, 8), timberMat);
  chimneyCap.position.set(-1.2, 3.65, -0.32);
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.72,
    roughness: 0.9,
  });
  const puff1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), smokeMat);
  puff1.position.set(-1.18, 3.92, -0.32);
  const puff2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), smokeMat);
  puff2.position.set(-1.05, 4.24, -0.35);
  group.add(chimneyBase, chimneyCap, puff1, puff2);

  // 5. Center Arched Timber Divider separating Parents' Room (Left) & Children's Room (Right)
  const dividerWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.15, 1.48), plasterMat);
  dividerWall.position.set(0, 1.12, -0.45);
  dividerWall.castShadow = true;
  dividerWall.receiveShadow = true;
  group.add(dividerWall);

  const dividerBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 1.5), wainscotMat);
  dividerBase.position.set(0, 0.35, -0.45);
  const dividerPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.15, 0.16), timberMat);
  dividerPost.position.set(0, 1.12, 0.28);
  const dividerBeam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 2.55), timberMat);
  dividerBeam.position.set(0, 2.15, 0.02);
  group.add(dividerBase, dividerPost, dividerBeam);

  // === ROOM 1: PARENTS' ROOM (Mama & Papa, left chamber) ===
  const parentsRugOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.03, 22),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.9 })
  );
  parentsRugOuter.position.set(-1.18, 0.11, 0.48);
  parentsRugOuter.receiveShadow = true;
  const parentsRugInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.035, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 })
  );
  parentsRugInner.position.set(-1.18, 0.115, 0.48);
  group.add(parentsRugOuter, parentsRugInner);

  // Parents' Carved Double Bed with Turned Posts, Teal Quilt & Folded Sheet
  const pBedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 0.96), warmWoodMat);
  pBedFrame.position.set(-1.32, 0.23, -0.46);
  const pHeadboard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.1), timberMat);
  pHeadboard.position.set(-1.32, 0.52, -0.9);
  [-1.98, -0.66].forEach((bx) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), brassMat);
    finial.position.set(bx, 0.84, -0.9);
    group.add(finial);
  });
  const pQuilt = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.15, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78 })
  );
  pQuilt.position.set(-1.32, 0.39, -0.36);
  const pSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.13, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.82 })
  );
  pSheet.position.set(-1.32, 0.38, -0.74);
  const pPillowL = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.13, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76 })
  );
  pPillowL.position.set(-1.6, 0.49, -0.74);
  const pPillowR = pPillowL.clone();
  pPillowR.position.set(-1.04, 0.49, -0.74);
  group.add(pBedFrame, pHeadboard, pQuilt, pSheet, pPillowL, pPillowR);

  // Cute Framed Carrot Portrait on Parents' Back Wall
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.04), timberMat);
  frameOuter.position.set(-1.32, 1.38, -1.01);
  const frameCanvas = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.26, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.6 })
  );
  frameCanvas.position.set(-1.32, 1.38, -1.01);
  const frameCarrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.16, 7),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
  );
  frameCarrot.rotation.z = -0.35;
  frameCarrot.position.set(-1.32, 1.38, -0.975);
  group.add(frameOuter, frameCanvas, frameCarrot);

  // Parents' Bedside Table & Warm Glowing Lantern Lamp
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), warmWoodMat);
  nightstand.position.set(-2.08, 0.26, -0.74);
  const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 0.24, 8), brassMat);
  lampStand.position.set(-2.08, 0.52, -0.74);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  lampShade.position.set(-2.08, 0.68, -0.74);
  group.add(nightstand, lampStand, lampShade);

  const parentsLight = new THREE.PointLight(0xffd27d, 1.5, 5.5);
  parentsLight.position.set(-1.3, 1.72, 0.1);
  group.add(parentsLight);

  // === ROOM 2: CHILDREN'S ROOM (Bobo, right chamber) ===
  const childRugOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.03, 22),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.9 })
  );
  childRugOuter.position.set(1.12, 0.11, 0.48);
  childRugOuter.receiveShadow = true;
  const childRugInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.035, 20),
    new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.88 })
  );
  childRugInner.position.set(1.12, 0.115, 0.48);
  group.add(childRugOuter, childRugInner);

  // Bobo's Cozy Bunny-Ear Headboard Bed
  const cBedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.8), warmWoodMat);
  cBedFrame.position.set(0.76, 0.21, -0.52);
  const cHeadboard = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.44, 0.08), timberMat);
  cHeadboard.position.set(0.76, 0.44, -0.9);
  [-0.22, 0.22].forEach((earOffset) => {
    const earHead = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.08, 0.22, 5, 8),
      new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.7 })
    );
    earHead.position.set(0.76 + earOffset, 0.74, -0.9);
    group.add(earHead);
  });
  const cBlanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.13, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.75 })
  );
  cBlanket.position.set(0.76, 0.36, -0.41);
  const cSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.12, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })
  );
  cSheet.position.set(0.76, 0.35, -0.74);
  const cPillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76 })
  );
  cPillow.position.set(0.76, 0.45, -0.74);
  group.add(cBedFrame, cHeadboard, cBlanket, cSheet, cPillow);

  // Morning Face-Wash Vanity Stand with Brass Tap, Soap Bar & Hanging Yellow Towel! (prop:washbasin)
  const washGroup = new THREE.Group();
  washGroup.position.set(1.65, 0.1, -0.56);
  const washCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.42), warmWoodMat);
  washCabinet.position.y = 0.22;
  const washCounter = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.06, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 })
  );
  washCounter.position.y = 0.47;
  const washBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.18, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
  );
  washBowl.position.y = 0.54;
  const washWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.4, roughness: 0.12 })
  );
  washWater.position.y = 0.59;
  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), brassMat);
  faucetStem.position.set(0, 0.59, -0.18);
  const faucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), brassMat);
  faucetSpout.rotation.x = Math.PI / 2.2;
  faucetSpout.position.set(0, 0.67, -0.12);
  const soapBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.04, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
  );
  soapBar.position.set(-0.22, 0.52, 0.12);
  const handTowel = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.24, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
  );
  handTowel.position.set(0.32, 0.34, 0);
  washGroup.add(
    washCabinet,
    washCounter,
    washBowl,
    washWater,
    faucetStem,
    faucetSpout,
    soapBar,
    handTowel
  );
  washGroup.userData.interactTag = 'prop:washbasin';
  washGroup.traverse((c) => {
    c.userData.interactTag = 'prop:washbasin';
  });
  group.add(washGroup);

  const childLight = new THREE.PointLight(0xffe8a3, 1.5, 5.5);
  childLight.position.set(1.2, 1.72, 0.1);
  group.add(childLight);

  // === INTERACTIVE WINDOWS WITH FLOWER PLANTER BOXES, SHUTTERS & WARM LIGHT ===
  const shutterGroups: { left: THREE.Group; right: THREE.Group }[] = [];
  const windowGlassMats: THREE.MeshStandardMaterial[] = [];

  const makeWindow = (wx: number, wy: number, wz: number, rotY: number) => {
    const win = new THREE.Group();
    win.position.set(wx, wy, wz);
    win.rotation.y = rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.8, 0.12), timberMat);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.2), warmWoodMat);
    sill.position.set(0, -0.4, 0.05);

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    });
    windowGlassMats.push(glassMat);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.62, 0.14), glassMat);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.16), timberMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.16), timberMat);
    win.add(frame, sill, glass, crossV, crossH);

    // Flower Planter Box under the window!
    const planter = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.2), warmWoodMat);
    planter.position.set(0, -0.5, 0.1);
    win.add(planter);
    [-0.24, 0, 0.24].forEach((fx, fi) => {
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.09, 0),
        mossCapMat
      );
      leaf.position.set(fx, -0.4, 0.12);
      const blossom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.065, 0),
        new THREE.MeshStandardMaterial({
          color: fi === 1 ? 0xfacc15 : 0xf472b6,
          roughness: 0.45,
        })
      );
      blossom.position.set(fx, -0.35, 0.14);
      win.add(leaf, blossom);
    });

    // Hinged Paneled Shutters (Left & Right)
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.39, 0, 0.08);
    const shL = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.66, 0.06), shutterMat);
    shL.position.x = 0.185;
    leftPivot.add(shL);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(0.39, 0, 0.08);
    const shR = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.66, 0.06), shutterMat);
    shR.position.x = -0.185;
    rightPivot.add(shR);

    win.add(leftPivot, rightPivot);
    shutterGroups.push({ left: leftPivot, right: rightPivot });

    win.userData.interactTag = 'prop:housewindow';
    win.traverse((c) => {
      c.userData.interactTag = 'prop:housewindow';
    });
    group.add(win);
  };

  // Window 1: Front-left Parents' Room glowing window facing viewer
  makeWindow(-2.12, 1.26, 1.4, 0.08);
  // Window 2: Right-side Children's Room glowing window facing sunny meadow
  makeWindow(2.44, 1.26, 0.02, Math.PI / 2);

  // === INTERACTIVE PANELED COTTAGE BURROW DOOR (OPEN / CLOSE) ===
  const doorPivot = new THREE.Group();
  doorPivot.position.set(2.38, 0.09, 1.12);
  const doorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.64, 0.84),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.66 })
  );
  doorSlab.position.set(0, 0.82, -0.42);
  doorSlab.castShadow = true;
  const doorBrace = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.12, 0.78),
    timberMat
  );
  doorBrace.position.set(0, 0.42, -0.42);
  const doorPeepWindow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.15, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  doorPeepWindow.rotation.z = Math.PI / 2;
  doorPeepWindow.position.set(0, 1.24, -0.42);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brassMat);
  doorKnob.position.set(0.1, 0.82, -0.68);
  doorPivot.add(doorSlab, doorBrace, doorPeepWindow, doorKnob);
  doorPivot.userData.interactTag = 'prop:housedoor';
  doorPivot.traverse((c) => {
    c.userData.interactTag = 'prop:housedoor';
  });
  group.add(doorPivot);

  return {
    group,
    doorPivot,
    shutterGroups,
    windowGlassMats,
    houseLights: [parentsLight, childLight],
  };
}

export interface WorldEnvironment {
  root: THREE.Group;
  hemiLight: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  fog: THREE.FogExp2;
  sunGroup: THREE.Group;
  moonGroup: THREE.Group;
  rainbowGroup: THREE.Group;
  rainCloudGroup: THREE.Group;
  rainDropsMesh: THREE.InstancedMesh;
  starsPoints: THREE.Points;
  starsMat: THREE.PointsMaterial;
  firefliesGroup: THREE.Group;
  heroOakTree: THREE.Group;
  mountainGroup: THREE.Group;
  flowerHeads: THREE.InstancedMesh;
  carGroup: THREE.Group;
  colliders: WorldCollider[];
  getHouseColliders: (doorOpen: boolean) => WorldCollider[];
  update: (
    timeSec: number,
    dt: number,
    state: {
      nightAmount: number;
      rainAmount: number;
      sunAwake: boolean;
      rainbowAmount: number;
      moonVisibleAmount: number;
      moonPosition: { x: number; y: number; z: number };
      celebrationBoost: number;
      doorOpen: boolean;
      windowOpen: boolean;
      houseLightOn: boolean;
      carX: number;
      carZ: number;
      carYaw: number;
      carWheelSpin: number;
      carDriving: boolean;
      carHornFlash: number;
    }
  ) => void;
  dispose: () => void;
}

export function buildForestWorld(
  scene: THREE.Scene,
  textures: ProceduralTexturePack
): WorldEnvironment {
  const root = new THREE.Group();
  scene.add(root);

  const fog = new THREE.FogExp2(0x9bdcf5, 0.014);
  scene.fog = fog;
  scene.background = new THREE.Color(0x87ceeb);

  const hemiLight = new THREE.HemisphereLight(0xbbe9ff, 0x3f7a38, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.9);
  keyLight.position.set(12, 20, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 55;
  keyLight.shadow.camera.left = -16;
  keyLight.shadow.camera.right = 16;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -16;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // 1. Rolling 3D Meadow Terrain
  const terrainGeo = new THREE.PlaneGeometry(92, 92, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({
    map: textures.grassColor,
    roughness: 0.9,
    metalness: 0.0,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.userData.interactTag = 'ground';
  root.add(terrainMesh);

  // Winding Warm Garden Footpath across center meadow
  const pathPoints = [
    new THREE.Vector3(-8.5, 0.04, 1.8),
    new THREE.Vector3(-3.5, 0.04, 0.8),
    new THREE.Vector3(0, 0.04, 1.2),
    new THREE.Vector3(4.5, 0.04, 0.4),
    new THREE.Vector3(9.0, 0.04, -1.6),
  ];
  pathPoints.forEach((pt, idx) => {
    const next = pathPoints[idx + 1];
    const segCount = next ? 6 : 1;
    for (let s = 0; s < segCount; s++) {
      const t = s / segCount;
      const px = next ? THREE.MathUtils.lerp(pt.x, next.x, t) : pt.x;
      const pz = next ? THREE.MathUtils.lerp(pt.z, next.z, t) : pt.z;
      const pebble = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.72, 0.05, 10),
        new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.92 })
      );
      pebble.position.set(px, groundHeightAt(px, pz) + 0.02, pz);
      pebble.receiveShadow = true;
      pebble.userData.interactTag = 'ground';
      root.add(pebble);
    }
  });

  // 2. Real Wind-Swaying 3D Instanced Grass (2,400 blades)
  const grassCount = 2400;
  const grassGeo = createTaperedGrassGeometry();
  const grassUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float sway = sin(uTime * 2.1 + instanceMatrix[3][0] * 0.65 + instanceMatrix[3][2] * 0.55) * 0.16;
         transformed.x += sway * (position.y * 1.6);
         transformed.z += sway * 0.45 * (position.y * 1.6);`
      );
  };

  const grassInstanced = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grassInstanced.receiveShadow = true;
  grassInstanced.userData.interactTag = 'ground';
  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  const greenPalette = [0x3da83b, 0x52c445, 0x2f8e34, 0x6dd64f, 0x45b43c];

  let placed = 0;
  let attempts = 0;
  while (placed < grassCount && attempts < 6000) {
    attempts++;
    const angle = (attempts * 2.39996) % (Math.PI * 2);
    const radius = 1.6 + Math.sqrt((attempts % 3200) / 3200) * 23;
    const gx = Math.cos(angle) * radius + Math.sin(attempts) * 0.4;
    const gz = Math.sin(angle) * radius + Math.cos(attempts * 1.3) * 0.4;
    // Leave tiny clear patch right around central path, Rabbit Soil Home, and Car Driveway
    if (Math.abs(gz - 0.8) < 0.7 && Math.abs(gx) < 7.5) continue;
    if (gx >= -9.0 && gx <= -3.5 && gz >= -1.2 && gz <= 2.3) continue;
    if (gx >= -7.0 && gx <= -4.0 && gz >= 2.4 && gz <= 4.7) continue;

    const gy = groundHeightAt(gx, gz);
    dummy.position.set(gx, gy, gz);
    dummy.rotation.set(0, (attempts * 1.17) % (Math.PI * 2), 0);
    const s = 0.75 + ((attempts * 19) % 100) / 115;
    dummy.scale.set(s, s * (0.9 + ((attempts * 7) % 10) * 0.06), s);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(placed, dummy.matrix);

    tintColor.setHex(greenPalette[placed % greenPalette.length]);
    grassInstanced.setColorAt(placed, tintColor);
    placed++;
  }
  grassInstanced.count = placed;
  grassInstanced.instanceMatrix.needsUpdate = true;
  if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;
  root.add(grassInstanced);

  // 3. 3D Wildflowers scattered across the meadow
  const flowerCount = 120;
  const flowerHeads = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }),
    flowerCount
  );
  const flowerPalette = [0xf472b6, 0xfacc15, 0xa855f7, 0x38bdf8, 0xfb7185, 0xffffff];
  for (let i = 0; i < flowerCount; i++) {
    const a = i * 2.39996;
    const r = 3.2 + ((i * 17) % 100) * 0.16;
    let fx = Math.cos(a) * r;
    let fz = Math.sin(a) * r;
    if (fx >= -9.0 && fx <= -3.5 && fz >= -1.2 && fz <= 4.7) {
      fx = -fx;
      fz += 2.6;
    }
    dummy.position.set(fx, groundHeightAt(fx, fz) + 0.16, fz);
    dummy.rotation.set(0, a, 0);
    dummy.scale.setScalar(0.85 + (i % 4) * 0.14);
    dummy.updateMatrix();
    flowerHeads.setMatrixAt(i, dummy.matrix);
    tintColor.setHex(flowerPalette[i % flowerPalette.length]);
    flowerHeads.setColorAt(i, tintColor);
  }
  flowerHeads.instanceMatrix.needsUpdate = true;
  if (flowerHeads.instanceColor) flowerHeads.instanceColor.needsUpdate = true;
  root.add(flowerHeads);

  const colliders: WorldCollider[] = [];

  // 4. Hero Big Oak Tree + Forest Grove
  const heroOakTree = createRealTree3D(textures.barkColor, 1.38, 0, 'prop:tree');
  const heroTreeZ = -3.8;
  const heroTreeX = -6.2;
  heroOakTree.position.set(heroTreeX, groundHeightAt(heroTreeX, heroTreeZ), heroTreeZ);
  root.add(heroOakTree);
  colliders.push({
    id: 'tree-hero-oak',
    kind: 'tree',
    x: heroTreeX,
    z: heroTreeZ,
    radius: 0.95,
    height: 4.5,
  });

  const groveCoords: [number, number, number][] = [
    [-12.5, -5.5, 1.25],
    [-14.0, 2.5, 1.1],
    [-11.0, 8.2, 1.05],
    [-5.5, -10.5, 1.3],
    [1.8, -11.5, 1.2],
    [8.2, -9.2, 1.15],
    [13.5, -3.5, 1.35],
    [14.2, 4.2, 1.12],
    [10.2, 9.8, 1.0],
    [-17.5, -11.0, 1.45],
    [-2.5, -16.5, 1.4],
    [5.0, -16.0, 1.3],
    [17.5, -11.5, 1.35],
    [-16.0, 11.5, 1.2],
    [15.8, 11.5, 1.25],
    [0.0, 13.5, 1.1],
    [-8.5, 13.0, 1.18],
    [7.5, 13.2, 1.15],
  ];
  const groveTrees: THREE.Group[] = [heroOakTree];
  groveCoords.forEach(([tx, tz, ts], i) => {
    const t = createRealTree3D(textures.barkColor, ts, i + 1, 'prop:tree');
    t.position.set(tx, groundHeightAt(tx, tz), tz);
    t.rotation.y = i * 1.1;
    root.add(t);
    groveTrees.push(t);
    colliders.push({
      id: `tree-grove-${i}`,
      kind: 'tree',
      x: tx,
      z: tz,
      radius: 0.62 * ts,
      height: 4.2 * ts,
    });
  });

  // 4b. Sculpted 3D Meadow Stones & Boulders (solid physical obstacles characters cannot cross through)
  const stoneSpecs: { x: number; z: number; r: number; hScale: number; topFlat?: boolean }[] = [
    { x: -3.1, z: -1.8, r: 0.72, hScale: 0.72, topFlat: true },
    { x: 1.6, z: -2.6, r: 0.85, hScale: 0.9, topFlat: false },
    { x: -1.2, z: 5.5, r: 0.68, hScale: 0.58, topFlat: true },
    { x: 4.4, z: 3.6, r: 0.76, hScale: 0.64, topFlat: true },
    { x: -8.9, z: 3.7, r: 0.82, hScale: 0.85, topFlat: false },
    { x: 7.0, z: -2.1, r: 0.9, hScale: 0.95, topFlat: false },
    { x: -0.2, z: -5.4, r: 0.95, hScale: 0.92, topFlat: false },
  ];
  stoneSpecs.forEach((st, idx) => {
    const stoneMesh = createStone3D(textures.rockColor, st.r, st.hScale, idx);
    stoneMesh.position.set(st.x, groundHeightAt(st.x, st.z), st.z);
    root.add(stoneMesh);
    colliders.push({
      id: `stone-${idx}`,
      kind: 'stone',
      x: st.x,
      z: st.z,
      radius: st.r * 1.02,
      height: st.r * st.hScale * 1.18,
      topFlat: st.topFlat,
    });
  });

  // 4c. Rabbit Soil Burrow Home (Separate Parents' Room + Children's Room + Washbasin + Window + Door)
  const rabbitHome = createRabbitBurrowHome3D(textures.barkColor, textures.rockColor, textures.grassColor);
  rabbitHome.group.position.set(
    RABBIT_HOME_POS.x,
    groundHeightAt(RABBIT_HOME_POS.x, RABBIT_HOME_POS.z),
    RABBIT_HOME_POS.z
  );
  root.add(rabbitHome.group);

  const getHouseColliders = (doorOpen: boolean): WorldCollider[] => {
    const baseWalls: WorldCollider[] = [
      // Back soil wall
      { id: 'home-back-1', kind: 'prop', x: -8.2, z: -0.65, radius: 0.6, height: 2.5 },
      { id: 'home-back-2', kind: 'prop', x: -7.0, z: -0.65, radius: 0.6, height: 2.5 },
      { id: 'home-back-3', kind: 'prop', x: -5.6, z: -0.65, radius: 0.6, height: 2.5 },
      { id: 'home-back-4', kind: 'prop', x: -4.4, z: -0.65, radius: 0.6, height: 2.5 },
      // Left soil wall
      { id: 'home-left-1', kind: 'prop', x: -8.65, z: 0.25, radius: 0.55, height: 2.5 },
      { id: 'home-left-2', kind: 'prop', x: -8.65, z: 1.25, radius: 0.55, height: 2.5 },
      // Center divider wall separating Parents' Room and Children's Room (front passage at z ~ 1.2 stays open)
      { id: 'home-divider', kind: 'prop', x: -6.2, z: 0.1, radius: 0.42, height: 2.2 },
      // Right wall window section & front post (generous doorway corridor at z ~ 0.85..1.25 when open)
      { id: 'home-right-win', kind: 'prop', x: -3.82, z: -0.2, radius: 0.35, height: 2.4 },
      { id: 'home-right-front', kind: 'prop', x: -3.82, z: 2.02, radius: 0.28, height: 2.4 },
    ];
    if (!doorOpen) {
      baseWalls.push({
        id: 'home-door-closed',
        kind: 'prop',
        x: -3.82,
        z: 1.15,
        radius: 0.46,
        height: 2.2,
      });
    }
    return baseWalls;
  };

  // 4d. Rabbit Family Bunny-Carrot Convertible Car parked on the burrow driveway
  const familyCar = createFamilyBunnyCar3D();
  familyCar.group.position.set(
    FAMILY_CAR_HOME.x,
    groundHeightAt(FAMILY_CAR_HOME.x, FAMILY_CAR_HOME.z),
    FAMILY_CAR_HOME.z
  );
  familyCar.group.rotation.y = FAMILY_CAR_HOME.yaw;
  root.add(familyCar.group);

  // 5. Big 3D Mountain (North-East background, crucial for Episode 2 Scene 5 Moon Reveal!)
  const mountainGroup = new THREE.Group();
  mountainGroup.position.set(8.5, groundHeightAt(8.5, -19.5) - 0.5, -19.5);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    color: 0x52607a,
    roughness: 0.9,
    flatShading: true,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.65,
    flatShading: true,
  });

  const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(7.8, 11.5, 9), stoneMat);
  mainPeak.position.y = 5.4;
  mainPeak.castShadow = true;
  mainPeak.receiveShadow = true;
  mountainGroup.add(mainPeak);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(2.85, 4.1, 9), snowMat);
  snowCap.position.y = 9.25;
  mountainGroup.add(snowCap);

  const sidePeakL = new THREE.Mesh(new THREE.ConeGeometry(5.2, 7.6, 8), stoneMat);
  sidePeakL.position.set(-5.2, 3.6, 1.2);
  const sidePeakR = new THREE.Mesh(new THREE.ConeGeometry(4.8, 6.8, 8), stoneMat);
  sidePeakR.position.set(5.1, 3.2, 1.5);
  mountainGroup.add(sidePeakL, sidePeakR);

  mountainGroup.userData.interactTag = 'prop:mountain';
  mountainGroup.traverse((c) => {
    c.userData.interactTag = 'prop:mountain';
  });
  root.add(mountainGroup);

  // 6. Sun (Daytime Sky)
  const sunGroup = new THREE.Group();
  sunGroup.position.set(-8.5, 11.5, -16);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 18), sunMat);
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunHalo.scale.set(7.5, 7.5, 1);
  sunGroup.add(sunSphere, sunHalo);
  sunGroup.userData.interactTag = 'prop:sun';
  sunSphere.userData.interactTag = 'prop:sun';
  sunHalo.userData.interactTag = 'prop:sun';
  root.add(sunGroup);

  // 7. Glowing Full Moon (Night Sky & Episode 2 Reveal!)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(8.5, 10.5, -24.5);
  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0.9,
      roughness: 0.4,
    })
  );
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(9.5, 9.5, 1);
  moonGroup.add(moonSphere, moonHalo);
  moonGroup.userData.interactTag = 'prop:moon';
  moonSphere.userData.interactTag = 'prop:moon';
  moonHalo.userData.interactTag = 'prop:moon';
  root.add(moonGroup);

  // 8. 3D Sky Stars (260 twinkling stars)
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = 0.25 + ((i * 37) % 100) * 0.011;
    const r = 36 + (i % 7);
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    starPos[i * 3 + 1] = 6 + Math.cos(phi) * 24;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r - 6;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starsMat = new THREE.PointsMaterial({
    map: textures.glowSprite,
    color: 0xfef9c3,
    size: 0.72,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starsPoints = new THREE.Points(starGeo, starsMat);
  root.add(starsPoints);

  // 9. Ambient Night Forest Fireflies (42 glowing sprites)
  const firefliesGroup = new THREE.Group();
  const fireflySprites: { sprite: THREE.Sprite; baseX: number; baseY: number; baseZ: number; phase: number }[] = [];
  for (let i = 0; i < 42; i++) {
    const mat = new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: i % 3 === 0 ? 0xa3e635 : 0xfef08a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    const bx = Math.cos(i * 1.9) * (3 + (i % 11));
    const bz = Math.sin(i * 1.9) * (3 + (i % 10));
    const by = groundHeightAt(bx, bz) + 0.7 + (i % 5) * 0.45;
    sp.position.set(bx, by, bz);
    sp.scale.set(0.38, 0.38, 1);
    firefliesGroup.add(sp);
    fireflySprites.push({ sprite: sp, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.85 });
  }
  root.add(firefliesGroup);

  // 10. 3D Rainbow Arch
  const rainbowGroup = new THREE.Group();
  rainbowGroup.position.set(0, 0.5, -14.5);
  const rbColors = [0xff595e, 0xff924c, 0xfacc15, 0x22c55e, 0x38bdf8, 0x6366f1, 0xa855f7];
  const rbMats: THREE.MeshBasicMaterial[] = [];
  rbColors.forEach((col, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.8,
    });
    rbMats.push(mat);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(13.2 - i * 0.42, 0.21, 8, 48, Math.PI),
      mat
    );
    rainbowGroup.add(arc);
  });
  root.add(rainbowGroup);

  // 11. 3D Rain Cloud + 160 Falling Raindrops
  const rainCloudGroup = new THREE.Group();
  rainCloudGroup.position.set(0, 7.6, -1.5);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.85,
  });
  [
    [-1.8, 0, 0, 1.3],
    [-0.6, 0.45, 0.2, 1.55],
    [0.8, 0.35, -0.1, 1.48],
    [2.0, -0.05, 0.1, 1.25],
  ].forEach(([cx, cy, cz, cr]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 14, 12), cloudMat);
    puff.position.set(cx, cy, cz);
    rainCloudGroup.add(puff);
  });
  rainCloudGroup.userData.interactTag = 'prop:raincloud';
  rainCloudGroup.traverse((c) => {
    c.userData.interactTag = 'prop:raincloud';
  });
  root.add(rainCloudGroup);

  const rainCount = 160;
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0,
  });
  const rainDropsMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5),
    rainMat,
    rainCount
  );
  const rainSeeds: { x: number; y: number; z: number; speed: number }[] = [];
  for (let i = 0; i < rainCount; i++) {
    rainSeeds.push({
      x: ((i * 19) % 100) * 0.14 - 7,
      y: (i % 16) * 0.55,
      z: ((i * 29) % 100) * 0.08 - 4.5,
      speed: 7.5 + (i % 5) * 1.1,
    });
  }
  root.add(rainDropsMesh);

  // Scratch colors for smooth zero-allocation lerp
  const daySky = new THREE.Color(0x87ceeb);
  const nightSky = new THREE.Color(0x0b1633);
  const stormSky = new THREE.Color(0x475569);
  const targetSky = new THREE.Color();

  const dayHemiSky = new THREE.Color(0xbbe9ff);
  const nightHemiSky = new THREE.Color(0x4361aa);
  const dayHemiGround = new THREE.Color(0x49843f);
  const nightHemiGround = new THREE.Color(0x142622);

  const dayKeyColor = new THREE.Color(0xfff4d6);
  const nightKeyColor = new THREE.Color(0xbfdbfe);

  const update = (
    timeSec: number,
    dt: number,
    state: {
      nightAmount: number;
      rainAmount: number;
      sunAwake: boolean;
      rainbowAmount: number;
      moonVisibleAmount: number;
      moonPosition: { x: number; y: number; z: number };
      celebrationBoost: number;
      doorOpen: boolean;
      windowOpen: boolean;
      houseLightOn: boolean;
      carX: number;
      carZ: number;
      carYaw: number;
      carWheelSpin: number;
      carDriving: boolean;
      carHornFlash: number;
    }
  ) => {
    grassUniforms.uTime.value = timeSec;

    // Gentle living breeze sway on every 3D tree canopy
    for (let i = 0; i < groveTrees.length; i++) {
      const crown = groveTrees[i].userData.crownGroup as THREE.Group | undefined;
      if (crown) {
        crown.rotation.z = Math.sin(timeSec * 1.15 + i * 0.8) * 0.025;
        crown.rotation.x = Math.cos(timeSec * 0.9 + i * 0.6) * 0.018;
      }
    }

    // Animate Rabbit Family Bunny-Carrot Car position, rolling wheels, and headlights
    familyCar.group.position.set(state.carX, groundHeightAt(state.carX, state.carZ), state.carZ);
    familyCar.group.rotation.y = state.carYaw;
    familyCar.bodyGroup.position.y = state.carDriving ? Math.abs(Math.sin(timeSec * 11)) * 0.045 : 0;
    familyCar.bodyGroup.rotation.z = state.carDriving ? Math.sin(timeSec * 5.5) * 0.035 : 0;
    familyCar.wheels.forEach((w) => {
      w.rotation.x = state.carWheelSpin;
    });
    familyCar.headlightMat.emissiveIntensity =
      state.carHornFlash > 0 ? 2.1 : state.carDriving ? 1.35 : 0.65 + state.nightAmount * 0.85;

    // Smoothly animate Rabbit Soil Home Door, Window Shutters & Warm Room Lights
    const targetDoorYaw = state.doorOpen ? -1.65 : 0;
    rabbitHome.doorPivot.rotation.y = THREE.MathUtils.lerp(
      rabbitHome.doorPivot.rotation.y,
      targetDoorYaw,
      Math.min(1, dt * 7)
    );
    const targetShutterAngle = state.windowOpen ? 2.1 : 0;
    rabbitHome.shutterGroups.forEach((sg) => {
      sg.left.rotation.y = THREE.MathUtils.lerp(sg.left.rotation.y, -targetShutterAngle, Math.min(1, dt * 7));
      sg.right.rotation.y = THREE.MathUtils.lerp(sg.right.rotation.y, targetShutterAngle, Math.min(1, dt * 7));
    });
    const lightPower = state.houseLightOn ? (1.2 + state.nightAmount * 0.9) : 0.12;
    rabbitHome.houseLights.forEach((l) => {
      l.intensity = THREE.MathUtils.lerp(l.intensity, lightPower, Math.min(1, dt * 6));
    });
    rabbitHome.windowGlassMats.forEach((m) => {
      m.emissiveIntensity = state.houseLightOn ? (state.windowOpen ? 1.15 : 0.72) : 0.1;
    });

    // Sky & Fog blend
    targetSky.copy(daySky).lerp(nightSky, state.nightAmount).lerp(stormSky, state.rainAmount * 0.72);
    (scene.background as THREE.Color).lerp(targetSky, Math.min(1, dt * 4));
    fog.color.copy(scene.background as THREE.Color);
    fog.density = THREE.MathUtils.lerp(0.013, 0.019, Math.max(state.nightAmount, state.rainAmount));

    // Lighting blend
    hemiLight.color.copy(dayHemiSky).lerp(nightHemiSky, state.nightAmount);
    hemiLight.groundColor.copy(dayHemiGround).lerp(nightHemiGround, state.nightAmount);
    hemiLight.intensity = THREE.MathUtils.lerp(1.12, 0.78, state.nightAmount) - state.rainAmount * 0.25;

    keyLight.color.copy(dayKeyColor).lerp(nightKeyColor, state.nightAmount);
    keyLight.intensity = THREE.MathUtils.lerp(1.95, 1.05, state.nightAmount) - state.rainAmount * 0.5;

    // Sun visibility & awake bounce
    const sunVis = Math.max(0, 1 - state.nightAmount * 1.25 - state.rainAmount * 0.7);
    sunGroup.visible = sunVis > 0.02;
    sunGroup.position.y = THREE.MathUtils.lerp(6.8, 11.8, state.sunAwake ? 1 : 0.2) + Math.sin(timeSec * 1.6) * 0.25;
    sunHalo.material.opacity = sunVis * (state.sunAwake ? 0.92 : 0.4);

    // Moon visibility & position (behind mountain reveal!)
    moonGroup.visible = state.moonVisibleAmount > 0.02 && state.nightAmount > 0.2;
    moonGroup.position.set(
      state.moonPosition.x,
      state.moonPosition.y + Math.sin(timeSec * 1.1) * 0.18,
      state.moonPosition.z
    );
    moonHalo.material.opacity = state.moonVisibleAmount * 0.85;

    // Stars & Ambient Night Fireflies
    starsMat.opacity = Math.max(0, state.nightAmount * (0.72 + Math.sin(timeSec * 2.4) * 0.22));
    starsPoints.rotation.y = timeSec * 0.012;

    firefliesGroup.visible = state.nightAmount > 0.18;
    if (firefliesGroup.visible) {
      for (let i = 0; i < fireflySprites.length; i++) {
        const f = fireflySprites[i];
        f.sprite.position.x = f.baseX + Math.sin(timeSec * 0.9 + f.phase) * 0.75;
        f.sprite.position.y = f.baseY + Math.sin(timeSec * 1.5 + f.phase * 1.4) * 0.35;
        f.sprite.position.z = f.baseZ + Math.cos(timeSec * 0.8 + f.phase) * 0.75;
        f.sprite.material.opacity =
          state.nightAmount * (0.35 + 0.6 * (0.5 + 0.5 * Math.sin(timeSec * 3.1 + f.phase)));
      }
    }

    // Rainbow arch
    rainbowGroup.visible = state.rainbowAmount > 0.02;
    if (rainbowGroup.visible) {
      const rbOp = state.rainbowAmount * (0.72 + state.celebrationBoost * 0.2);
      for (let i = 0; i < rbMats.length; i++) {
        rbMats[i].opacity = rbOp;
      }
    }

    // Rain cloud & falling raindrops
    rainCloudGroup.visible = state.rainAmount > 0.05;
    rainDropsMesh.visible = state.rainAmount > 0.05;
    if (rainDropsMesh.visible) {
      rainCloudGroup.position.x = Math.sin(timeSec * 0.7) * 0.6;
      rainMat.opacity = state.rainAmount * 0.72;
      for (let i = 0; i < rainSeeds.length; i++) {
        const rs = rainSeeds[i];
        rs.y -= rs.speed * dt;
        if (rs.y < 0) rs.y = 7.6;
        dummy.position.set(rs.x, rs.y, rs.z);
        dummy.rotation.set(0, 0, -0.08);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rainDropsMesh.setMatrixAt(i, dummy.matrix);
      }
      rainDropsMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });
  };

  return {
    root,
    hemiLight,
    keyLight,
    fog,
    sunGroup,
    moonGroup,
    rainbowGroup,
    rainCloudGroup,
    rainDropsMesh,
    starsPoints,
    starsMat,
    firefliesGroup,
    heroOakTree,
    mountainGroup,
    flowerHeads,
    carGroup: familyCar.group,
    colliders,
    getHouseColliders,
    update,
    dispose,
  };
}
