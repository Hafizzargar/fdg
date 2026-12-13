import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  EmotionType,
  EpisodeId,
  GameScreen,
  SceneId,
  SkyTimeMode,
  StageHudState,
  StoryLine,
  WorldCommand,
} from '../types/game';
import { getEpisodeScenes, getSongLyrics } from '../data/story';
import { soundEngine } from '../audio/soundEngine';
import { createProceduralTexturePack } from '../three/textures';
import {
  ArticulatedCharacterRig,
  createBobo3D,
  createBumpy3D,
  createCarrotPieceMesh,
  createDucky3D,
  createFirefly3D,
  createGiantLeaf3D,
  createHoneyPot3D,
  createParentRabbit3D,
  createPoorBird3D,
  createRainbowCarrotMesh,
  createSnakeCave3D,
  createSparkleStar3D,
  createTwinkle3D,
  createWomanSnake3D,
} from '../three/characterModels';
import {
  buildForestWorld,
  FAMILY_CAR_HOME,
  groundHeightAt,
  RABBIT_HOME_POS,
  WorldCollider,
} from '../three/worldBuilder';

interface World3DCanvasProps {
  screen: GameScreen;
  episodeId: EpisodeId;
  sceneId: SceneId;
  runKey: number;
  skyMode: SkyTimeMode;
  autoMode: boolean;
  command: WorldCommand | null;
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void;
  onHudUpdate: (hud: StageHudState) => void;
  onAddStar: () => void;
  onChangeScene: (next: SceneId) => void;
  onCompleteStory: () => void;
}

interface ActorMotion {
  x: number;
  z: number;
  yOffset: number;
  velY: number;
  targetX: number;
  targetZ: number;
  facingYaw: number;
  danceTimer: number;
  walkPhase: number;
  emotion: EmotionType;
  talkTimer: number;
  blinkTimer: number;
  blinkAmount: number;
  squashY: number;
  squashXZ: number;
  wasAirborne: boolean;
  headYaw: number;
  washFaceTimer: number;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    let rendererStr = '';
    if (ext) {
      rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    }
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function afterDraw(
  gl: WebGL2RenderingContext | WebGLRenderingContext | null,
  cb: () => void
): void {
  if (gl && 'fenceSync' in gl) {
    const gl2 = gl as WebGL2RenderingContext;
    const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      setTimeout(cb, 95);
      return;
    }
    gl2.flush();
    const check = () => {
      const status = gl2.clientWaitSync(sync, 0, 0);
      if (status === gl2.TIMEOUT_EXPIRED) {
        setTimeout(check, 20);
      } else {
        gl2.deleteSync(sync);
        setTimeout(cb, 80);
      }
    };
    setTimeout(check, 30);
  } else {
    setTimeout(cb, 95);
  }
}

const ACTOR_RADII: Record<string, number> = {
  bobo: 0.54,
  ducky: 0.46,
  bumpy: 0.74,
  papa: 0.56,
  mama: 0.56,
  snake: 0.68,
  poorBird: 0.36,
  firefly: 0.28,
};

const ACTOR_GROUND_LIFT: Record<string, number> = {
  bobo: 0.07,
  ducky: 0.0,
  bumpy: 0.09,
  papa: 0.075,
  mama: 0.075,
  snake: 0.0,
  poorBird: 0.0,
  firefly: 0.0,
};

function speakerToActorKey(
  speaker: StoryLine['speaker']
): 'bobo' | 'ducky' | 'bumpy' | 'papa' | 'mama' | 'snake' | 'poorBird' | 'firefly' | null {
  switch (speaker) {
    case 'Bobo':
      return 'bobo';
    case 'Ducky':
      return 'ducky';
    case 'Bumpy':
      return 'bumpy';
    case 'Papa':
      return 'papa';
    case 'Mama':
      return 'mama';
    case 'Snake':
      return 'snake';
    case 'PoorBird':
      return 'poorBird';
    case 'Firefly':
      return 'firefly';
    default:
      return null;
  }
}

