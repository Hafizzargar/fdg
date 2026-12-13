import * as THREE from 'three';

export interface ArticulatedCharacterRig {
  root: THREE.Group;
  body: THREE.Group;
  head?: THREE.Group;
  earL?: THREE.Object3D;
  earR?: THREE.Object3D;
  armL?: THREE.Object3D;
  armR?: THREE.Object3D;
  legL?: THREE.Object3D;
  legR?: THREE.Object3D;
  tail?: THREE.Object3D;
  wingL?: THREE.Object3D;
  wingR?: THREE.Object3D;
  browL?: THREE.Object3D;
  browR?: THREE.Object3D;
  eyelidL?: THREE.Object3D;
  eyelidR?: THREE.Object3D;
  mouth?: THREE.Object3D;
  emoteHeart?: THREE.Object3D;
  emoteNote?: THREE.Object3D;
  emoteTear?: THREE.Object3D;
  emoteSpeech?: THREE.Object3D;
  speakerRing?: THREE.Object3D;
  shadow: THREE.Mesh;
  heldCarrot?: THREE.Object3D;
  heldPiece?: THREE.Object3D;
  segments?: THREE.Object3D[];
}

function tagTree(root: THREE.Object3D, interactTag: string): void {
  root.userData.interactTag = interactTag;
  root.traverse((child) => {
    child.userData.interactTag = interactTag;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function createContactShadow(shadowTex: THREE.Texture, radius = 0.85): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  mesh.renderOrder = 2;
  return mesh;
}

function createSpeakerRing(radius = 0.85): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.88, radius * 1.12, 28), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.055;
  mesh.visible = false;
  mesh.renderOrder = 3;
  return mesh;
}

interface FacialRigParts {
  browL: THREE.Object3D;
  browR: THREE.Object3D;
  eyelidL: THREE.Object3D;
  eyelidR: THREE.Object3D;
  mouth: THREE.Object3D;
  emoteHeart: THREE.Object3D;
  emoteNote: THREE.Object3D;
  emoteTear: THREE.Object3D;
  emoteSpeech: THREE.Object3D;
}

function createEmoteSet(head: THREE.Group, topY: number): {
  emoteHeart: THREE.Object3D;
  emoteNote: THREE.Object3D;
  emoteTear: THREE.Object3D;
  emoteSpeech: THREE.Object3D;
} {
  // 3D Floating Pink Heart
  const emoteHeart = new THREE.Group();
  emoteHeart.position.set(0, topY, 0);
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const hL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), heartMat);
  hL.position.set(-0.075, 0.06, 0);
  const hR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), heartMat);
  hR.position.set(0.075, 0.06, 0);
  const hTip = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.2, 8), heartMat);
  hTip.rotation.z = Math.PI;
  hTip.position.set(0, -0.05, 0);
  emoteHeart.add(hL, hR, hTip);
  emoteHeart.visible = false;
  head.add(emoteHeart);

  // 3D Floating Musical Note
  const emoteNote = new THREE.Group();
  emoteNote.position.set(0.28, topY, 0.1);
  const noteMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });
  const noteHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), noteMat);
  noteHead.scale.set(1.25, 0.9, 0.8);
  const noteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 6), noteMat);
  noteStem.position.set(0.08, 0.13, 0);
  const noteFlag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.04), noteMat);
  noteFlag.position.set(0.13, 0.24, 0);
  noteFlag.rotation.z = -0.35;
  emoteNote.add(noteHead, noteStem, noteFlag);
  emoteNote.visible = false;
  head.add(emoteNote);

  // 3D Blue Sad Tear Drop
  const emoteTear = new THREE.Group();
  emoteTear.position.set(-0.22, -0.05, 0.42);
  const tearMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });
  const tear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 8), tearMat);
  emoteTear.add(tear);
  emoteTear.visible = false;
  head.add(emoteTear);

  // 3D Active Speaker Speech Bubble Badge (only shown on the ONE character currently speaking!)
  const emoteSpeech = new THREE.Group();
  emoteSpeech.position.set(0, topY + 0.18, 0.05);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf7,
    emissive: 0xfef08a,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const bubble = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.28, 6, 12), bubbleMat);
  bubble.rotation.z = Math.PI / 2;
  bubble.scale.set(1, 1, 0.55);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 6), bubbleMat);
  tail.rotation.z = Math.PI;
  tail.position.set(-0.08, -0.18, 0);
  emoteSpeech.add(bubble, tail);
  [-0.12, 0, 0.12].forEach((dx) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), dotMat);
    dot.position.set(dx, 0, 0.095);
    emoteSpeech.add(dot);
  });
  emoteSpeech.visible = false;
  head.add(emoteSpeech);

  return { emoteHeart, emoteNote, emoteTear, emoteSpeech };
}

