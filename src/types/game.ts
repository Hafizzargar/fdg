export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY';

export type EpisodeId = 1 | 2;

export type SceneId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14;

export type SkyTimeMode = 'AUTO' | 'DAY' | 'NIGHT';

export type CharacterId = 'bobo' | 'ducky' | 'bumpy' | 'twinkle';

export type EmotionType =
  | 'happy'
  | 'excited'
  | 'loving'
  | 'sad'
  | 'worried'
  | 'angry'
  | 'singing'
  | 'curious';

export type SongKey =
  | 'morning'
  | 'bunnyhop'
  | 'friends'
  | 'loveparents'
  | 'bravepapa'
  | 'finale'
  | 'ep2_moon';

export interface StoryLine {
  speaker:
    | 'Narrator'
    | 'Bobo'
    | 'Ducky'
    | 'Bumpy'
    | 'Twinkle'
    | 'Mama'
    | 'Papa'
    | 'Snake'
    | 'PoorBird'
    | 'Firefly';
  text: string;
  emotion?: EmotionType;
}

export interface SceneMeta {
  id: SceneId;
  title: string;
  goalHint: string;
  songKey?: SongKey;
  songTitle?: string;
  lines: StoryLine[];
}

export interface SongLyricLine {
  id: number;
  text: string;
  startBeat: number;
  endBeat: number;
}

export interface SaveProgress {
  storiesCompleted: number;
  starsCollected: number;
}

export interface RecordingOverlayState {
  screen: GameScreen;
  episodeId: EpisodeId;
  sceneId: SceneId;
  sceneTitle: string;
  speaker: string;
  dialogueText: string;
  lyricText: string;
}

export interface StageHudState {
  speaker: StoryLine['speaker'];
  emotion: EmotionType;
  dialogueText: string;
  lyricText: string;
  songTitle: string;
  goalCompleted: boolean;
  celebrationMode: boolean;
  activeControlChar: 'Bobo' | 'Papa';
  boboDecisionLabel: string;
}

export interface WorldCommand {
  id: number;
  type: 'JUMP' | 'ADVANCE_ACTION' | 'STEP' | 'NEXT_LINE';
  dx?: number;
  dz?: number;
}