export const World3DCanvas: React.FC<World3DCanvasProps> = ({
  screen,
  episodeId,
  sceneId,
  runKey,
  skyMode,
  autoMode,
  command,
  onCanvasReady,
  onHudUpdate,
  onAddStar,
  onChangeScene,
  onCompleteStory,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const [contextLost, setContextLost] = React.useState(false);

  const propsRef = useRef({
    screen,
    episodeId,
    sceneId,
    skyMode,
    autoMode,
    onHudUpdate,
    onAddStar,
    onChangeScene,
    onCompleteStory,
  });
  propsRef.current = {
    screen,
    episodeId,
    sceneId,
    skyMode,
    autoMode,
    onHudUpdate,
    onAddStar,
    onChangeScene,
    onCompleteStory,
  };

  const pendingCommandRef = useRef<WorldCommand | null>(null);
  useEffect(() => {
    if (command) {
      pendingCommandRef.current = command;
    }
  }, [command]);

  const resetTokenRef = useRef(0);
  const lastRunKeyRef = useRef(runKey);
  const lastEpisodeRef = useRef(episodeId);
  const lastSceneRef = useRef(sceneId);

  useEffect(() => {
    if (lastRunKeyRef.current !== runKey || lastEpisodeRef.current !== episodeId) {
      lastRunKeyRef.current = runKey;
      lastEpisodeRef.current = episodeId;
      resetTokenRef.current += 1;
    }
  }, [runKey, episodeId]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasElRef.current;
    if (!container || !canvas) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if (isSoftwareGl) {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.2, 110);
    camera.position.set(0, 5.2, 13.5);
    camera.lookAt(0, 1.4, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const textures = createProceduralTexturePack(renderer.capabilities.getMaxAnisotropy());
    const world = buildForestWorld(scene, textures);

    // Expressive Character Rigs
    const boboRig = createBobo3D(textures.contactShadow);
    const duckyRig = createDucky3D(textures.contactShadow);
    const bumpyRig = createBumpy3D(textures.contactShadow);
    const papaRig = createParentRabbit3D('papa', textures.contactShadow);
    const mamaRig = createParentRabbit3D('mama', textures.contactShadow);
    const snakeRig = createWomanSnake3D(textures.contactShadow);
    const poorBirdRig = createPoorBird3D(textures.contactShadow);
    const twinkleRig = createTwinkle3D(textures.contactShadow);
    const fireflyRig = createFirefly3D(textures.contactShadow);

    scene.add(
      boboRig.root,
      duckyRig.root,
      bumpyRig.root,
      papaRig.root,
      mamaRig.root,
      snakeRig.root,
      poorBirdRig.root,
      twinkleRig.root,
      fireflyRig.root
    );

    // Interactive Story Props
    const carrotProp = createRainbowCarrotMesh(1.1);
    carrotProp.position.set(-5.8, groundHeightAt(-5.8, -2.5), -2.5);
    scene.add(carrotProp);

    const honeyPot = createHoneyPot3D();
    honeyPot.position.set(5.4, groundHeightAt(5.4, 1.5), 1.5);
    scene.add(honeyPot);

    const snakeCave = createSnakeCave3D(textures.rockColor);
    snakeCave.position.set(4.8, groundHeightAt(4.8, -4.4), -4.4);
    scene.add(snakeCave);

    const giantLeaf = createGiantLeaf3D();
    giantLeaf.position.set(4.5, groundHeightAt(4.5, -1.6), -1.6);
    scene.add(giantLeaf);

    const pieceProps = [
      createCarrotPieceMesh(1.0),
      createCarrotPieceMesh(1.0),
      createCarrotPieceMesh(1.0),
    ];
    const piecePositions = [
      new THREE.Vector3(-2.4, 0, 1.8),
      new THREE.Vector3(0.1, 0, 2.2),
      new THREE.Vector3(2.8, 0, 1.6),
    ];
    pieceProps.forEach((p, idx) => {
      p.position.set(
        piecePositions[idx].x,
        groundHeightAt(piecePositions[idx].x, piecePositions[idx].z) + 0.25,
        piecePositions[idx].z
      );
      p.userData.pieceIdx = idx;
      p.traverse((c) => {
        c.userData.pieceIdx = idx;
      });
      scene.add(p);
    });

    const sparkleTrail: THREE.Group[] = [];
    const trailCoords: [number, number][] = [
      [-2.2, 1.4],
      [-0.4, 0.7],
      [1.3, -0.1],
      [2.9, -0.9],
    ];
    trailCoords.forEach(([sx, sz], idx) => {
      const sp = createSparkleStar3D();
      sp.position.set(sx, groundHeightAt(sx, sz) + 0.5, sz);
      sp.userData.sparkleIdx = idx;
      sp.traverse((c) => {
        c.userData.sparkleIdx = idx;
      });
      scene.add(sp);
      sparkleTrail.push(sp);
    });

    // 3D Particle Burst Pool
    const burstPoolSize = 54;
    const burstPool: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; maxLife: number }[] = [];
    const burstGeo = new THREE.OctahedronGeometry(0.13, 0);
    const burstPalette = [0xfef08a, 0xf472b6, 0x38bdf8, 0x4ade80, 0xfb923c, 0xc084fc];
    for (let i = 0; i < burstPoolSize; i++) {
      const m = new THREE.Mesh(
        burstGeo,
        new THREE.MeshBasicMaterial({ color: burstPalette[i % burstPalette.length] })
      );
      m.visible = false;
      scene.add(m);
      burstPool.push({ mesh: m, vel: new THREE.Vector3(), life: 0, maxLife: 1 });
    }

    const spawnBurst3D = (x: number, y: number, z: number, count = 14) => {
      let spawned = 0;
      for (let i = 0; i < burstPool.length && spawned < count; i++) {
        const b = burstPool[i];
        if (b.life <= 0) {
          b.life = 0.85 + Math.random() * 0.45;
          b.maxLife = b.life;
          b.mesh.position.set(x, y, z);
          const ang = (spawned / count) * Math.PI * 2 + Math.random() * 0.4;
          const spd = 1.6 + Math.random() * 2.5;
          b.vel.set(Math.cos(ang) * spd, 2.8 + Math.random() * 3.0, Math.sin(ang) * spd);
          b.mesh.scale.setScalar(1);
          b.mesh.visible = true;
          spawned++;
        }
      }
    };

    const makeActor = (x: number, z: number, yaw = 0): ActorMotion => ({
      x,
      z,
      yOffset: 0,
      velY: 0,
      targetX: x,
      targetZ: z,
      facingYaw: yaw,
      danceTimer: 0,
      walkPhase: 0,
      emotion: 'happy',
      talkTimer: 0,
      blinkTimer: 1.5 + Math.random() * 2.5,
      blinkAmount: 0,
      squashY: 1,
      squashXZ: 1,
      wasAirborne: false,
      headYaw: 0,
      washFaceTimer: 0,
    });

    const actors = {
      bobo: makeActor(-2.4, 1.5, 0.3),
      ducky: makeActor(-0.8, 0.4, -0.3),
      bumpy: makeActor(3.2, 0.8, -0.4),
      papa: makeActor(-4.0, 1.8, 0.5),
      mama: makeActor(-5.2, 1.2, 0.5),
      snake: makeActor(3.6, -2.4, -0.5),
      poorBird: makeActor(0.8, -0.9, -0.2),
      firefly: makeActor(4.5, -1.6, -0.4),
    };

    const sim = {
      ep1: {
        faceWashed: false,
        sunAwake: false,
        carrotFound: false,
        carrotLifted: false,
        duckyGreeted: false,
        bumpyGreeted: false,
        honeyTapped: false,
        carrotCracks: 0,
        sharedWith: { bobo: false, ducky: false, bumpy: false },
        piecesCollected: [false, false, false],
        birdAsked: false,
        snakeHits: 0,
        childrenFreed: false,
      },
      ep2: {
        skyChecked: false,
        duckyWoken: false,
        bumpyWoken: false,
        sparklesCollected: [false, false, false, false],
        leafLifted: false,
        moonRevealed: false,
        moonRiseProgress: 0,
      },
      house: {
        doorOpen: false,
        windowOpen: false,
        lightOn: true,
      },
      car: {
        x: FAMILY_CAR_HOME.x,
        z: FAMILY_CAR_HOME.z,
        yaw: FAMILY_CAR_HOME.yaw,
        driving: false,
        waypointIdx: 1,
        wheelSpin: 0,
        hornFlash: 0,
      },
      nightBlend: 0,
      rainBlend: 0,
      rainbowBlend: 1,
      moonVisBlend: 0,
      speaker: 'Narrator' as StoryLine['speaker'],
      emotion: 'happy' as EmotionType,
      dialogueText: '',
      lyricText: '',
      songTitle: '',
      goalCompleted: false,
      celebrationMode: false,
      boboDecisionLabel: 'Bobo is exploring',
      sceneLineIndex: 0,
      sceneElapsed: 0,
      lineTimer: 7.5,
      autoDecisionTimer: 2.2,
      endingNotified: false,
      lastHudHash: '',
    };

    const resetEpisodeProgress = () => {
      sim.ep1 = {
        faceWashed: false,
        sunAwake: false,
        carrotFound: false,
        carrotLifted: false,
        duckyGreeted: false,
        bumpyGreeted: false,
        honeyTapped: false,
        carrotCracks: 0,
        sharedWith: { bobo: false, ducky: false, bumpy: false },
        piecesCollected: [false, false, false],
        birdAsked: false,
        snakeHits: 0,
        childrenFreed: false,
      };
      sim.ep2 = {
        skyChecked: false,
        duckyWoken: false,
        bumpyWoken: false,
        sparklesCollected: [false, false, false, false],
        leafLifted: false,
        moonRevealed: false,
        moonRiseProgress: 0,
      };
      sim.house = {
        doorOpen: false,
        windowOpen: false,
        lightOn: true,
      };
      sim.car = {
        x: FAMILY_CAR_HOME.x,
        z: FAMILY_CAR_HOME.z,
        yaw: FAMILY_CAR_HOME.yaw,
        driving: false,
        waypointIdx: 1,
        wheelSpin: 0,
        hornFlash: 0,
      };
      sim.endingNotified = false;
    };

    const setGroupEmotion = (em: EmotionType) => {
      actors.bobo.emotion = em;
      actors.ducky.emotion = em;
      actors.bumpy.emotion = em;
      actors.papa.emotion = em === 'sad' ? 'loving' : em;
      actors.mama.emotion = em === 'sad' ? 'loving' : em;
      actors.poorBird.emotion = em;
      actors.firefly.emotion = em;
    };

    const speakLine = (
      speaker: StoryLine['speaker'],
      text: string,
      emotion: EmotionType = 'happy',
      sayAudio = true
    ) => {
      sim.speaker = speaker;
      sim.emotion = emotion;
      sim.dialogueText = text;
      // Silence all other characters first so ONLY the active speaker talks and gestures!
      (Object.keys(actors) as (keyof typeof actors)[]).forEach((k) => {
        actors[k].talkTimer = 0;
      });
      const key = speakerToActorKey(speaker);
      if (key) {
        actors[key].emotion = emotion;
        actors[key].talkTimer = Math.min(6.4, Math.max(3.0, text.length * 0.068));
      } else {
        setGroupEmotion(emotion);
      }
      if (sayAudio) {
        soundEngine.speakDialogue(speaker, text);
      }
    };

    const jumpActor = (key: keyof typeof actors, boost = 7.4) => {
      const a = actors[key];
      if (a.yOffset <= 0.08) {
        a.velY = boost;
        a.squashY = 1.18;
        a.squashXZ = 0.88;
        soundEngine.playJump();
      }
    };

    const setupSceneStage = (ep: EpisodeId, sc: SceneId) => {
      const scenes = getEpisodeScenes(ep);
      const meta = scenes.find((s) => s.id === sc) ?? scenes[0];
      sim.sceneLineIndex = 0;
      sim.sceneElapsed = 0;
      sim.lineTimer = 8.5;
      sim.autoDecisionTimer = 2.4;
      sim.goalCompleted = false;
      sim.lyricText = '';
      sim.songTitle = meta.songTitle ?? '';

      const isMusicScene = Boolean(meta.songKey);
      const isFinalScene = (ep === 1 && sc === 14) || (ep === 2 && sc === 6);
      sim.celebrationMode = isMusicScene;

      if (meta.lines[0]) {
        speakLine(
          meta.lines[0].speaker,
          meta.lines[0].text,
          meta.lines[0].emotion ?? 'happy',
          propsRef.current.screen === 'PLAYING'
        );
      }

      if (ep === 1) {
        if (sc === 1) {
          sim.ep1.faceWashed = false;
          sim.house = { doorOpen: false, windowOpen: false, lightOn: true };
          setGroupEmotion('happy');
          // Bobo wakes in Children's Room; Mama & Papa start in Parents' Room
          actors.bobo.x = RABBIT_HOME_POS.childRoomX; actors.bobo.z = 0.85;
          actors.bobo.targetX = RABBIT_HOME_POS.childRoomX; actors.bobo.targetZ = 0.85;
          actors.mama.x = -7.52; actors.mama.z = 0.62; actors.mama.targetX = -7.52; actors.mama.targetZ = 0.62;
          actors.papa.x = -6.88; actors.papa.z = 1.56; actors.papa.targetX = -6.88; actors.papa.targetZ = 1.56;
        } else if (sc === 2) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.sunAwake = true;
          setGroupEmotion('curious');
          actors.bobo.x = -2.6; actors.bobo.z = 0.8; actors.bobo.targetX = -2.6; actors.bobo.targetZ = 0.8;
          actors.mama.x = -1.2; actors.mama.z = 1.6; actors.mama.targetX = -1.2; actors.mama.targetZ = 1.6;
          actors.papa.x = 0.2; actors.papa.z = 1.8; actors.papa.targetX = 0.2; actors.papa.targetZ = 1.8;
        } else if (sc === 3) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.sunAwake = true;
          sim.ep1.carrotFound = true;
          setGroupEmotion('excited');
          actors.bobo.x = -2.4; actors.bobo.z = 1.1; actors.bobo.targetX = -2.4; actors.bobo.targetZ = 1.1;
          actors.ducky.x = 2.4; actors.ducky.z = 0.7; actors.ducky.targetX = 2.4; actors.ducky.targetZ = 0.7;
          actors.mama.x = -4.2; actors.mama.z = 2.8; actors.mama.targetX = -4.2; actors.mama.targetZ = 2.8;
          actors.papa.x = -5.6; actors.papa.z = 3.0; actors.papa.targetX = -5.6; actors.papa.targetZ = 3.0;
        } else if (sc === 4) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.carrotFound = true;
          sim.ep1.carrotLifted = true;
          sim.ep1.duckyGreeted = true;
          setGroupEmotion('singing');
          actors.bobo.x = -1.2; actors.bobo.z = 1.1; actors.bobo.targetX = -1.2; actors.bobo.targetZ = 1.1;
          actors.ducky.x = 1.2; actors.ducky.z = 1.1; actors.ducky.targetX = 1.2; actors.ducky.targetZ = 1.1;
          actors.mama.x = -3.1; actors.mama.z = 2.5; actors.mama.targetX = -3.1; actors.mama.targetZ = 2.5;
          actors.papa.x = 3.5; actors.papa.z = 0.4; actors.papa.targetX = 3.5; actors.papa.targetZ = 0.4;
        } else if (sc === 5) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          setGroupEmotion('happy');
          actors.bobo.x = -2.4; actors.bobo.z = 1.2; actors.bobo.targetX = -2.4; actors.bobo.targetZ = 1.2;
          actors.ducky.x = -0.8; actors.ducky.z = 0.5; actors.ducky.targetX = -0.8; actors.ducky.targetZ = 0.5;
          actors.bumpy.x = 3.0; actors.bumpy.z = 0.6; actors.bumpy.targetX = 3.0; actors.bumpy.targetZ = 0.6;
        } else if (sc === 6) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.bumpyGreeted = true;
          sim.ep1.honeyTapped = true;
          setGroupEmotion('singing');
          actors.bobo.x = -1.6; actors.bobo.z = 1.2; actors.bobo.targetX = -1.6; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 0.2; actors.ducky.z = 0.8; actors.ducky.targetX = 0.2; actors.ducky.targetZ = 0.8;
          actors.bumpy.x = 2.4; actors.bumpy.z = 1.1; actors.bumpy.targetX = 2.4; actors.bumpy.targetZ = 1.1;
          actors.mama.x = -3.1; actors.mama.z = 2.4; actors.mama.targetX = -3.1; actors.mama.targetZ = 2.4;
          actors.papa.x = 4.2; actors.papa.z = 0.5; actors.papa.targetX = 4.2; actors.papa.targetZ = 0.5;
        } else if (sc === 7) {
          sim.house = { doorOpen: true, windowOpen: false, lightOn: true };
          setGroupEmotion('sad');
          actors.bobo.x = -1.2; actors.bobo.z = 1.2; actors.bobo.targetX = -1.2; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 1.2; actors.ducky.z = 1.1; actors.ducky.targetX = 1.2; actors.ducky.targetZ = 1.1;
          actors.bumpy.x = 2.8; actors.bumpy.z = 0.8; actors.bumpy.targetX = 2.8; actors.bumpy.targetZ = 0.8;
          actors.mama.x = -2.9; actors.mama.z = 2.4; actors.mama.targetX = -2.9; actors.mama.targetZ = 2.4;
          actors.papa.x = -3.6; actors.papa.z = 3.2; actors.papa.targetX = -3.6; actors.papa.targetZ = 3.2;
          if (propsRef.current.screen === 'PLAYING') soundEngine.playRainPatter();
        } else if (sc === 8) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          setGroupEmotion('loving');
          actors.bobo.x = -1.0; actors.bobo.z = 1.2; actors.bobo.targetX = -1.0; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 1.0; actors.ducky.z = 1.2; actors.ducky.targetX = 1.0; actors.ducky.targetZ = 1.2;
          actors.bumpy.x = 2.8; actors.bumpy.z = 0.8; actors.bumpy.targetX = 2.8; actors.bumpy.targetZ = 0.8;
          actors.mama.x = -2.4; actors.mama.z = 0.7; actors.mama.targetX = -2.4; actors.mama.targetZ = 0.7;
          actors.papa.x = -2.9; actors.papa.z = 2.4; actors.papa.targetX = -2.9; actors.papa.targetZ = 2.4;
        } else if (sc === 9) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.carrotCracks = 0;
          sim.ep1.sharedWith = { bobo: false, ducky: false, bumpy: false };
          sim.ep1.piecesCollected = [false, false, false];
          setGroupEmotion('happy');
          actors.bobo.x = -1.4; actors.bobo.z = 1.2; actors.bobo.targetX = -1.4; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 1.4; actors.ducky.z = 1.1; actors.ducky.targetX = 1.4; actors.ducky.targetZ = 1.1;
          actors.bumpy.x = 3.6; actors.bumpy.z = 0.6; actors.bumpy.targetX = 3.6; actors.bumpy.targetZ = 0.6;
        } else if (sc === 10) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          setGroupEmotion('worried');
          actors.snake.emotion = 'angry';
          actors.bobo.x = 0.2; actors.bobo.z = 0.6; actors.bobo.targetX = 0.2; actors.bobo.targetZ = 0.6;
          actors.ducky.x = 1.6; actors.ducky.z = 0.7; actors.ducky.targetX = 1.6; actors.ducky.targetZ = 0.7;
          actors.bumpy.x = 3.2; actors.bumpy.z = 0.3; actors.bumpy.targetX = 3.2; actors.bumpy.targetZ = 0.3;
          actors.snake.x = 4.5; actors.snake.z = -1.6; actors.snake.targetX = 4.5; actors.snake.targetZ = -1.6;
          actors.mama.x = -2.8; actors.mama.z = 2.6; actors.mama.targetX = -2.8; actors.mama.targetZ = 2.6;
          actors.papa.x = -1.6; actors.papa.z = 2.2; actors.papa.targetX = -1.6; actors.papa.targetZ = 2.2;
          if (propsRef.current.screen === 'PLAYING') soundEngine.playSnakeHiss();
        } else if (sc === 11) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          actors.papa.emotion = 'loving';
          actors.mama.emotion = 'loving';
          actors.papa.x = -2.2; actors.papa.z = 1.2; actors.papa.targetX = -2.2; actors.papa.targetZ = 1.2;
          actors.mama.x = -2.9; actors.mama.z = 2.3; actors.mama.targetX = -2.9; actors.mama.targetZ = 2.3;
        } else if (sc === 12) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.birdAsked = false;
          actors.papa.emotion = 'curious';
          actors.poorBird.emotion = 'worried';
          actors.papa.x = -2.7; actors.papa.z = 1.3; actors.papa.targetX = -2.7; actors.papa.targetZ = 1.3;
          actors.mama.x = -5.05; actors.mama.z = 0.9; actors.mama.targetX = -5.05; actors.mama.targetZ = 0.9;
          actors.poorBird.x = 2.4; actors.poorBird.z = 0.2; actors.poorBird.targetX = 2.4; actors.poorBird.targetZ = 0.2;
        } else if (sc === 13) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.ep1.snakeHits = 0;
          sim.ep1.childrenFreed = false;
          actors.papa.emotion = 'excited';
          actors.snake.emotion = 'angry';
          actors.bobo.emotion = 'worried';
          actors.ducky.emotion = 'worried';
          actors.bumpy.emotion = 'worried';
          actors.papa.x = -2.6; actors.papa.z = 1.4; actors.papa.targetX = -2.6; actors.papa.targetZ = 1.4;
          actors.snake.x = 1.8; actors.snake.z = -1.3; actors.snake.targetX = 1.8; actors.snake.targetZ = -1.3;
          actors.bobo.x = 4.1; actors.bobo.z = -3.9; actors.bobo.targetX = 4.1; actors.bobo.targetZ = -3.9;
          actors.ducky.x = 5.5; actors.ducky.z = -3.9; actors.ducky.targetX = 5.5; actors.ducky.targetZ = -3.9;
          actors.bumpy.x = 4.8; actors.bumpy.z = -4.9; actors.bumpy.targetX = 4.8; actors.bumpy.targetZ = -4.9;
        } else if (sc === 14) {
          sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
          sim.goalCompleted = true;
          setGroupEmotion('singing');
          actors.bobo.x = -1.2; actors.bobo.z = 1.2; actors.bobo.targetX = -1.2; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 0.5; actors.ducky.z = 1.3; actors.ducky.targetX = 0.5; actors.ducky.targetZ = 1.3;
          actors.bumpy.x = 2.5; actors.bumpy.z = 0.9; actors.bumpy.targetX = 2.5; actors.bumpy.targetZ = 0.9;
          actors.papa.x = -2.6; actors.papa.z = 0.5; actors.papa.targetX = -2.6; actors.papa.targetZ = 0.5;
          actors.mama.x = -2.9; actors.mama.z = 2.3; actors.mama.targetX = -2.9; actors.mama.targetZ = 2.3;
          actors.poorBird.x = 3.8; actors.poorBird.z = 1.5; actors.poorBird.targetX = 3.8; actors.poorBird.targetZ = 1.5;
        }
      } else {
        // Episode 2
        sim.house = { doorOpen: true, windowOpen: true, lightOn: true };
        if (sc === 1) {
          sim.ep2.skyChecked = false;
          sim.ep2.moonRevealed = false;
          sim.ep2.moonRiseProgress = 0;
          setGroupEmotion('curious');
          actors.bobo.x = RABBIT_HOME_POS.childRoomX; actors.bobo.z = 0.85;
          actors.bobo.targetX = RABBIT_HOME_POS.childRoomX; actors.bobo.targetZ = 0.85;
        } else if (sc === 2) {
          sim.ep2.duckyWoken = false;
          sim.ep2.bumpyWoken = false;
          setGroupEmotion('worried');
          actors.bobo.x = -2.7; actors.bobo.z = 1.4; actors.bobo.targetX = -2.7; actors.bobo.targetZ = 1.4;
          actors.ducky.x = 0.2; actors.ducky.z = 0.8; actors.ducky.targetX = 0.2; actors.ducky.targetZ = 0.8;
          actors.bumpy.x = 3.8; actors.bumpy.z = 0.5; actors.bumpy.targetX = 3.8; actors.bumpy.targetZ = 0.5;
        } else if (sc === 3) {
          sim.ep2.sparklesCollected = [false, false, false, false];
          setGroupEmotion('curious');
          actors.bobo.x = -2.8; actors.bobo.z = 1.6; actors.bobo.targetX = -2.8; actors.bobo.targetZ = 1.6;
          actors.ducky.x = -3.8; actors.ducky.z = 2.8; actors.ducky.targetX = -3.8; actors.ducky.targetZ = 2.8;
          actors.bumpy.x = -5.2; actors.bumpy.z = 3.1; actors.bumpy.targetX = -5.2; actors.bumpy.targetZ = 3.1;
        } else if (sc === 4) {
          sim.ep2.leafLifted = false;
          actors.bobo.emotion = 'curious';
          actors.firefly.emotion = 'sad';
          actors.bobo.x = -1.2; actors.bobo.z = 1.0; actors.bobo.targetX = -1.2; actors.bobo.targetZ = 1.0;
          actors.ducky.x = -2.4; actors.ducky.z = 1.4; actors.ducky.targetX = -2.4; actors.ducky.targetZ = 1.4;
          actors.bumpy.x = 1.2; actors.bumpy.z = 0.4; actors.bumpy.targetX = 1.2; actors.bumpy.targetZ = 0.4;
          actors.firefly.x = 4.5; actors.firefly.z = -1.6; actors.firefly.targetX = 4.5; actors.firefly.targetZ = -1.6;
        } else if (sc === 5) {
          sim.ep2.moonRevealed = false;
          sim.ep2.moonRiseProgress = 0;
          setGroupEmotion('excited');
          actors.bobo.x = -2.5; actors.bobo.z = 2.2; actors.bobo.targetX = -2.5; actors.bobo.targetZ = 2.2;
          actors.ducky.x = -4.0; actors.ducky.z = 2.6; actors.ducky.targetX = -4.0; actors.ducky.targetZ = 2.6;
          actors.bumpy.x = -1.2; actors.bumpy.z = 2.6; actors.bumpy.targetX = -1.2; actors.bumpy.targetZ = 2.6;
          actors.firefly.x = 2.0; actors.firefly.z = -2.2; actors.firefly.targetX = 2.0; actors.firefly.targetZ = -2.2;
        } else if (sc === 6) {
          sim.ep2.moonRevealed = true;
          sim.ep2.moonRiseProgress = 1;
          sim.goalCompleted = true;
          setGroupEmotion('singing');
          actors.bobo.x = -1.2; actors.bobo.z = 1.2; actors.bobo.targetX = -1.2; actors.bobo.targetZ = 1.2;
          actors.ducky.x = 0.8; actors.ducky.z = 1.4; actors.ducky.targetX = 0.8; actors.ducky.targetZ = 1.4;
          actors.bumpy.x = 2.8; actors.bumpy.z = 1.0; actors.bumpy.targetX = 2.8; actors.bumpy.targetZ = 1.0;
          actors.firefly.x = 0.0; actors.firefly.z = 0.2; actors.firefly.targetX = 0.0; actors.firefly.targetZ = 0.2;
        }
      }

      if (meta.songKey && propsRef.current.screen === 'PLAYING') {
        const lyrics = getSongLyrics(meta.songKey);
        soundEngine.startStorySong(meta.songKey, (beat) => {
          const line = lyrics.find((l) => beat >= l.startBeat && beat < l.endBeat);
          if (line) sim.lyricText = line.text;
          if (beat % 4 === 0) {
            actors.bobo.danceTimer = 0.65;
            actors.ducky.danceTimer = 0.65;
            actors.bumpy.danceTimer = 0.65;
            actors.mama.danceTimer = 0.55;
            actors.papa.danceTimer = 0.55;
          }
        });
        if (isFinalScene && !sim.endingNotified) {
          sim.endingNotified = true;
          propsRef.current.onCompleteStory();
        }
      } else {
        soundEngine.stopSong();
      }
    };

    setupSceneStage(propsRef.current.episodeId, propsRef.current.sceneId);

    const advanceNextLine = () => {
      const ep = propsRef.current.episodeId;
      const sc = propsRef.current.sceneId;
      const scenes = getEpisodeScenes(ep);
      const lines = scenes.find((s) => s.id === sc)?.lines ?? [];
      if (lines.length === 0) return;
      sim.sceneLineIndex = (sim.sceneLineIndex + 1) % lines.length;
      const line = lines[sim.sceneLineIndex];
      speakLine(line.speaker, line.text, line.emotion ?? 'happy');
    };

    const triggerInteraction = (tag: string, pieceIdx?: number, sparkleIdx?: number) => {
      const ep = propsRef.current.episodeId;
      const sc = propsRef.current.sceneId;
      const scenes = getEpisodeScenes(ep);
      const lines = scenes.find((s) => s.id === sc)?.lines ?? [];

      if (tag === 'prop:stone') {
        const isPapaHero = ep === 1 && (sc === 12 || sc === 13);
        jumpActor(isPapaHero ? 'papa' : 'bobo', 7.8);
        soundEngine.playBounce();
        return;
      }

      if (tag === 'prop:car') {
        sim.car.driving = !sim.car.driving;
        sim.car.hornFlash = 0.75;
        soundEngine.playCarHorn();
        spawnBurst3D(sim.car.x, groundHeightAt(sim.car.x, sim.car.z) + 1.2, sim.car.z, 14);
        speakLine(
          'Bobo',
          sim.car.driving
            ? 'Beep beep! Look at our special Bunny Carrot Car zooming around the meadow!'
            : 'Beep beep! Our Bunny Car is parked neatly by our burrow home!',
          'excited'
        );
        return;
      }

      if (tag === 'prop:washbasin') {
        actors.bobo.targetX = RABBIT_HOME_POS.washWorldX - 0.55;
        actors.bobo.targetZ = RABBIT_HOME_POS.washWorldZ + 0.45;
        actors.bobo.washFaceTimer = 2.8;
        sim.ep1.faceWashed = true;
        soundEngine.playSparkle();
        spawnBurst3D(RABBIT_HOME_POS.washWorldX, 0.9, RABBIT_HOME_POS.washWorldZ, 16);
        if (ep === 1 && sc === 1) {
          speakLine('Bobo', lines[1]?.text ?? 'First, let me wash my sleepy face with cool fresh water so I feel bright and clean!', 'happy');
        } else {
          speakLine('Bobo', 'Splash! Washing my face with clean water feels so fresh!', 'happy');
        }
        return;
      }

      if (tag === 'prop:housewindow') {
        sim.house.windowOpen = !sim.house.windowOpen;
        sim.house.lightOn = true;
        soundEngine.playSparkle();
        spawnBurst3D(RABBIT_HOME_POS.x + 2.4, 1.35, RABBIT_HOME_POS.z, 14);
        if (ep === 1 && sc === 1 && sim.house.windowOpen) {
          actors.bobo.targetX = RABBIT_HOME_POS.childRoomX + 0.2;
          actors.bobo.targetZ = 0.55;
          speakLine('Bobo', lines[3]?.text ?? 'Yes, dear Mama! Good morning, dear Papa! Let me open our glowing window to let the sunlight in!', 'loving');
        } else {
          speakLine('Bobo', sim.house.windowOpen ? 'Look! I opened our bright window!' : 'Window shutters closed nicely!', 'happy');
        }
        return;
      }

      if (tag === 'prop:housedoor') {
        sim.house.doorOpen = !sim.house.doorOpen;
        soundEngine.playBounce();
        spawnBurst3D(RABBIT_HOME_POS.doorWorldX, 1.1, RABBIT_HOME_POS.doorWorldZ, 12);
        if (sim.house.doorOpen) {
          if (actors.bobo.x < -3.7) {
            actors.bobo.targetX = RABBIT_HOME_POS.outsideDoorX + 0.45;
            actors.bobo.targetZ = 1.05;
          }
          if (ep === 1 && sc === 1) {
            actors.mama.targetX = -2.9;
            actors.mama.targetZ = 1.05;
            actors.papa.targetX = -1.6;
            actors.papa.targetZ = 1.05;
            speakLine('Papa', lines[4]?.text ?? 'Well done, little princess! Now open the burrow door politely and step into the meadow with us.', 'loving');
          } else {
            speakLine('Bobo', 'Come in or step outside! Our burrow door is open!', 'happy');
          }
        } else {
          speakLine('Bobo', 'Burrow door closed safely!', 'happy');
        }
        return;
      }

      if (ep === 1) {
        if (sc === 1) {
          if (tag === 'prop:sun' && !sim.ep1.sunAwake) {
            sim.ep1.faceWashed = true;
            sim.house.windowOpen = true;
            sim.house.doorOpen = true;
            sim.ep1.sunAwake = true;
            sim.goalCompleted = true;
            soundEngine.playSunRise();
            actors.bobo.targetX = -1.3; actors.bobo.targetZ = 1.1;
            actors.mama.targetX = -2.7; actors.mama.targetZ = 1.05;
            actors.papa.targetX = -0.2; actors.papa.targetZ = 1.35;
            jumpActor('bobo', 7.4);
            speakLine('Bobo', lines[8]?.text ?? 'Wake up, sunshine! Look how Mama, Papa, and I sing with joyful hearts!', 'singing');
            spawnBurst3D(-2, 4.5, -5, 18);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 2) {
          if ((tag === 'prop:tree' || tag === 'prop:carrot') && !sim.ep1.carrotFound) {
            sim.ep1.carrotFound = true;
            sim.goalCompleted = true;
            soundEngine.playSparkle();
            jumpActor('bobo', 7.4);
            speakLine('Bobo', lines[3]?.text ?? 'A Magical Rainbow Carrot!', 'excited');
            spawnBurst3D(-5.8, 1.4, -2.5, 20);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 3) {
          if (tag === 'prop:carrot' && !sim.ep1.carrotLifted) {
            sim.ep1.carrotLifted = true;
            jumpActor('bobo', 8.2);
            soundEngine.playWhooshRainbow();
            speakLine('Bobo', lines[1]?.text ?? "Wowww! It's real magic!", 'excited');
            spawnBurst3D(actors.bobo.x, 2.2, actors.bobo.z, 20);
            propsRef.current.onAddStar();
          } else if (tag === 'char:ducky' && !sim.ep1.duckyGreeted) {
            sim.ep1.duckyGreeted = true;
            jumpActor('ducky', 6.5);
            soundEngine.playQuack();
            speakLine('Ducky', lines[2]?.text ?? 'Doo doo! Quack! Quack!', 'happy');
            spawnBurst3D(actors.ducky.x, 1.6, actors.ducky.z, 16);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
          if (sim.ep1.carrotLifted && sim.ep1.duckyGreeted) sim.goalCompleted = true;
        } else if (sc === 4) {
          jumpActor('bobo', 7.2);
          jumpActor('ducky', 6.6);
          soundEngine.playClap();
          sim.goalCompleted = true;
          advanceNextLine();
          spawnBurst3D(0, 2.0, 1.0, 14);
        } else if (sc === 5) {
          if (tag === 'char:bumpy' && !sim.ep1.bumpyGreeted) {
            sim.ep1.bumpyGreeted = true;
            jumpActor('bumpy', 5.8);
            soundEngine.playBearGiggle();
            speakLine('Bumpy', lines[0]?.text ?? 'Ho ho! Hello, friends!', 'happy');
            spawnBurst3D(actors.bumpy.x, 2.0, actors.bumpy.z, 16);
            propsRef.current.onAddStar();
          } else if (tag === 'prop:honeypot' && !sim.ep1.honeyTapped) {
            sim.ep1.honeyTapped = true;
            soundEngine.playSparkle();
            speakLine('Bumpy', lines[2]?.text ?? 'Does it taste like warm golden honey?', 'happy');
            spawnBurst3D(honeyPot.position.x, 1.2, honeyPot.position.z, 18);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
          if (sim.ep1.bumpyGreeted && sim.ep1.honeyTapped) sim.goalCompleted = true;
        } else if (sc === 6) {
          jumpActor('bobo', 7.0);
          jumpActor('bumpy', 5.5);
          soundEngine.playClap();
          sim.goalCompleted = true;
          advanceNextLine();
          spawnBurst3D(0, 2.2, 1.0, 16);
        } else if (sc === 7) {
          soundEngine.playRainPatter();
          setGroupEmotion('sad');
          sim.goalCompleted = true;
          advanceNextLine();
        } else if (sc === 8) {
          setGroupEmotion('loving');
          soundEngine.playShareGift();
          sim.goalCompleted = true;
          advanceNextLine();
          spawnBurst3D(actors.mama.x + 1, 2.0, actors.mama.z, 14);
        } else if (sc === 9) {
          if (tag === 'prop:carrot' && sim.ep1.carrotCracks < 3) {
            sim.ep1.carrotCracks += 1;
            soundEngine.playCarrotCrack(sim.ep1.carrotCracks);
            jumpActor('bobo', 6.5);
            spawnBurst3D(carrotProp.position.x, 1.2, carrotProp.position.z, 16);
            if (sim.ep1.carrotCracks >= 3) {
              speakLine('Bobo', lines[1]?.text ?? 'Let us break it into three pieces and share!', 'excited');
            }
          } else if (sim.ep1.carrotCracks >= 3) {
            if (tag === 'prop:piece' && typeof pieceIdx === 'number' && !sim.ep1.piecesCollected[pieceIdx]) {
              sim.ep1.piecesCollected[pieceIdx] = true;
              soundEngine.playShareGift();
              if (pieceIdx === 0) sim.ep1.sharedWith.bobo = true;
              if (pieceIdx === 1) sim.ep1.sharedWith.ducky = true;
              if (pieceIdx === 2) sim.ep1.sharedWith.bumpy = true;
            } else if (tag === 'char:bobo' && !sim.ep1.sharedWith.bobo) {
              sim.ep1.sharedWith.bobo = true;
              sim.ep1.piecesCollected[0] = true;
              soundEngine.playShareGift();
              speakLine('Bobo', 'Sharing feels wonderful!', 'loving');
            } else if (tag === 'char:ducky' && !sim.ep1.sharedWith.ducky) {
              sim.ep1.sharedWith.ducky = true;
              sim.ep1.piecesCollected[1] = true;
              soundEngine.playShareGift();
              speakLine('Ducky', 'Doo doo! Quack! Thank you for sharing!', 'loving');
            } else if (tag === 'char:bumpy' && !sim.ep1.sharedWith.bumpy) {
              sim.ep1.sharedWith.bumpy = true;
              sim.ep1.piecesCollected[2] = true;
              soundEngine.playShareGift();
              speakLine('Bumpy', 'Ho ho! Sharing is sweeter than honey!', 'loving');
            } else {
              advanceNextLine();
            }
          } else {
            advanceNextLine();
          }
          if (
            sim.ep1.carrotCracks >= 3 &&
            sim.ep1.sharedWith.bobo &&
            sim.ep1.sharedWith.ducky &&
            sim.ep1.sharedWith.bumpy &&
            !sim.goalCompleted
          ) {
            sim.goalCompleted = true;
            setGroupEmotion('happy');
            soundEngine.playWhooshRainbow();
            propsRef.current.onAddStar();
          }
        } else if (sc === 10) {
          soundEngine.playSnakeHiss();
          sim.goalCompleted = true;
          advanceNextLine();
        } else if (sc === 11) {
          soundEngine.playShareGift();
          sim.goalCompleted = true;
          advanceNextLine();
          spawnBurst3D(actors.papa.x, 2.0, actors.papa.z, 14);
        } else if (sc === 12) {
          if (tag === 'char:poorbird' && !sim.ep1.birdAsked) {
            sim.ep1.birdAsked = true;
            sim.goalCompleted = true;
            jumpActor('poorBird', 5.4);
            soundEngine.playBirdChirp();
            speakLine('PoorBird', lines[3]?.text ?? 'A sneaky Woman Snake took the children!', 'curious');
            spawnBurst3D(actors.poorBird.x, 1.5, actors.poorBird.z, 18);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 13) {
          if ((tag === 'char:snake' || tag === 'prop:snakecave') && !sim.ep1.childrenFreed) {
            sim.ep1.snakeHits += 1;
            jumpActor('papa', 7.2);
            if (sim.ep1.snakeHits < 3) {
              soundEngine.playSnakeHiss();
              speakLine('Papa', lines[1]?.text ?? 'Let our children go, Woman Snake!', 'excited');
              spawnBurst3D(actors.snake.x, 1.5, actors.snake.z, 12);
            } else {
              sim.ep1.childrenFreed = true;
              sim.goalCompleted = true;
              setGroupEmotion('happy');
              soundEngine.playRescueFanfare();
              speakLine('Bobo', lines[2]?.text ?? 'Papa! You found us! Hurray, we are free!', 'excited');
              spawnBurst3D(snakeCave.position.x, 2.0, snakeCave.position.z, 26);
              jumpActor('bobo', 7.8);
              jumpActor('ducky', 7.0);
              propsRef.current.onAddStar();
            }
          } else {
            advanceNextLine();
          }
        } else if (sc === 14) {
          jumpActor('bobo', 7.5);
          soundEngine.playClap();
          advanceNextLine();
          spawnBurst3D(actors.bobo.x, 2.0, actors.bobo.z, 14);
        }
      } else {
        // Episode 2
        if (sc === 1) {
          if (!sim.ep2.skyChecked) {
            sim.ep2.skyChecked = true;
            sim.goalCompleted = true;
            sim.house.doorOpen = true;
            actors.bobo.targetX = RABBIT_HOME_POS.outsideDoorX + 0.6;
            actors.bobo.targetZ = 1.2;
            jumpActor('bobo', 7.0);
            soundEngine.playSparkle();
            speakLine('Bobo', lines[2]?.text ?? 'Huh? Where is the moon? Oh no! The moon is missing!', 'curious');
            spawnBurst3D(actors.bobo.x, 2.2, actors.bobo.z, 14);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 2) {
          if (tag === 'char:ducky' && !sim.ep2.duckyWoken) {
            sim.ep2.duckyWoken = true;
            jumpActor('ducky', 6.8);
            soundEngine.playQuack();
            speakLine('Ducky', lines[1]?.text ?? 'Doo doo! Quack! What happened?', 'curious');
            spawnBurst3D(actors.ducky.x, 1.6, actors.ducky.z, 14);
            propsRef.current.onAddStar();
          } else if (tag === 'char:bumpy' && !sim.ep2.bumpyWoken) {
            sim.ep2.bumpyWoken = true;
            jumpActor('bumpy', 6.0);
            soundEngine.playBearGiggle();
            speakLine('Bumpy', lines[5]?.text ?? 'Ho ho! Let us find it!', 'excited');
            spawnBurst3D(actors.bumpy.x, 2.0, actors.bumpy.z, 14);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
          if (sim.ep2.duckyWoken && sim.ep2.bumpyWoken) sim.goalCompleted = true;
        } else if (sc === 3) {
          if (tag === 'prop:sparklestar' && typeof sparkleIdx === 'number' && !sim.ep2.sparklesCollected[sparkleIdx]) {
            sim.ep2.sparklesCollected[sparkleIdx] = true;
            soundEngine.playSparkle();
            const sp = sparkleTrail[sparkleIdx];
            if (sp) spawnBurst3D(sp.position.x, 1.0, sp.position.z, 14);
            if (sim.ep2.sparklesCollected.every(Boolean)) {
              sim.goalCompleted = true;
              speakLine('Firefly', lines[3]?.text ?? 'Help! Help!', 'sad');
              propsRef.current.onAddStar();
            } else {
              speakLine('Ducky', lines[1]?.text ?? 'Doo doo! Look! Tiny stars on the ground!', 'excited');
            }
          } else {
            advanceNextLine();
          }
        } else if (sc === 4) {
          if ((tag === 'prop:giantleaf' || tag === 'prop:firefly') && !sim.ep2.leafLifted) {
            sim.ep2.leafLifted = true;
            sim.goalCompleted = true;
            soundEngine.playLeafLift();
            jumpActor('bumpy', 5.2);
            speakLine('Firefly', lines[3]?.text ?? 'Look behind the big mountain!', 'happy');
            spawnBurst3D(giantLeaf.position.x, 1.6, giantLeaf.position.z, 22);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 5) {
          if ((tag === 'prop:mountain' || tag === 'prop:moon' || tag === 'char:bobo') && !sim.ep2.moonRevealed) {
            sim.ep2.moonRevealed = true;
            sim.goalCompleted = true;
            soundEngine.playMoonReveal();
            jumpActor('bobo', 8.0);
            jumpActor('ducky', 7.0);
            speakLine('Bobo', lines[3]?.text ?? 'It was hiding behind the mountain!', 'happy');
            spawnBurst3D(4, 4.5, -8, 24);
            propsRef.current.onAddStar();
          } else {
            advanceNextLine();
          }
        } else if (sc === 6) {
          jumpActor('bobo', 7.5);
          soundEngine.playClap();
          advanceNextLine();
          spawnBurst3D(actors.bobo.x, 2.0, actors.bobo.z, 14);
        }
      }
    };

    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.screen !== 'PLAYING') return;
      keys[e.key.toLowerCase()] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        const isPapaHero = propsRef.current.episodeId === 1 && (propsRef.current.sceneId === 12 || propsRef.current.sceneId === 13);
        jumpActor(isPapaHero ? 'papa' : 'bobo');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      if (propsRef.current.screen !== 'PLAYING') return;
      soundEngine.unlock();
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.length === 0) return;

      const isPapaHero = propsRef.current.episodeId === 1 && (propsRef.current.sceneId === 12 || propsRef.current.sceneId === 13);
      const activeActor = isPapaHero ? actors.papa : actors.bobo;

      for (const hit of hits) {
        const tag = hit.object.userData.interactTag as string | undefined;
        if (!tag) continue;

        if (tag === 'ground') {
          activeActor.targetX = THREE.MathUtils.clamp(hit.point.x, -10.2, 9.5);
          activeActor.targetZ = THREE.MathUtils.clamp(hit.point.z, -7.2, 6.2);
          spawnBurst3D(activeActor.targetX, groundHeightAt(activeActor.targetX, activeActor.targetZ) + 0.4, activeActor.targetZ, 6);
          return;
        }

        const pIdx = hit.object.userData.pieceIdx as number | undefined;
        const sIdx = hit.object.userData.sparkleIdx as number | undefined;
        const skipMoveTarget =
          tag === 'prop:washbasin' ||
          tag === 'prop:housewindow' ||
          tag === 'prop:housedoor' ||
          tag === 'prop:car' ||
          tag === 'prop:sun' ||
          tag === 'prop:moon';
        if (!skipMoveTarget) {
          activeActor.targetX = THREE.MathUtils.clamp(hit.point.x, -9.8, 8.8);
          activeActor.targetZ = THREE.MathUtils.clamp(hit.point.z + 1.0, -6.2, 5.8);
        }
        triggerInteraction(tag, pIdx, sIdx);
        return;
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      const w = Math.max(1, container.clientWidth || window.innerWidth || 1280);
      const h = Math.max(1, container.clientHeight || window.innerHeight || 720);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    onCanvasReady(canvas);

    const scratchCamTarget = new THREE.Vector3();
    const scratchCamLook = new THREE.Vector3();
    const glContext = renderer.getContext();

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsedTotal = 0;
    let lastResetSeen = resetTokenRef.current;

    const applyExpressiveRigTransform = (
      rig: ArticulatedCharacterRig,
      motion: ActorMotion,
      moving: boolean,
      timeSec: number,
      dt: number,
      speakerKey: string | null,
      myKey: string,
      speakerPos: { x: number; z: number } | null
    ) => {
      const gy = groundHeightAt(motion.x, motion.z) + (ACTOR_GROUND_LIFT[myKey] ?? 0);
      rig.root.position.set(motion.x, gy, motion.z);

      // Squash & stretch recovery
      motion.squashY = THREE.MathUtils.damp(motion.squashY, 1.0, 9.0, dt);
      motion.squashXZ = THREE.MathUtils.damp(motion.squashXZ, 1.0, 9.0, dt);

      const isActiveSpeaker = speakerKey === myKey;
      const hasOtherSpeaker = speakerKey !== null && speakerKey !== myKey;
      const isTalking = isActiveSpeaker && motion.talkTimer > 0;
      const isSinging = (motion.emotion === 'singing' || motion.danceTimer > 0) && !hasOtherSpeaker;
      const isSad = motion.emotion === 'sad';
      const isWorried = motion.emotion === 'worried';
      const isAngry = motion.emotion === 'angry';
      const isLoving = motion.emotion === 'loving';
      const isCurious = motion.emotion === 'curious';

      // Organic breathing, hopping & emotional sway (no stiff robot sine!)
      const breath = Math.sin(timeSec * 2.2 + motion.x * 0.7) * 0.032;
      const strideWave = Math.sin(motion.walkPhase * 9.5);
      const hopStep = moving ? Math.max(0, Math.sin(motion.walkPhase * 9.5)) * 0.19 : 0;
      const danceBounce = isSinging ? Math.abs(Math.sin(timeSec * 6.4 + motion.x * 0.5)) * 0.24 : 0;
      const talkBounce = isTalking && !moving ? Math.abs(Math.sin(timeSec * 7.2)) * 0.07 : 0;
      const tremble = isWorried ? Math.sin(timeSec * 28 + motion.x) * 0.035 : 0;

      rig.body.position.set(
        tremble,
        motion.yOffset + hopStep + danceBounce + talkBounce + breath * (isSad ? 0.4 : 1),
        0
      );
      rig.body.rotation.y = motion.facingYaw;

      // Forward lean when running, slight crouch when sad, joyful tilt when dancing
      const targetLeanX = moving ? 0.14 : isSad ? 0.18 : isTalking ? -0.06 : 0;
      const targetTiltZ = isSinging
        ? Math.sin(timeSec * 5.2 + motion.x) * 0.16
        : isLoving
          ? Math.sin(timeSec * 2.6 + motion.x) * 0.09
          : 0;

      rig.body.rotation.x = THREE.MathUtils.damp(rig.body.rotation.x, targetLeanX, 8, dt);
      rig.body.rotation.z = THREE.MathUtils.damp(rig.body.rotation.z, targetTiltZ, 8, dt);
      rig.body.scale.set(motion.squashXZ, motion.squashY, motion.squashXZ);

      // Contact shadow adjusts with altitude
      const shadowFade = THREE.MathUtils.clamp(1 - motion.yOffset * 0.25, 0.28, 1);
      rig.shadow.scale.setScalar(shadowFade);
      (rig.shadow.material as THREE.MeshBasicMaterial).opacity = 0.7 * shadowFade;

      // Ground golden spotlight ring ONLY under the character who is currently speaking!
      if (rig.speakerRing) {
        rig.speakerRing.visible = isActiveSpeaker;
        if (isActiveSpeaker) {
          const ringPulse = 1 + Math.sin(timeSec * 5.2) * 0.08;
          rig.speakerRing.scale.setScalar(ringPulse);
        }
      }

      // Natural limbs & expressive gesture arcs (ONLY active speaker gestures while talking; listeners stay calm!)
      if (rig.legL) rig.legL.rotation.x = moving ? strideWave * 0.75 : isSinging ? -Math.sin(timeSec * 6.4) * 0.25 : 0;
      if (rig.legR) rig.legR.rotation.x = moving ? -strideWave * 0.75 : isSinging ? Math.sin(timeSec * 6.4) * 0.25 : 0;

      if (rig.armL && rig.armR) {
        if (motion.washFaceTimer > 0 && !moving) {
          // Cute morning face-washing paw rubs near cheeks!
          rig.armL.rotation.x = -1.68 + Math.sin(timeSec * 14) * 0.28;
          rig.armR.rotation.x = -1.68 + Math.cos(timeSec * 14) * 0.28;
          rig.armL.rotation.z = 0.28 + Math.cos(timeSec * 11) * 0.14;
          rig.armR.rotation.z = -0.28 - Math.sin(timeSec * 11) * 0.14;
        } else if (isTalking) {
          // Clear, expressive speaking hand gestures ONLY on the character who is talking!
          rig.armL.rotation.x = -0.68 + Math.sin(timeSec * 7.5) * 0.52;
          rig.armR.rotation.x = -0.58 + Math.cos(timeSec * 6.8) * 0.48;
          rig.armL.rotation.z = 0.32 + Math.sin(timeSec * 4.5) * 0.14;
          rig.armR.rotation.z = -0.32 - Math.cos(timeSec * 4.5) * 0.14;
        } else if (hasOtherSpeaker) {
          // Listeners stay calm & attentive (no distracting arm waving while someone else speaks)
          rig.armL.rotation.x = moving ? -strideWave * 0.6 : isLoving ? -0.45 : 0.05;
          rig.armR.rotation.x = moving ? strideWave * 0.6 : isLoving ? -0.45 : 0.05;
          rig.armL.rotation.z = isLoving ? 0.22 : 0.08;
          rig.armR.rotation.z = isLoving ? -0.22 : -0.08;
        } else if (isLoving) {
          // Warm open hug pose!
          rig.armL.rotation.x = -0.85;
          rig.armL.rotation.z = 0.45 + Math.sin(timeSec * 3) * 0.08;
          rig.armR.rotation.x = -0.85;
          rig.armR.rotation.z = -0.45 - Math.sin(timeSec * 3) * 0.08;
        } else if (isSinging) {
          rig.armL.rotation.x = -0.6 - Math.abs(Math.sin(timeSec * 6.4)) * 0.9;
          rig.armL.rotation.z = 0.35;
          rig.armR.rotation.x = -0.6 - Math.abs(Math.cos(timeSec * 6.4)) * 0.9;
          rig.armR.rotation.z = -0.35;
        } else if (isSad || isWorried) {
          rig.armL.rotation.x = isWorried ? -0.55 : 0.12;
          rig.armR.rotation.x = isWorried ? -0.55 : 0.12;
          rig.armL.rotation.z = -0.08;
          rig.armR.rotation.z = 0.08;
        } else {
          rig.armL.rotation.x = moving ? -strideWave * 0.65 : Math.sin(timeSec * 2.2) * 0.08;
          rig.armR.rotation.x = moving ? strideWave * 0.65 : -Math.sin(timeSec * 2.2) * 0.08;
          rig.armL.rotation.z = 0.08;
          rig.armR.rotation.z = -0.08;
        }
      }

      // Expressive Rabbit Ears (droop when sad, perk & bounce when happy/excited!)
      if (rig.earL && rig.earR) {
        const earDroop = isSad || isWorried ? 0.65 : 0;
        const earBounce = Math.sin(timeSec * 4.2 + motion.walkPhase) * 0.14 - motion.velY * 0.035;
        rig.earL.rotation.z = THREE.MathUtils.damp(rig.earL.rotation.z, 0.14 + earDroop, 7, dt);
        rig.earR.rotation.z = THREE.MathUtils.damp(rig.earR.rotation.z, -0.14 - earDroop, 7, dt);
        rig.earL.rotation.x = earBounce + (isSad ? 0.32 : 0);
        rig.earR.rotation.x = -earBounce * 0.8 + (isSad ? 0.32 : 0);
      }

      // Expressive Head Gaze (look toward whoever is speaking + emotional head tilt!)
      if (rig.head) {
        let desiredHeadYaw = Math.sin(timeSec * 1.1 + motion.x) * 0.12;
        if (speakerKey && speakerKey !== myKey && speakerPos) {
          const dx = speakerPos.x - motion.x;
          const dz = speakerPos.z - motion.z;
          const worldAngle = Math.atan2(dx, dz);
          let rel = worldAngle - motion.facingYaw;
          while (rel > Math.PI) rel -= Math.PI * 2;
          while (rel < -Math.PI) rel += Math.PI * 2;
          desiredHeadYaw = THREE.MathUtils.clamp(rel, -0.75, 0.75);
        }
        motion.headYaw = THREE.MathUtils.damp(motion.headYaw, desiredHeadYaw, 5, dt);
        rig.head.rotation.y = motion.headYaw;

        const targetHeadTiltZ = isCurious ? 0.24 : isLoving ? 0.12 : isSinging ? Math.sin(timeSec * 4.5) * 0.14 : 0;
        const targetHeadPitchX = isSad ? 0.26 : isTalking ? Math.sin(timeSec * 9) * 0.1 : isCurious ? -0.1 : 0;
        rig.head.rotation.z = THREE.MathUtils.damp(rig.head.rotation.z, targetHeadTiltZ, 7, dt);
        rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, targetHeadPitchX, 7, dt);
      }

      // Natural Eye Blinking
      motion.blinkTimer -= dt;
      if (motion.blinkTimer <= 0) {
        motion.blinkAmount = 1.0;
        motion.blinkTimer = 2.6 + Math.random() * 2.8;
      } else {
        motion.blinkAmount = Math.max(0, motion.blinkAmount - dt * 7.5);
      }
      const lidScale = Math.max(
        isSad ? 0.42 : isLoving ? 0.26 : 0.08,
        motion.blinkAmount
      );
      if (rig.eyelidL) rig.eyelidL.scale.y = lidScale;
      if (rig.eyelidR) rig.eyelidR.scale.y = lidScale;

      // Expressive 3D Eyebrows
      if (rig.browL && rig.browR) {
        let browTilt = 0;
        if (isSad || isWorried) browTilt = -0.36;
        else if (isAngry) browTilt = 0.38;
        else if (isCurious) browTilt = 0.18;
        else if (isLoving) browTilt = -0.14;
        rig.browL.rotation.z = Math.PI / 2 + browTilt;
        rig.browR.rotation.z = Math.PI / 2 - (isCurious ? -0.1 : browTilt);
      }

      // Expressive 3D Mouth / Duck Bill (ONLY the active speaker moves their mouth while talking!)
      if (rig.mouth) {
        const isBillJaw = myKey === 'ducky' || myKey === 'poorBird';
        if (isTalking || (isSinging && !hasOtherSpeaker)) {
          const speakOpen = 0.65 + Math.abs(Math.sin(timeSec * 13.5)) * 1.15;
          rig.mouth.scale.set(1.05, speakOpen, 1);
          rig.mouth.rotation.z = 0;
          rig.mouth.rotation.x = (isTalking || isBillJaw) ? (isBillJaw ? 0.36 : 0.25) * Math.abs(Math.sin(timeSec * 13.5)) : 0;
        } else if (isSad || isWorried) {
          rig.mouth.scale.set(0.85, 0.72, 1);
          rig.mouth.rotation.z = isBillJaw ? 0 : Math.PI;
          rig.mouth.rotation.x = isBillJaw ? 0.1 : 0;
        } else {
          rig.mouth.scale.set(1, 1, 1);
          rig.mouth.rotation.z = 0;
          rig.mouth.rotation.x = 0;
        }
      }

      // Wing Flapping (Ducky, PoorBird, Firefly — active speaker flaps energetically; listeners stay gentle!)
      if (rig.wingL && rig.wingR) {
        const flapFreq = isTalking ? 15 : isSinging || moving ? 12 : 4.5;
        const flapAmp = isTalking ? 0.56 : hasOtherSpeaker ? 0.08 : isSinging || moving ? 0.44 : 0.12;
        rig.wingL.rotation.z = Math.sin(timeSec * flapFreq) * flapAmp;
        rig.wingR.rotation.z = -Math.sin(timeSec * flapFreq) * flapAmp;
      }

      // Floating 3D Speech Bubble above Active Speaker + Emotion Badges
      if (rig.emoteSpeech) {
        rig.emoteSpeech.visible = isActiveSpeaker;
        if (isActiveSpeaker) {
          rig.emoteSpeech.position.y = 1.05 + Math.sin(timeSec * 4.8) * 0.09;
          rig.emoteSpeech.rotation.y = Math.sin(timeSec * 2.2) * 0.15;
        }
      }
      if (rig.emoteHeart) {
        rig.emoteHeart.visible = isLoving && !isActiveSpeaker;
        if (rig.emoteHeart.visible) {
          rig.emoteHeart.position.y = 0.88 + Math.sin(timeSec * 3.5) * 0.12;
          rig.emoteHeart.rotation.y = timeSec * 1.6;
        }
      }
      if (rig.emoteNote) {
        rig.emoteNote.visible = (isSinging || (motion.emotion === 'singing' && !hasOtherSpeaker)) && !isActiveSpeaker;
        if (rig.emoteNote.visible) {
          rig.emoteNote.position.y = 0.88 + Math.sin(timeSec * 5) * 0.14;
          rig.emoteNote.rotation.z = Math.sin(timeSec * 4) * 0.2;
        }
      }
      if (rig.emoteTear) {
        rig.emoteTear.visible = isSad;
        if (isSad) {
          rig.emoteTear.position.y = -0.05 - ((timeSec * 0.4) % 0.18);
        }
      }
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { screen: curScreen, episodeId: ep, sceneId: sc, skyMode: skMode, autoMode: isAuto } = propsRef.current;

      if (lastResetSeen !== resetTokenRef.current) {
        lastResetSeen = resetTokenRef.current;
        resetEpisodeProgress();
        setupSceneStage(ep, sc);
      } else if (lastSceneRef.current !== sc) {
        lastSceneRef.current = sc;
        setupSceneStage(ep, sc);
      }

      if (curScreen !== 'PAUSED') {
        elapsedTotal += dt;
      }

      // Handle UI commands
      if (pendingCommandRef.current && curScreen === 'PLAYING') {
        const cmd = pendingCommandRef.current;
        pendingCommandRef.current = null;
        const isPapaHero = ep === 1 && (sc === 12 || sc === 13);
        const heroKey = isPapaHero ? 'papa' : 'bobo';
        if (cmd.type === 'JUMP') {
          jumpActor(heroKey, 7.6);
        } else if (cmd.type === 'STEP') {
          actors[heroKey].targetX = THREE.MathUtils.clamp(actors[heroKey].x + (cmd.dx ?? 0) * 2.2, -10.2, 9.2);
          actors[heroKey].targetZ = THREE.MathUtils.clamp(actors[heroKey].z + (cmd.dz ?? 0) * 2.2, -6.5, 6);
        } else if (cmd.type === 'NEXT_LINE') {
          advanceNextLine();
        } else if (cmd.type === 'ADVANCE_ACTION') {
          if (ep === 1) {
            if (sc === 1) {
              if (!sim.ep1.faceWashed) triggerInteraction('prop:washbasin');
              else if (!sim.house.windowOpen) triggerInteraction('prop:housewindow');
              else if (!sim.house.doorOpen) triggerInteraction('prop:housedoor');
              else triggerInteraction('prop:sun');
            } else if (sc === 2) triggerInteraction('prop:carrot');
            else if (sc === 3) triggerInteraction(!sim.ep1.carrotLifted ? 'prop:carrot' : 'char:ducky');
            else if (sc === 4 || sc === 6 || sc === 7 || sc === 8 || sc === 10 || sc === 11 || sc === 14) {
              triggerInteraction('char:bobo');
            } else if (sc === 5) triggerInteraction(!sim.ep1.bumpyGreeted ? 'char:bumpy' : 'prop:honeypot');
            else if (sc === 9) {
              if (sim.ep1.carrotCracks < 3) triggerInteraction('prop:carrot');
              else if (!sim.ep1.sharedWith.bobo) triggerInteraction('char:bobo');
              else if (!sim.ep1.sharedWith.ducky) triggerInteraction('char:ducky');
              else triggerInteraction('char:bumpy');
            } else if (sc === 12) triggerInteraction('char:poorbird');
            else if (sc === 13) triggerInteraction('char:snake');
          } else {
            if (sc === 1) triggerInteraction('char:bobo');
            else if (sc === 2) triggerInteraction(!sim.ep2.duckyWoken ? 'char:ducky' : 'char:bumpy');
            else if (sc === 3) {
              const nextIdx = sim.ep2.sparklesCollected.findIndex((c) => !c);
              triggerInteraction('prop:sparklestar', undefined, nextIdx >= 0 ? nextIdx : 0);
            } else if (sc === 4) triggerInteraction('prop:giantleaf');
            else if (sc === 5) triggerInteraction('prop:mountain');
            else triggerInteraction('char:bobo');
          }
        }
      }

      // Keyboard movement
      if (curScreen === 'PLAYING') {
        const isPapaHero = ep === 1 && (sc === 12 || sc === 13);
        const hero = isPapaHero ? actors.papa : actors.bobo;
        let moveX = 0;
        let moveZ = 0;
        if (keys['a'] || keys['arrowleft']) moveX -= 1;
        if (keys['d'] || keys['arrowright']) moveX += 1;
        if (keys['w'] || keys['arrowup']) moveZ -= 1;
        if (keys['s'] || keys['arrowdown']) moveZ += 1;
        if (moveX !== 0 || moveZ !== 0) {
          const len = Math.hypot(moveX, moveZ);
          hero.targetX = THREE.MathUtils.clamp(hero.x + (moveX / len) * 2.5 * dt * 2.8, -10.2, 9.5);
          hero.targetZ = THREE.MathUtils.clamp(hero.z + (moveZ / len) * 2.5 * dt * 2.8, -7.2, 6.2);
        }
      }

      // Rich Story Line & ~20-Minute Musical Scene Pacing (when playing in Auto Bobo mode)
      if (curScreen === 'PLAYING') {
        sim.sceneElapsed += dt;
        const scenes = getEpisodeScenes(ep);
        const curMeta = scenes.find((s) => s.id === sc);
        const lines = curMeta?.lines ?? [];
        const maxScene = ep === 2 ? 6 : 14;

        // Play through emotional lines naturally across ~85-90s per scene (~20 min total)
        const someoneSpeaking = (Object.values(actors) as ActorMotion[]).some((m) => m.talkTimer > 0.25);
        sim.lineTimer -= dt;
        if (sim.lineTimer <= 0 && lines.length > 0) {
          if (someoneSpeaking) {
            sim.lineTimer = 0.7;
          } else {
            sim.lineTimer = ep === 1 ? 9.2 : 6.8;
            if (sim.sceneLineIndex + 1 < lines.length) {
              sim.sceneLineIndex += 1;
              const nextL = lines[sim.sceneLineIndex];
              speakLine(nextL.speaker, nextL.text, nextL.emotion ?? 'happy', isAuto);
            } else if (curMeta?.songKey) {
              const repeatIdx = Math.floor(Math.random() * lines.length);
              const l = lines[repeatIdx];
              if (isAuto && Math.random() < 0.45) {
                speakLine(l.speaker, l.text, 'singing', true);
              }
            }
          }
        }

        // Autonomous Heroine Bobo AI
        if (isAuto) {
          const isPapaHero = ep === 1 && (sc === 12 || sc === 13);
          const heroKey = isPapaHero ? 'papa' : 'bobo';
          const hero = actors[heroKey];

          sim.autoDecisionTimer -= dt;
          if (sim.autoDecisionTimer <= 0) {
            sim.autoDecisionTimer = 2.6 + Math.random() * 1.4;
            const choosesToTalk = Math.random() < 0.6;

            // Episode 1 ~86s per scene x 14 scenes = ~20 minutes full musical story!
            const targetSceneDurationSec = ep === 1 ? (curMeta?.songKey ? 92 : 84) : 28;
            const allLinesHeard = sim.sceneLineIndex >= Math.max(0, lines.length - 1);

            if (sim.goalCompleted && allLinesHeard && sim.sceneElapsed >= targetSceneDurationSec && sc < maxScene) {
              sim.boboDecisionLabel = 'Bobo hopped onward to the next scene';
              propsRef.current.onChangeScene((sc + 1) as SceneId);
            } else if (!sim.goalCompleted && (sim.sceneElapsed > 18 || (ep === 1 && sc === 1 && sim.sceneElapsed > 5.5))) {
              // Guide Bobo/Papa to complete scene goal naturally
              let nextTag = 'char:bobo';
              let destX = (Math.random() - 0.5) * 4;
              let destZ = 1.0;
              let pIdx: number | undefined;
              let sIdx: number | undefined;

              if (ep === 1) {
                if (sc === 1) {
                  if (!sim.ep1.faceWashed) {
                    nextTag = 'prop:washbasin';
                    destX = RABBIT_HOME_POS.washWorldX - 0.55;
                    destZ = RABBIT_HOME_POS.washWorldZ + 0.45;
                  } else if (!sim.house.windowOpen) {
                    nextTag = 'prop:housewindow';
                    destX = RABBIT_HOME_POS.childRoomX + 0.2;
                    destZ = 0.55;
                  } else if (!sim.house.doorOpen) {
                    nextTag = 'prop:housedoor';
                    destX = RABBIT_HOME_POS.outsideDoorX + 0.45;
                    destZ = 1.05;
                  } else {
                    nextTag = 'prop:sun';
                    destX = -1.3;
                    destZ = 1.1;
                  }
                } else if (sc === 2) { nextTag = 'prop:carrot'; destX = -5.4; destZ = -2.1; }
                else if (sc === 3) {
                  if (!sim.ep1.carrotLifted) { nextTag = 'prop:carrot'; destX = -2.2; destZ = 0.8; }
                  else { nextTag = 'char:ducky'; destX = actors.ducky.x - 0.8; destZ = actors.ducky.z + 0.4; }
                } else if (sc === 5) {
                  if (!sim.ep1.bumpyGreeted) { nextTag = 'char:bumpy'; destX = actors.bumpy.x - 1.1; destZ = actors.bumpy.z + 0.4; }
                  else { nextTag = 'prop:honeypot'; destX = honeyPot.position.x - 0.9; destZ = honeyPot.position.z + 0.4; }
                } else if (sc === 9) {
                  if (sim.ep1.carrotCracks < 3) { nextTag = 'prop:carrot'; destX = 0; destZ = 0.6; }
                  else if (!sim.ep1.sharedWith.bobo) { nextTag = 'prop:piece'; pIdx = 0; destX = piecePositions[0].x; destZ = piecePositions[0].z; }
                  else if (!sim.ep1.sharedWith.ducky) { nextTag = 'prop:piece'; pIdx = 1; destX = piecePositions[1].x; destZ = piecePositions[1].z; }
                  else { nextTag = 'prop:piece'; pIdx = 2; destX = piecePositions[2].x; destZ = piecePositions[2].z; }
                } else if (sc === 12) {
                  nextTag = 'char:poorbird'; destX = actors.poorBird.x - 1.0; destZ = actors.poorBird.z + 0.5;
                } else if (sc === 13) {
                  nextTag = 'char:snake'; destX = actors.snake.x - 1.1; destZ = actors.snake.z + 0.6;
                }
              } else {
                if (sc === 1) { nextTag = 'char:bobo'; destX = -2.2; destZ = 1.2; }
                else if (sc === 2) {
                  if (!sim.ep2.duckyWoken) { nextTag = 'char:ducky'; destX = actors.ducky.x - 0.9; destZ = actors.ducky.z + 0.4; }
                  else { nextTag = 'char:bumpy'; destX = actors.bumpy.x - 1.1; destZ = actors.bumpy.z + 0.4; }
                } else if (sc === 3) {
                  const idx = sim.ep2.sparklesCollected.findIndex((c) => !c);
                  sIdx = idx >= 0 ? idx : 0;
                  nextTag = 'prop:sparklestar';
                  destX = trailCoords[sIdx][0]; destZ = trailCoords[sIdx][1];
                } else if (sc === 4) {
                  nextTag = 'prop:giantleaf'; destX = giantLeaf.position.x - 1.0; destZ = giantLeaf.position.z + 0.6;
                } else if (sc === 5) {
                  nextTag = 'prop:mountain'; destX = 3.2; destZ = -3.8;
                }
              }

              hero.targetX = destX;
              hero.targetZ = destZ;
              if (Math.random() < 0.65 && !(ep === 1 && sc === 1 && !sim.house.doorOpen)) jumpActor(heroKey, 6.8);

              if (choosesToTalk && !someoneSpeaking) {
                sim.boboDecisionLabel = isPapaHero ? 'Papa & Bobo chose to speak' : 'Bobo chose to speak & hop';
                triggerInteraction(nextTag, pIdx, sIdx);
              } else {
                sim.boboDecisionLabel = 'Bobo chose quiet playful hopping';
                if (!someoneSpeaking && Math.hypot(hero.x - destX, hero.z - destZ) < 2.2) {
                  triggerInteraction(nextTag, pIdx, sIdx);
                }
              }
            } else if (ep === 1 && sc === 1 && !sim.house.doorOpen) {
              // Stay cozy inside the burrow until Bobo washes her face and opens the door
              hero.targetX = !sim.ep1.faceWashed ? RABBIT_HOME_POS.washWorldX - 0.55 : RABBIT_HOME_POS.childRoomX;
              hero.targetZ = !sim.ep1.faceWashed ? RABBIT_HOME_POS.washWorldZ + 0.45 : 0.9;
              sim.boboDecisionLabel = !sim.ep1.faceWashed
                ? 'Bobo is getting ready in her room'
                : 'Bobo is greeting Mama & Papa';
            } else {
              // Playful wandering, visiting visible Mama/Papa/friends, hugging & dancing with emotion!
              const friendKeys: (keyof typeof actors)[] =
                ep === 1
                  ? sc >= 5
                    ? ['mama', 'papa', 'ducky', 'bumpy']
                    : sc >= 3
                      ? ['mama', 'papa', 'ducky']
                      : ['mama', 'papa']
                  : sc >= 2
                    ? ['ducky', 'bumpy']
                    : ['bobo'];
              const pickFriend = actors[friendKeys[Math.floor(Math.random() * friendKeys.length)]];
              hero.targetX = THREE.MathUtils.clamp(pickFriend.x + (Math.random() - 0.5) * 2.2, -3.2, 7.2);
              hero.targetZ = THREE.MathUtils.clamp(pickFriend.z + (Math.random() - 0.5) * 1.8, -4, 4.5);
              if (curMeta?.songKey || Math.random() < 0.55) {
                jumpActor(heroKey, 6.9);
              }
              if (choosesToTalk) {
                sim.boboDecisionLabel = curMeta?.songKey
                  ? 'Bobo is singing & dancing with family'
                  : 'Bobo chose to talk with friends';
              } else {
                sim.boboDecisionLabel = 'Bobo chose quiet play & listening';
              }
            }
          }
        } else {
          sim.boboDecisionLabel = 'Manual control active';
        }
      }

      // Physics, Solid Obstacle Avoidance & Character-to-Character Body Separation
      const getVisibleActorsMap = (): Record<keyof typeof actors, boolean> => {
        const showEp1 = ep === 1;
        return {
          bobo: curScreen === 'TITLE_MENU' || !(ep === 1 && (sc === 11 || sc === 12)),
          ducky:
            curScreen === 'TITLE_MENU' ||
            (ep === 1 && sc >= 3 && sc !== 11 && sc !== 12) ||
            (ep === 2 && sc >= 2),
          bumpy:
            curScreen === 'TITLE_MENU' ||
            (ep === 1 && sc >= 5 && sc !== 11 && sc !== 12) ||
            (ep === 2 && sc >= 2),
          papa: showEp1,
          mama: showEp1 && sc !== 13,
          snake: showEp1 && (sc === 10 || (sc === 13 && !sim.ep1.childrenFreed)),
          poorBird: showEp1 && (sc === 12 || sc === 14),
          twinkle: false as never, // not in actors map
          firefly: ep === 2 && (sc >= 4 || curScreen === 'TITLE_MENU'),
        } as unknown as Record<keyof typeof actors, boolean>;
      };
      const visibleMap = getVisibleActorsMap();

      if (sim.car.hornFlash > 0) {
        sim.car.hornFlash = Math.max(0, sim.car.hornFlash - dt);
      }
      if (sim.car.driving && curScreen !== 'PAUSED') {
        const carWaypoints: [number, number][] = [
          [FAMILY_CAR_HOME.x, FAMILY_CAR_HOME.z],
          [-2.0, 3.95],
          [1.8, 3.85],
          [2.1, 2.65],
          [-2.4, 2.9],
          [-3.8, 3.6],
        ];
        const [tx, tz] = carWaypoints[sim.car.waypointIdx % carWaypoints.length];
        const cdx = tx - sim.car.x;
        const cdz = tz - sim.car.z;
        const cdist = Math.hypot(cdx, cdz);
        if (cdist < 0.25) {
          sim.car.waypointIdx = (sim.car.waypointIdx + 1) % carWaypoints.length;
        } else {
          const cStep = Math.min(cdist, 2.85 * dt);
          sim.car.x += (cdx / cdist) * cStep;
          sim.car.z += (cdz / cdist) * cStep;
          sim.car.wheelSpin += cStep * 3.8;
          const desiredYaw = Math.atan2(cdx, cdz);
          let cDiff = desiredYaw - sim.car.yaw;
          while (cDiff > Math.PI) cDiff -= Math.PI * 2;
          while (cDiff < -Math.PI) cDiff += Math.PI * 2;
          sim.car.yaw += cDiff * Math.min(1, dt * 5.2);
        }
      }

      const dynamicColliders: WorldCollider[] = [
        {
          id: 'prop-family-car',
          kind: 'prop',
          x: sim.car.x,
          z: sim.car.z,
          radius: 1.08,
          height: 1.3,
        },
      ];
      if (honeyPot.visible) {
        dynamicColliders.push({
          id: 'prop-honeypot',
          kind: 'prop',
          x: honeyPot.position.x,
          z: honeyPot.position.z,
          radius: 0.6,
          height: 0.9,
        });
      }
      if (carrotProp.visible) {
        dynamicColliders.push({
          id: 'prop-carrot',
          kind: 'prop',
          x: carrotProp.position.x,
          z: carrotProp.position.z,
          radius: 0.44,
          height: 1.25,
        });
      }
      if (snakeCave.visible) {
        // Left, right & back rock walls of the cave (keeps kids inside and blocks crossing rock walls)
        dynamicColliders.push(
          { id: 'cave-wall-l', kind: 'cave', x: 4.8 - 1.65, z: -4.4, radius: 0.65, height: 2.2 },
          { id: 'cave-wall-r', kind: 'cave', x: 4.8 + 1.65, z: -4.4, radius: 0.65, height: 2.2 },
          { id: 'cave-wall-b', kind: 'cave', x: 4.8, z: -5.65, radius: 1.2, height: 2.4 }
        );
      }
      const allStaticColliders = [
        ...world.colliders,
        ...world.getHouseColliders(sim.house.doorOpen),
        ...dynamicColliders,
      ];

      const actorEntries = Object.entries(actors) as [keyof typeof actors, ActorMotion][];
      const movingMap: Record<string, boolean> = {};
      const activeSpeakerKey = speakerToActorKey(sim.speaker);

      for (const [key, a] of actorEntries) {
        if (a.talkTimer > 0) a.talkTimer = Math.max(0, a.talkTimer - dt);
        if (a.danceTimer > 0) a.danceTimer = Math.max(0, a.danceTimer - dt);
        if (a.washFaceTimer > 0) a.washFaceTimer = Math.max(0, a.washFaceTimer - dt);

        const myRadius = ACTOR_RADII[key] ?? 0.52;
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        let moving = false;

        if (dist > 0.08 && curScreen !== 'PAUSED') {
          moving = true;
          const speed = key === 'bobo' || key === 'papa' ? 3.8 : 2.5;
          const step = Math.min(dist, speed * dt);
          const prevX = a.x;
          const prevZ = a.z;
          a.x += (dx / dist) * step;
          a.z += (dz / dist) * step;
          a.walkPhase += dt * 1.45;

          // Resolve solid collision against stones, trees & props (cannot walk/cross inside!)
          for (const col of allStaticColliders) {
            // Skip cave walls for captive kids before rescue so they stay posed inside cave
            if (col.kind === 'cave' && ep === 1 && sc === 13 && !sim.ep1.childrenFreed && (key === 'bobo' || key === 'ducky' || key === 'bumpy')) {
              continue;
            }
            // If actor jumped high enough over a stone/prop, allow clearing over it!
            if (a.yOffset >= col.height - 0.08) continue;

            const ox = a.x - col.x;
            const oz = a.z - col.z;
            const d = Math.hypot(ox, oz);
            const minD = col.radius + myRadius;
            if (d < minD) {
              const nx = d > 0.0001 ? ox / d : 0;
              const nz = d > 0.0001 ? oz / d : 1;
              a.x = col.x + nx * minD;
              a.z = col.z + nz * minD;

              // If destination itself lies inside this obstacle, relocate target cleanly to the perimeter
              const txOff = a.targetX - col.x;
              const tzOff = a.targetZ - col.z;
              const tDist = Math.hypot(txOff, tzOff);
              if (tDist < minD && !(col.kind === 'stone' && col.topFlat && a.yOffset > 0.1)) {
                const tnx = tDist > 0.0001 ? txOff / tDist : nx;
                const tnz = tDist > 0.0001 ? tzOff / tDist : nz;
                a.targetX = col.x + tnx * (minD + 0.06);
                a.targetZ = col.z + tnz * (minD + 0.06);
              }

              // Slide smoothly around obstacle instead of sticking
              const dirDot = (dx / dist) * nx + (dz / dist) * nz;
              if (dirDot < -0.15) {
                const tangX = -nz;
                const tangZ = nx;
                const sign = (dx * tangX + dz * tangZ) >= 0 ? 1 : -1;
                a.x += tangX * sign * step * 0.65;
                a.z += tangZ * sign * step * 0.65;
                if (col.kind === 'stone' && col.height < 0.78 && (key === 'bobo' || key === 'papa') && isAuto && a.yOffset <= 0.05) {
                  jumpActor(key, 7.6);
                }
              }
            }
          }

          // Re-clamp playable meadow & burrow bounds
          a.x = THREE.MathUtils.clamp(a.x, -10.4, 9.8);
          a.z = THREE.MathUtils.clamp(a.z, -7.6, 6.6);

          const movedX = a.x - prevX;
          const movedZ = a.z - prevZ;
          const yawX = Math.hypot(movedX, movedZ) > 0.002 ? movedX : dx;
          const yawZ = Math.hypot(movedX, movedZ) > 0.002 ? movedZ : dz;
          const targetYaw = Math.atan2(yawX, yawZ);
          let diff = targetYaw - a.facingYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.facingYaw += diff * Math.min(1, dt * 9.0);
        } else if (curScreen === 'PLAYING') {
          // When idle, turn gently toward the speaker or toward center/camera so they look alive!
          let lookYaw = 0.0;
          if (activeSpeakerKey && activeSpeakerKey !== key && visibleMap[activeSpeakerKey]) {
            const sp = actors[activeSpeakerKey];
            lookYaw = Math.atan2(sp.x - a.x, sp.z - a.z);
          } else {
            lookYaw = Math.atan2(-a.x * 0.35, 6.0 - a.z);
          }
          let diff = lookYaw - a.facingYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.facingYaw += diff * Math.min(1, dt * 3.2);
        }
        movingMap[key] = moving;

        // Compute supporting floor (ground = 0, or top of a flat stone if standing on it!)
        let supportFloor = 0;
        for (const col of allStaticColliders) {
          if (col.kind === 'stone' && col.topFlat) {
            const dTop = Math.hypot(a.x - col.x, a.z - col.z);
            if (dTop < col.radius + 0.14 && a.yOffset >= col.height - 0.16) {
              supportFloor = Math.max(supportFloor, col.height);
            }
          }
        }

        if (a.yOffset > supportFloor || a.velY !== 0) {
          a.wasAirborne = true;
          a.yOffset += a.velY * dt;
          a.velY -= 19.5 * dt;
          if (a.yOffset <= supportFloor) {
            a.yOffset = supportFloor;
            a.velY = 0;
            if (a.wasAirborne) {
              a.wasAirborne = false;
              a.squashY = 0.84;
              a.squashXZ = 1.14;
            }
          }
        }
      }

      // Solid Character-to-Character Body Collision (2 relaxation passes — nobody crosses inside another body!)
      const activeKeys = actorEntries
        .map(([k]) => k)
        .filter((k) => visibleMap[k] && !(k === 'firefly' && actors.firefly.yOffset > 0.5));

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < activeKeys.length; i++) {
          for (let j = i + 1; j < activeKeys.length; j++) {
            const kA = activeKeys[i];
            const kB = activeKeys[j];
            const a = actors[kA];
            const b = actors[kB];
            // If one character jumped high over the other, let them leap cleanly overhead!
            if (Math.abs(a.yOffset - b.yOffset) > 1.25) continue;

            const rA = ACTOR_RADII[kA] ?? 0.52;
            const rB = ACTOR_RADII[kB] ?? 0.52;
            const minDist = rA + rB;
            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const d = Math.hypot(dx, dz);

            if (d < minDist) {
              const nx = d > 0.0001 ? dx / d : 1;
              const nz = d > 0.0001 ? dz / d : 0;
              const overlap = minDist - d;
              // Heavier characters move less when bumped
              const weightA = kA === 'bumpy' || kA === 'papa' || kA === 'mama' ? 0.35 : 0.5;
              const weightB = kB === 'bumpy' || kB === 'papa' || kB === 'mama' ? 0.35 : 0.5;
              const wSum = weightA + weightB;
              a.x -= nx * overlap * (weightB / wSum);
              a.z -= nz * overlap * (weightB / wSum);
              b.x += nx * overlap * (weightA / wSum);
              b.z += nz * overlap * (weightA / wSum);

              // If either character was trying to walk directly into the other's body, settle cleanly at contact
              if (Math.hypot(a.targetX - b.x, a.targetZ - b.z) < minDist) {
                a.targetX = a.x;
                a.targetZ = a.z;
              }
              if (Math.hypot(b.targetX - a.x, b.targetZ - a.z) < minDist) {
                b.targetX = b.x;
                b.targetZ = b.z;
              }

              // Ensure separation doesn't push either character inside a stone or tree
              for (const [kCheck, mCheck] of [[kA, a], [kB, b]] as const) {
                const radCheck = ACTOR_RADII[kCheck] ?? 0.52;
                for (const col of allStaticColliders) {
                  if (mCheck.yOffset >= col.height - 0.08) continue;
                  const cx = mCheck.x - col.x;
                  const cz = mCheck.z - col.z;
                  const cd = Math.hypot(cx, cz);
                  const minC = col.radius + radCheck;
                  if (cd < minC) {
                    const cnx = cd > 0.0001 ? cx / cd : 0;
                    const cnz = cd > 0.0001 ? cz / cd : 1;
                    mCheck.x = col.x + cnx * minC;
                    mCheck.z = col.z + cnz * minC;
                  }
                }
              }
            }
          }
        }
      }

      if (ep === 2 && sim.ep2.moonRevealed && sim.ep2.moonRiseProgress < 1) {
        sim.ep2.moonRiseProgress = Math.min(1, sim.ep2.moonRiseProgress + dt * 0.55);
      }

      // Proximity triggers for manual play (calibrated outside solid body contact!)
      if (curScreen === 'PLAYING') {
        const bx = actors.bobo.x;
        const bz = actors.bobo.z;
        const px = actors.papa.x;
        const pz = actors.papa.z;
        if (ep === 1) {
          if (sc === 1 && !sim.ep1.faceWashed && Math.hypot(bx - RABBIT_HOME_POS.washWorldX, bz - RABBIT_HOME_POS.washWorldZ) < 1.15) {
            triggerInteraction('prop:washbasin');
          } else if (sc === 2 && !sim.ep1.carrotFound && Math.hypot(bx - carrotProp.position.x, bz - carrotProp.position.z) < 1.75) {
            triggerInteraction('prop:carrot');
          } else if (sc === 3 && !sim.ep1.duckyGreeted && Math.hypot(bx - actors.ducky.x, bz - actors.ducky.z) < 1.75) {
            triggerInteraction('char:ducky');
          } else if (sc === 5 && !sim.ep1.bumpyGreeted && Math.hypot(bx - actors.bumpy.x, bz - actors.bumpy.z) < 2.0) {
            triggerInteraction('char:bumpy');
          } else if (sc === 5 && !sim.ep1.honeyTapped && Math.hypot(bx - honeyPot.position.x, bz - honeyPot.position.z) < 1.75) {
            triggerInteraction('prop:honeypot');
          } else if (sc === 12 && !sim.ep1.birdAsked && Math.hypot(px - actors.poorBird.x, pz - actors.poorBird.z) < 1.85) {
            triggerInteraction('char:poorbird');
          }
        } else {
          if (sc === 2 && !sim.ep2.duckyWoken && Math.hypot(bx - actors.ducky.x, bz - actors.ducky.z) < 1.75) {
            triggerInteraction('char:ducky');
          } else if (sc === 2 && !sim.ep2.bumpyWoken && Math.hypot(bx - actors.bumpy.x, bz - actors.bumpy.z) < 2.0) {
            triggerInteraction('char:bumpy');
          } else if (sc === 3) {
            trailCoords.forEach(([sx, sz], idx) => {
              if (!sim.ep2.sparklesCollected[idx] && Math.hypot(bx - sx, bz - sz) < 1.4) {
                triggerInteraction('prop:sparklestar', undefined, idx);
              }
            });
          } else if (sc === 4 && !sim.ep2.leafLifted && Math.hypot(bx - giantLeaf.position.x, bz - giantLeaf.position.z) < 1.9) {
            triggerInteraction('prop:giantleaf');
          } else if (sc === 5 && !sim.ep2.moonRevealed && bz < -2.6) {
            triggerInteraction('prop:mountain');
          }
        }
      }

      // Environment Lighting & Sky Blending
      const showEp1 = ep === 1;
      const isNightAuto =
        skMode === 'NIGHT' ||
        (skMode === 'AUTO' && (ep === 2 || (ep === 1 && sc >= 10 && sc <= 13)));
      const wantRain = ep === 1 && (sc === 7 || (sc === 9 && !sim.goalCompleted));
      const wantRainbow =
        ep === 1 &&
        !wantRain &&
        (sc === 3 || sc === 4 || sc === 5 || sc === 6 || (sc === 9 && sim.goalCompleted) || sc === 14);

      sim.nightBlend = THREE.MathUtils.lerp(sim.nightBlend, isNightAuto ? 1 : 0, Math.min(1, dt * 3));
      sim.rainBlend = THREE.MathUtils.lerp(sim.rainBlend, wantRain ? 1 : 0, Math.min(1, dt * 3));
      sim.rainbowBlend = THREE.MathUtils.lerp(sim.rainbowBlend, wantRainbow ? 1 : 0, Math.min(1, dt * 3));
      soundEngine.setBgmNightMode(isNightAuto);

      const moonVisibleTarget =
        ep === 2
          ? sc <= 4
            ? 0
            : sc === 5
              ? sim.ep2.moonRevealed
                ? 1
                : 0
              : 1
          : isNightAuto
            ? 0.9
            : 0;
      sim.moonVisBlend = THREE.MathUtils.lerp(sim.moonVisBlend, moonVisibleTarget, Math.min(1, dt * 3));

      const moonY =
        ep === 2 && sc === 5 ? THREE.MathUtils.lerp(3.2, 11.4, sim.ep2.moonRiseProgress) : 11.4;

      world.update(elapsedTotal, dt, {
        nightAmount: sim.nightBlend,
        rainAmount: sim.rainBlend,
        sunAwake: ep === 1 && (sc > 1 || sim.ep1.sunAwake),
        rainbowAmount: sim.rainbowBlend,
        moonVisibleAmount: sim.moonVisBlend,
        moonPosition: { x: 8.5, y: moonY, z: -24.5 },
        celebrationBoost: sim.celebrationMode ? 1 : 0,
        doorOpen: sim.house.doorOpen,
        windowOpen: sim.house.windowOpen,
        houseLightOn: sim.house.lightOn,
        carX: sim.car.x,
        carZ: sim.car.z,
        carYaw: sim.car.yaw,
        carWheelSpin: sim.car.wheelSpin,
        carDriving: sim.car.driving,
        carHornFlash: sim.car.hornFlash,
      });

      // Visibility per scene
      boboRig.root.visible = curScreen === 'TITLE_MENU' || !(ep === 1 && (sc === 11 || sc === 12));
      duckyRig.root.visible =
        curScreen === 'TITLE_MENU' ||
        (ep === 1 && sc >= 3 && sc !== 11 && sc !== 12) ||
        (ep === 2 && sc >= 2);
      bumpyRig.root.visible =
        curScreen === 'TITLE_MENU' ||
        (ep === 1 && sc >= 5 && sc !== 11 && sc !== 12) ||
        (ep === 2 && sc >= 2);
      papaRig.root.visible = showEp1;
      mamaRig.root.visible = showEp1 && (sc !== 13);
      snakeRig.root.visible = showEp1 && (sc === 10 || (sc === 13 && !sim.ep1.childrenFreed));
      poorBirdRig.root.visible = showEp1 && (sc === 12 || sc === 14);
      twinkleRig.root.visible = curScreen === 'TITLE_MENU' || showEp1;
      fireflyRig.root.visible = ep === 2 && (sc >= 4 || curScreen === 'TITLE_MENU');

      if (boboRig.heldCarrot) {
        boboRig.heldCarrot.visible = showEp1 && ((sc === 3 && sim.ep1.carrotLifted) || (sc >= 4 && sc <= 6));
      }
      if (boboRig.heldPiece) boboRig.heldPiece.visible = showEp1 && sc === 9 && sim.ep1.sharedWith.bobo;
      if (duckyRig.heldPiece) duckyRig.heldPiece.visible = showEp1 && sc === 9 && sim.ep1.sharedWith.ducky;
      if (bumpyRig.heldPiece) bumpyRig.heldPiece.visible = showEp1 && sc === 9 && sim.ep1.sharedWith.bumpy;

      carrotProp.visible =
        showEp1 &&
        ((sc === 2 && !sim.ep1.carrotFound) ||
          (sc === 3 && !sim.ep1.carrotLifted) ||
          sc === 7 ||
          (sc === 9 && sim.ep1.carrotCracks < 3));
      if (carrotProp.visible) {
        if (sc === 2) carrotProp.position.set(-5.8, groundHeightAt(-5.8, -2.5) + 0.15, -2.5);
        else if (sc === 3) carrotProp.position.set(-2.2, groundHeightAt(-2.2, 0.8) + 0.2, 0.8);
        else carrotProp.position.set(0, groundHeightAt(0, 0.6) + 0.25, 0.6);
        carrotProp.rotation.y = elapsedTotal * 1.4;
      }

      honeyPot.visible = showEp1 && (sc === 5 || sc === 6 || sc === 14);
      snakeCave.visible = showEp1 && sc === 13;
      const cageBars = snakeCave.getObjectByName('cageBars');
      if (cageBars) cageBars.visible = !sim.ep1.childrenFreed;

      pieceProps.forEach((p, idx) => {
        p.visible = showEp1 && sc === 9 && sim.ep1.carrotCracks >= 3 && !sim.ep1.piecesCollected[idx];
        if (p.visible) {
          p.rotation.y = elapsedTotal * 2 + idx;
          p.position.y = groundHeightAt(p.position.x, p.position.z) + 0.35 + Math.sin(elapsedTotal * 3 + idx) * 0.1;
        }
      });

      sparkleTrail.forEach((sp, idx) => {
        sp.visible = ep === 2 && sc === 3 && !sim.ep2.sparklesCollected[idx];
        if (sp.visible) {
          sp.rotation.y = elapsedTotal * 2.5 + idx;
          sp.position.y =
            groundHeightAt(trailCoords[idx][0], trailCoords[idx][1]) + 0.45 + Math.sin(elapsedTotal * 4 + idx) * 0.12;
        }
      });

      giantLeaf.visible = ep === 2 && (sc === 3 || sc === 4);
      if (giantLeaf.visible) {
        const liftY = ep === 2 && sc === 4 && sim.ep2.leafLifted ? 1.45 : 0;
        const liftRot = ep === 2 && sc === 4 && sim.ep2.leafLifted ? -0.55 : 0;
        giantLeaf.position.y = THREE.MathUtils.lerp(
          giantLeaf.position.y,
          groundHeightAt(giantLeaf.position.x, giantLeaf.position.z) + liftY,
          Math.min(1, dt * 6)
        );
        giantLeaf.rotation.z = THREE.MathUtils.lerp(giantLeaf.rotation.z, liftRot, Math.min(1, dt * 6));
      }

      if (ep === 2 && sc >= 4 && sim.ep2.leafLifted) {
        actors.firefly.targetX = actors.bobo.x + Math.cos(elapsedTotal * 1.4) * 1.5;
        actors.firefly.targetZ = actors.bobo.z + Math.sin(elapsedTotal * 1.4) * 1.5;
        actors.firefly.yOffset = 0.65 + Math.sin(elapsedTotal * 2.6) * 0.25;
      }

      twinkleRig.root.position.set(
        Math.sin(elapsedTotal * 0.8) * 3.8,
        groundHeightAt(0, 0) + Math.sin(elapsedTotal * 1.9) * 0.45,
        -1.0 + Math.cos(elapsedTotal * 0.6) * 1.8
      );
      twinkleRig.body.rotation.y = Math.cos(elapsedTotal * 0.8) * 0.8;
      if (twinkleRig.wingL) twinkleRig.wingL.rotation.z = Math.sin(elapsedTotal * 16) * 0.55;
      if (twinkleRig.wingR) twinkleRig.wingR.rotation.z = -Math.sin(elapsedTotal * 16) * 0.55;

      const spKey = speakerToActorKey(sim.speaker);
      const spPos = spKey ? { x: actors[spKey].x, z: actors[spKey].z } : null;

      applyExpressiveRigTransform(boboRig, actors.bobo, movingMap.bobo, elapsedTotal, dt, spKey, 'bobo', spPos);
      applyExpressiveRigTransform(duckyRig, actors.ducky, movingMap.ducky, elapsedTotal, dt, spKey, 'ducky', spPos);
      applyExpressiveRigTransform(bumpyRig, actors.bumpy, movingMap.bumpy, elapsedTotal, dt, spKey, 'bumpy', spPos);
      applyExpressiveRigTransform(papaRig, actors.papa, movingMap.papa, elapsedTotal, dt, spKey, 'papa', spPos);
      applyExpressiveRigTransform(mamaRig, actors.mama, movingMap.mama, elapsedTotal, dt, spKey, 'mama', spPos);
      applyExpressiveRigTransform(poorBirdRig, actors.poorBird, movingMap.poorBird, elapsedTotal, dt, spKey, 'poorBird', spPos);
      applyExpressiveRigTransform(fireflyRig, actors.firefly, movingMap.firefly, elapsedTotal, dt, spKey, 'firefly', spPos);
      applyExpressiveRigTransform(snakeRig, actors.snake, movingMap.snake, elapsedTotal, dt, spKey, 'snake', spPos);

      if (snakeRig.segments) {
        snakeRig.segments.forEach((seg, idx) => {
          seg.position.x = Math.sin(elapsedTotal * 4.5 - idx * 0.7) * 0.3;
        });
      }

      for (let i = 0; i < burstPool.length; i++) {
        const b = burstPool[i];
        if (b.life > 0) {
          b.life -= dt;
          b.mesh.position.addScaledVector(b.vel, dt);
          b.vel.y -= 8.5 * dt;
          b.mesh.rotation.y += dt * 5;
          b.mesh.scale.setScalar(Math.max(0.01, b.life / b.maxLife));
          if (b.life <= 0) b.mesh.visible = false;
        }
      }

      if (curScreen === 'TITLE_MENU') {
        const orbitX = Math.sin(elapsedTotal * 0.25) * 4.2;
        const orbitZ = 12.2 + Math.cos(elapsedTotal * 0.25) * 1.4;
        camera.position.set(orbitX, 4.4, orbitZ);
        camera.lookAt(0, 1.5, -1.5);
      } else {
        const isPapaHero = ep === 1 && (sc === 12 || sc === 13);
        const focus = isPapaHero ? actors.papa : actors.bobo;
        const activeSp = spKey && spKey !== (isPapaHero ? 'papa' : 'bobo') ? actors[spKey] : null;
        const camAnchorX = activeSp ? focus.x * 0.55 + activeSp.x * 0.45 : focus.x;
        const camAnchorZ = activeSp ? focus.z * 0.55 + activeSp.z * 0.45 : focus.z;
        const focusY = groundHeightAt(camAnchorX, camAnchorZ);
        scratchCamTarget.set(camAnchorX * 0.55, focusY + 4.3 + focus.yOffset * 0.25, camAnchorZ * 0.45 + 11.4);
        scratchCamLook.set(camAnchorX * 0.5, focusY + 1.3, camAnchorZ * 0.35 - 1.2);
        camera.position.lerp(scratchCamTarget, Math.min(1, dt * 3.5));
        camera.lookAt(scratchCamLook);
      }

      renderer.render(scene, camera);

      const activeControlChar: 'Bobo' | 'Papa' = ep === 1 && (sc === 12 || sc === 13) ? 'Papa' : 'Bobo';
      const hudHash = `${sim.speaker}|${sim.emotion}|${sim.dialogueText}|${sim.lyricText}|${sim.songTitle}|${sim.goalCompleted}|${sim.celebrationMode}|${activeControlChar}|${sim.boboDecisionLabel}`;
      if (hudHash !== sim.lastHudHash) {
        sim.lastHudHash = hudHash;
        propsRef.current.onHudUpdate({
          speaker: sim.speaker,
          emotion: sim.emotion,
          dialogueText: sim.dialogueText,
          lyricText: sim.lyricText,
          songTitle: sim.songTitle,
          goalCompleted: sim.goalCompleted,
          celebrationMode: sim.celebrationMode,
          activeControlChar,
          boboDecisionLabel: sim.boboDecisionLabel,
        });
      }

      if (isSoftwareGl) {
        afterDraw(glContext, tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(glContext, tick);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      onCanvasReady(null);
      world.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [onCanvasReady]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full overflow-hidden bg-gradient-to-b from-sky-400 via-emerald-200 to-emerald-600"
    >
      <canvas ref={canvasElRef} className="block h-full w-full cursor-pointer touch-none" />
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/85 text-white text-center px-6">
          <div className="rounded-2xl bg-slate-900 p-6 border border-white/15 max-w-sm">
            <p className="font-display text-xl font-bold">Restoring 3D Forest...</p>
            <p className="mt-1 text-sm text-slate-300">Your storybook scene is reloading automatically.</p>
          </div>
        </div>
      )}
    </div>
  );
};