function addExpressiveFace(
  head: THREE.Group,
  eyeColorHex: number,
  browColorHex: number,
  lidColorHex: number,
  spacingX: number,
  y: number,
  z: number,
  size = 0.075,
  eyelashes = false,
  addMouth = true,
  emoteTopY = 0.85
): FacialRigParts {
  const eyeMat = new THREE.MeshStandardMaterial({
    color: eyeColorHex,
    roughness: 0.14,
    metalness: 0.05,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.1,
  });
  const specMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.7 });
  const browMat = new THREE.MeshStandardMaterial({ color: browColorHex, roughness: 0.55 });
  const lidMat = new THREE.MeshStandardMaterial({ color: lidColorHex, roughness: 0.72 });

  const eyelids: THREE.Object3D[] = [];
  const brows: THREE.Object3D[] = [];

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 14), eyeMat);
    eye.position.set(side * spacingX, y, z);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(size * 0.62, 12, 12), pupilMat);
    pupil.position.set(side * spacingX, y, z + size * 0.45);
    head.add(pupil);

    const spec = new THREE.Mesh(new THREE.SphereGeometry(size * 0.28, 8, 8), specMat);
    spec.position.set(side * spacingX + size * 0.25, y + size * 0.28, z + size * 0.85);
    head.add(spec);

    // Animated Eyelid cap for natural blinking & squinting
    const lidPivot = new THREE.Group();
    lidPivot.position.set(side * spacingX, y + size * 0.12, z + size * 0.1);
    const lidCap = new THREE.Mesh(
      new THREE.SphereGeometry(size * 1.12, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      lidMat
    );
    lidCap.rotation.x = -0.35;
    lidPivot.add(lidCap);
    lidPivot.scale.set(1, 0.08, 1);
    head.add(lidPivot);
    eyelids.push(lidPivot);

    // Expressive Eyebrow
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(size * 0.24, size * 1.15, 4, 8),
      browMat
    );
    brow.rotation.z = Math.PI / 2;
    brow.position.set(side * spacingX, y + size * 1.48, z + size * 0.42);
    head.add(brow);
    brows.push(brow);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(size * 0.95, 10, 10), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.5);
    cheek.position.set(side * (spacingX + 0.14), y - 0.13, z - 0.04);
    head.add(cheek);

    if (eyelashes) {
      const lashMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
      const lash = new THREE.Mesh(new THREE.BoxGeometry(size * 1.1, 0.025, 0.03), lashMat);
      lash.position.set(side * (spacingX + 0.03), y + size * 0.9, z + 0.03);
      lash.rotation.z = side * -0.28;
      head.add(lash);
    }
  });

  // Animated 3D Mouth (or bill pivot)
  const mouth = new THREE.Group();
  mouth.position.set(0, y - 0.2, z + 0.05);
  if (addMouth) {
    const mouthMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.024, 8, 14, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.4 })
    );
    mouthMesh.rotation.z = Math.PI;
    mouth.add(mouthMesh);
  }
  head.add(mouth);

  const emotes = createEmoteSet(head, emoteTopY);

  return {
    browL: brows[0],
    browR: brows[1],
    eyelidL: eyelids[0],
    eyelidR: eyelids[1],
    mouth,
    ...emotes,
  };
}

// 1. Heroine Girl Rabbit Bobo
export function createBobo3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.85);
  const speakerRing = createSpeakerRing(0.95);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.75 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.65 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 });
  const bowMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.4 });

  const legGeo = new THREE.CapsuleGeometry(0.14, 0.22, 6, 10);
  const legL = new THREE.Group();
  legL.position.set(-0.22, 0.28, 0);
  const legLMesh = new THREE.Mesh(legGeo, furMat);
  legLMesh.position.y = -0.1;
  legL.add(legLMesh);
  body.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.22, 0.28, 0);
  const legRMesh = new THREE.Mesh(legGeo, furMat);
  legRMesh.position.y = -0.1;
  legR.add(legRMesh);
  body.add(legR);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 16), furMat);
  torso.scale.set(0.95, 1.12, 0.9);
  torso.position.y = 0.72;
  body.add(torso);

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.54, 0.36, 18), tunicMat);
  skirt.position.y = 0.58;
  body.add(skirt);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), furMat);
  tail.position.set(0, 0.56, -0.45);
  body.add(tail);

  const armGeo = new THREE.CapsuleGeometry(0.11, 0.24, 6, 10);
  const armL = new THREE.Group();
  armL.position.set(-0.46, 0.9, 0.05);
  const armLMesh = new THREE.Mesh(armGeo, furMat);
  armLMesh.position.y = -0.14;
  armL.add(armLMesh);
  body.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.46, 0.9, 0.05);
  const armRMesh = new THREE.Mesh(armGeo, furMat);
  armRMesh.position.y = -0.14;
  armR.add(armRMesh);
  body.add(armR);

  const head = new THREE.Group();
  head.position.y = 1.4;
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.43, 20, 18), furMat);
  skull.scale.set(1.06, 0.96, 0.98);
  head.add(skull);

  const face = addExpressiveFace(head, 0x2563eb, 0x9d174d, 0xfffdf8, 0.17, 0.06, 0.36, 0.078, true, true, 1.05);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), noseMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.04, 0.42);
  head.add(nose);

  const makeEar = (side: -1 | 1) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.2, 0.36, -0.03);
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.44, 6, 12), furMat);
    outer.position.y = 0.28;
    earPivot.add(outer);
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.32, 6, 10), innerEarMat);
    inner.position.set(0, 0.26, 0.06);
    earPivot.add(inner);
    earPivot.rotation.z = side * -0.14;
    return earPivot;
  };
  const earL = makeEar(-1);
  const earR = makeEar(1);
  head.add(earL, earR);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(-0.22, 0.42, 0.14);
  const bowWingL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 8), bowMat);
  bowWingL.rotation.z = Math.PI / 2;
  bowWingL.position.x = -0.09;
  const bowWingR = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 8), bowMat);
  bowWingR.rotation.z = -Math.PI / 2;
  bowWingR.position.x = 0.09;
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), bowMat);
  bowGroup.add(bowWingL, bowWingR, bowKnot);
  head.add(bowGroup);

  const heldCarrot = createRainbowCarrotMesh(0.65);
  heldCarrot.position.set(0.38, 0.86, 0.34);
  heldCarrot.rotation.z = -0.45;
  heldCarrot.visible = false;
  body.add(heldCarrot);

  const heldPiece = createCarrotPieceMesh(0.75);
  heldPiece.position.set(0.34, 0.82, 0.35);
  heldPiece.visible = false;
  body.add(heldPiece);

  tagTree(root, 'char:bobo');
  return {
    root,
    body,
    head,
    earL,
    earR,
    armL,
    armR,
    legL,
    legR,
    tail,
    ...face,
    speakerRing,
    shadow,
    heldCarrot,
    heldPiece,
  };
}

// 2. Ducky the Duck
export function createDucky3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.72);
  const speakerRing = createSpeakerRing(0.82);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.26), orangeMat);
  legL.position.set(-0.18, 0.04, 0.05);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.26), orangeMat);
  legR.position.set(0.18, 0.04, 0.05);
  body.add(legL, legR);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 16), yellowMat);
  torso.scale.set(1.0, 0.92, 1.12);
  torso.position.y = 0.48;
  body.add(torso);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.84;
  body.add(scarf);

  const wingGeo = new THREE.SphereGeometry(0.22, 12, 10);
  const wingL = new THREE.Group();
  wingL.position.set(-0.38, 0.56, 0);
  const wingLMesh = new THREE.Mesh(wingGeo, yellowMat);
  wingLMesh.scale.set(0.45, 0.9, 1.2);
  wingLMesh.position.x = -0.06;
  wingL.add(wingLMesh);
  body.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.38, 0.56, 0);
  const wingRMesh = new THREE.Mesh(wingGeo, yellowMat);
  wingRMesh.scale.set(0.45, 0.9, 1.2);
  wingRMesh.position.x = 0.06;
  wingR.add(wingRMesh);
  body.add(wingR);

  const head = new THREE.Group();
  head.position.y = 1.06;
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 16), yellowMat);
  head.add(skull);

  const billTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), orangeMat);
  billTop.scale.set(1.25, 0.42, 1.45);
  billTop.position.set(0, -0.04, 0.34);
  head.add(billTop);

  // Lower jaw/bill opens when Ducky says "Doo doo!"
  const billBottom = new THREE.Group();
  billBottom.position.set(0, -0.08, 0.24);
  const jawMesh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), orangeMat);
  jawMesh.scale.set(1.15, 0.32, 1.3);
  jawMesh.position.set(0, 0, 0.1);
  billBottom.add(jawMesh);
  head.add(billBottom);

  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), yellowMat);
  tuft.position.set(0, 0.36, 0);
  tuft.rotation.z = 0.2;
  head.add(tuft);

  const face = addExpressiveFace(head, 0x0f172a, 0xb45309, 0xfacc15, 0.14, 0.07, 0.27, 0.065, false, false, 0.72);

  const heldPiece = createCarrotPieceMesh(0.68);
  heldPiece.position.set(0.32, 0.62, 0.3);
  heldPiece.visible = false;
  body.add(heldPiece);

  tagTree(root, 'char:ducky');
  return {
    root,
    body,
    head,
    wingL,
    wingR,
    legL,
    legR,
    ...face,
    mouth: billBottom,
    speakerRing,
    shadow,
    heldPiece,
  };
}

// 3. Bumpy the Bear
export function createBumpy3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 1.05);
  const speakerRing = createSpeakerRing(1.12);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: 0x9a5828, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.7 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.35 });

  const legGeo = new THREE.CapsuleGeometry(0.19, 0.24, 6, 10);
  const legL = new THREE.Group();
  legL.position.set(-0.28, 0.32, 0);
  const legLMesh = new THREE.Mesh(legGeo, furMat);
  legLMesh.position.y = -0.1;
  legL.add(legLMesh);

  const legR = new THREE.Group();
  legR.position.set(0.28, 0.32, 0);
  const legRMesh = new THREE.Mesh(legGeo, furMat);
  legRMesh.position.y = -0.1;
  legR.add(legRMesh);
  body.add(legL, legR);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 16), furMat);
  torso.scale.set(1.05, 1.08, 0.95);
  torso.position.y = 0.88;
  body.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), bellyMat);
  belly.scale.set(0.95, 1.0, 0.55);
  belly.position.set(0, 0.84, 0.36);
  body.add(belly);

  const armGeo = new THREE.CapsuleGeometry(0.16, 0.3, 6, 10);
  const armL = new THREE.Group();
  armL.position.set(-0.62, 1.08, 0.05);
  const armLMesh = new THREE.Mesh(armGeo, furMat);
  armLMesh.position.y = -0.16;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.62, 1.08, 0.05);
  const armRMesh = new THREE.Mesh(armGeo, furMat);
  armRMesh.position.y = -0.16;
  armR.add(armRMesh);
  body.add(armL, armR);

  const head = new THREE.Group();
  head.position.y = 1.72;
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 18), furMat);
  head.add(skull);

  const earGeo = new THREE.SphereGeometry(0.17, 12, 12);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.36, 0.36, 0);
  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.36, 0.36, 0);
  head.add(earL, earR);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), snoutMat);
  snout.scale.set(1.15, 0.85, 0.9);
  snout.position.set(0, -0.08, 0.38);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), noseMat);
  nose.scale.set(1.2, 0.8, 0.8);
  nose.position.set(0, -0.02, 0.54);
  head.add(nose);

  const face = addExpressiveFace(head, 0x1e293b, 0x451a03, 0x9a5828, 0.18, 0.1, 0.4, 0.072, false, true, 0.88);
  face.mouth.position.set(0, -0.15, 0.5);

  const heldPiece = createCarrotPieceMesh(0.75);
  heldPiece.position.set(0.48, 1.02, 0.45);
  heldPiece.visible = false;
  body.add(heldPiece);

  tagTree(root, 'char:bumpy');
  return { root, body, head, armL, armR, legL, legR, ...face, speakerRing, shadow, heldPiece };
}

// 4. Papa & Mama Rabbits
export function createParentRabbit3D(
  role: 'papa' | 'mama',
  shadowTex: THREE.Texture
): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.92);
  const speakerRing = createSpeakerRing(1.0);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const isPapa = role === 'papa';
  const furMat = new THREE.MeshStandardMaterial({
    color: isPapa ? 0xf8fafc : 0xfff5f7,
    roughness: 0.72,
  });
  const outfitMat = new THREE.MeshStandardMaterial({
    color: isPapa ? 0x2563eb : 0xec4899,
    roughness: 0.55,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isPapa ? 0xef4444 : 0xfbbf24,
    roughness: 0.4,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.65 });

  const legGeo = new THREE.CapsuleGeometry(0.15, 0.25, 6, 10);
  const legL = new THREE.Group();
  legL.position.set(-0.22, 0.3, 0);
  const legLMesh = new THREE.Mesh(legGeo, furMat);
  legLMesh.position.y = -0.1;
  legL.add(legLMesh);

  const legR = new THREE.Group();
  legR.position.set(0.22, 0.3, 0);
  const legRMesh = new THREE.Mesh(legGeo, furMat);
  legRMesh.position.y = -0.1;
  legR.add(legRMesh);
  body.add(legL, legR);

  const torso = new THREE.Mesh(
    isPapa ? new THREE.CapsuleGeometry(0.42, 0.34, 8, 14) : new THREE.CylinderGeometry(0.32, 0.58, 0.82, 18),
    outfitMat
  );
  torso.position.y = 0.84;
  body.add(torso);

  if (isPapa) {
    const tie = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
    tie.scale.set(1.4, 0.7, 0.6);
    tie.position.set(0, 1.18, 0.4);
    body.add(tie);
  }

  const armGeo = new THREE.CapsuleGeometry(0.12, 0.28, 6, 10);
  const armL = new THREE.Group();
  armL.position.set(-0.5, 1.06, 0.05);
  const armLMesh = new THREE.Mesh(armGeo, furMat);
  armLMesh.position.y = -0.16;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.5, 1.06, 0.05);
  const armRMesh = new THREE.Mesh(armGeo, furMat);
  armRMesh.position.y = -0.16;
  armR.add(armRMesh);
  body.add(armL, armR);

  const head = new THREE.Group();
  head.position.y = 1.62;
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 16), furMat);
  head.add(skull);

  const face = addExpressiveFace(
    head,
    isPapa ? 0x1e3a8a : 0x7c3aed,
    isPapa ? 0x1e293b : 0x9d174d,
    isPapa ? 0xf8fafc : 0xfff5f7,
    0.16,
    0.06,
    0.37,
    0.072,
    !isPapa,
    true,
    1.1
  );

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
  nose.position.set(0, -0.04, 0.42);
  head.add(nose);

  const makeEar = (side: -1 | 1) => {
    const e = new THREE.Group();
    e.position.set(side * 0.2, 0.38, -0.02);
    const out = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 6, 10), furMat);
    out.position.y = 0.28;
    const inn = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.34, 6, 8), innerEarMat);
    inn.position.set(0, 0.26, 0.06);
    e.add(out, inn);
    e.rotation.z = side * -0.12;
    return e;
  };
  const earL = makeEar(-1);
  const earR = makeEar(1);
  head.add(earL, earR);

  if (!isPapa) {
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), accentMat);
    flower.position.set(0.24, 0.42, 0.18);
    head.add(flower);
  }

  tagTree(root, `char:${role}`);
  return { root, body, head, earL, earR, armL, armR, legL, legR, ...face, speakerRing, shadow };
}

// 5. Woman Snake Villain
export function createWomanSnake3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 1.15);
  const speakerRing = createSpeakerRing(1.18);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const scaleMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.42, metalness: 0.1 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.48 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.45 });

  const segments: THREE.Object3D[] = [];
  for (let i = 0; i < 8; i++) {
    const radius = 0.34 - i * 0.03;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 12), i % 2 === 0 ? scaleMat : stripeMat);
    const height = i < 2 ? 0.85 - i * 0.25 : 0.26;
    seg.position.set(Math.sin(i * 0.9) * 0.28, height, -i * 0.36);
    body.add(seg);
    segments.push(seg);
  }

  const head = new THREE.Group();
  head.position.set(0, 1.25, 0.25);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 14), scaleMat);
  skull.scale.set(1.15, 0.9, 1.1);
  head.add(skull);

  const face = addExpressiveFace(head, 0xfacc15, 0x3b0764, 0x7e22ce, 0.18, 0.08, 0.33, 0.075, true, true, 0.8);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.16, 6), crownMat);
  crown.position.set(0, 0.4, 0.02);
  head.add(crown);

  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.28), tongueMat);
  tongue.position.set(0, -0.08, 0.52);
  head.add(tongue);

  tagTree(root, 'char:snake');
  return { root, body, head, ...face, segments, speakerRing, shadow };
}

// 6. Poor Little Bird
export function createPoorBird3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.55);
  const speakerRing = createSpeakerRing(0.68);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  root.add(body);

  const birdMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.65 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), birdMat);
  torso.scale.set(1.0, 0.95, 1.2);
  torso.position.y = 0.46;
  body.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), bellyMat);
  belly.position.set(0, 0.42, 0.12);
  body.add(belly);

  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), birdMat);
  wingL.scale.set(0.4, 0.8, 1.3);
  wingL.position.set(-0.26, 0.48, 0);
  const wingR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), birdMat);
  wingR.scale.set(0.4, 0.8, 1.3);
  wingR.position.set(0.26, 0.48, 0);
  body.add(wingL, wingR);

  const head = new THREE.Group();
  head.position.set(0, 0.78, 0.1);
  body.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), birdMat));
  const face = addExpressiveFace(head, 0x0f172a, 0x075985, 0x38bdf8, 0.1, 0.04, 0.18, 0.045, false, false, 0.56);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0, 0.25);
  head.add(beak);

  tagTree(root, 'char:poorbird');
  return { root, body, head, wingL, wingR, ...face, speakerRing, shadow };
}

// 7. Twinkle Butterfly
export function createTwinkle3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.42);
  root.add(shadow);

  const body = new THREE.Group();
  body.position.y = 1.65;
  root.add(body);

  const wingMatL = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.32,
    roughness: 0.35,
  });
  const wingMatR = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.32,
    roughness: 0.35,
  });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });

  const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 6, 10), coreMat);
  core.rotation.x = Math.PI / 2;
  body.add(core);

  const wingL = new THREE.Group();
  const wLTop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), wingMatL);
  wLTop.scale.set(1.2, 0.12, 0.9);
  wLTop.position.set(-0.28, 0.06, 0.05);
  wingL.add(wLTop);

  const wingR = new THREE.Group();
  const wRTop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), wingMatR);
  wRTop.scale.set(1.2, 0.12, 0.9);
  wRTop.position.set(0.28, 0.06, 0.05);
  wingR.add(wRTop);

  body.add(wingL, wingR);
  tagTree(root, 'char:twinkle');
  return { root, body, wingL, wingR, shadow };
}

// 8. Little Firefly
export function createFirefly3D(shadowTex: THREE.Texture): ArticulatedCharacterRig {
  const root = new THREE.Group();
  const shadow = createContactShadow(shadowTex, 0.45);
  const speakerRing = createSpeakerRing(0.62);
  root.add(shadow, speakerRing);

  const body = new THREE.Group();
  body.position.y = 0.72;
  root.add(body);

  const headMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
  });

  const head = new THREE.Group();
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), headMat);
  head.add(headSphere);
  const face = addExpressiveFace(head, 0x38bdf8, 0xfef08a, 0x334155, 0.08, 0.04, 0.16, 0.045, false, true, 0.5);
  body.add(head);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), glowMat);
  bulb.scale.set(0.95, 0.95, 1.35);
  bulb.position.set(0, -0.04, -0.28);
  body.add(bulb);

  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), wingMat);
  wingL.scale.set(1.3, 0.08, 0.6);
  wingL.position.set(-0.24, 0.14, -0.08);
  const wingR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), wingMat);
  wingR.scale.set(1.3, 0.08, 0.6);
  wingR.position.set(0.24, 0.14, -0.08);
  body.add(wingL, wingR);

  const pointLight = new THREE.PointLight(0xfde047, 2.2, 7);
  pointLight.position.set(0, 0.1, -0.2);
  body.add(pointLight);

  tagTree(root, 'prop:firefly');
  return { root, body, head, wingL, wingR, ...face, speakerRing, shadow };
}

// 9. Story Props
export function createRainbowCarrotMesh(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xff595e, 0xff924c, 0xfacc15, 0x4ade80, 0x38bdf8, 0xa855f7];
  colors.forEach((col, i) => {
    const t = i / colors.length;
    const rTop = (0.28 - t * 0.2) * scale;
    const rBot = Math.max(0.03, rTop - 0.035 * scale);
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, 0.18 * scale, 14),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.35,
      })
    );
    seg.position.y = (0.95 - i * 0.16) * scale;
    g.add(seg);
  });

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  for (let i = -1; i <= 1; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09 * scale, 0.38 * scale, 8), leafMat);
    leaf.position.set(i * 0.1 * scale, 1.2 * scale, 0);
    leaf.rotation.z = -i * 0.32;
    g.add(leaf);
  }
  tagTree(g, 'prop:carrot');
  return g;
}

export function createCarrotPieceMesh(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.3,
    roughness: 0.38,
  });
  const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.2 * scale, 12, 10), mat);
  chunk.scale.set(1, 0.78, 1);
  g.add(chunk);
  tagTree(g, 'prop:piece');
  return g;
}

export function createHoneyPot3D(): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.52 });
  const honeyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.22,
    roughness: 0.18,
  });

  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), potMat);
  pot.scale.set(1, 0.9, 1);
  pot.position.y = 0.42;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 18), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.78;
  const honey = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 14), honeyMat);
  honey.position.y = 0.78;
  g.add(pot, rim, honey);
  tagTree(g, 'prop:honeypot');
  return g;
}

export function createGiantLeaf3D(): THREE.Group {
  const g = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });

  const blade = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), leafMat);
  blade.scale.set(1.3, 0.14, 0.85);
  blade.position.y = 0.24;
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 8), stemMat);
  vein.rotation.z = Math.PI / 2;
  vein.position.y = 0.34;
  g.add(blade, vein);
  tagTree(g, 'prop:giantleaf');
  return g;
}

export function createSnakeCave3D(rockTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    map: rockTex,
    color: 0x475569,
    roughness: 0.9,
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.65, 10, 18, Math.PI), rockMat);
  arch.position.y = 0.35;
  const backWall = new THREE.Mesh(new THREE.SphereGeometry(1.85, 14, 12), rockMat);
  backWall.scale.set(1.1, 0.95, 0.7);
  backWall.position.set(0, 1.0, -0.75);
  g.add(arch, backWall);

  const barMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const bars = new THREE.Group();
  bars.name = 'cageBars';
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.9, 8), barMat);
    bar.position.set(i * 0.45, 0.95, 0.4);
    bars.add(bar);
  }
  g.add(bars);
  tagTree(g, 'prop:snakecave');
  return g;
}

export function createSparkleStar3D(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });
  const starA = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
  const starB = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
  starB.rotation.y = Math.PI / 4;
  g.add(starA, starB);
  tagTree(g, 'prop:sparklestar');
  return g;
}
