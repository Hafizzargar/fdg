import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Hand,
  MessageSquare,
  MessageSquareOff,
  Moon,
  Music,
  Pause,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Sun,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EpisodeId, SceneId, SkyTimeMode, StageHudState, StoryLine } from '../types/game';
import { EPISODE_META, getEpisodeScenes } from '../data/story';

interface StageHUDProps {
  episodeId: EpisodeId;
  sceneId: SceneId;
  hud: StageHudState;
  stars: number;
  muted: boolean;
  narrationOn: boolean;
  autoMode: boolean;
  skyMode: SkyTimeMode;
  isRecording: boolean;
  recordingSeconds: number;
  onToggleMute: () => void;
  onToggleNarration: () => void;
  onToggleAutoMode: () => void;
  onCycleSkyMode: () => void;
  onToggleRecord: () => void;
  onPause: () => void;
  onSelectEpisode: (ep: EpisodeId) => void;
  onSelectScene: (sc: SceneId) => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onJump: () => void;
  onInteractAction: () => void;
  onNextLine: () => void;
  onStepMove: (dx: number, dz: number) => void;
  onPlayAgain: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const SPEAKER_ACCENT: Record<StoryLine['speaker'], { badge: string; initial: string }> = {
  Bobo: { badge: 'bg-pink-500 text-white border-pink-600', initial: 'B' },
  Ducky: { badge: 'bg-amber-400 text-amber-950 border-amber-500', initial: 'D' },
  Bumpy: { badge: 'bg-orange-600 text-white border-orange-700', initial: 'U' },
  Papa: { badge: 'bg-blue-600 text-white border-blue-700', initial: 'P' },
  Mama: { badge: 'bg-rose-500 text-white border-rose-600', initial: 'M' },
  Twinkle: { badge: 'bg-fuchsia-500 text-white border-fuchsia-600', initial: 'T' },
  Snake: { badge: 'bg-purple-700 text-white border-purple-800', initial: 'S' },
  PoorBird: { badge: 'bg-sky-500 text-white border-sky-600', initial: 'B' },
  Firefly: { badge: 'bg-lime-400 text-lime-950 border-lime-500', initial: 'F' },
  Narrator: { badge: 'bg-emerald-600 text-white border-emerald-700', initial: 'N' },
};

export const StageHUD: React.FC<StageHUDProps> = ({
  episodeId,
  sceneId,
  hud,
  stars,
  muted,
  narrationOn,
  autoMode,
  skyMode,
  isRecording,
  recordingSeconds,
  onToggleMute,
  onToggleNarration,
  onToggleAutoMode,
  onCycleSkyMode,
  onToggleRecord,
  onPause,
  onSelectEpisode,
  onSelectScene,
  onPrevScene,
  onNextScene,
  onJump,
  onInteractAction,
  onNextLine,
  onStepMove,
  onPlayAgain,
}) => {
  const [dockExpanded, setDockExpanded] = useState(true);
  const [chapterOpen, setChapterOpen] = useState(false);

  const scenes = getEpisodeScenes(episodeId);
  const sceneMeta = scenes.find((s) => s.id === sceneId) ?? scenes[0];
  const maxScene = EPISODE_META[episodeId].sceneCount;

  const isNightTheme =
    skyMode === 'NIGHT' ||
    (skyMode === 'AUTO' && (episodeId === 2 || (episodeId === 1 && sceneId >= 10 && sceneId <= 13)));

  const surfaceCls = isNightTheme
    ? 'bg-slate-900/95 text-slate-50 border-2 border-slate-700 shadow-[0_4px_0_#0F172A,0_10px_22px_rgba(2,6,23,0.45)]'
    : 'bg-[#FFFDF7]/95 text-slate-900 border-2 border-amber-200 shadow-[0_4px_0_rgba(180,83,9,0.22),0_10px_22px_rgba(15,23,42,0.16)]';

  const subtleBtnCls = isNightTheme
    ? 'bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 shadow-[0_2px_0_#0F172A]'
    : 'bg-amber-50 border border-amber-200 text-slate-800 hover:bg-amber-100 shadow-[0_2px_0_rgba(180,83,9,0.16)]';

  const speakerMeta = SPEAKER_ACCENT[hud.speaker] ?? SPEAKER_ACCENT.Narrator;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top Perimeter Strip */}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        {/* Left Zone: Pause + Chapter Switcher + Stars */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause story"
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer shrink-0 ${surfaceCls}`}
          >
            <Pause className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setChapterOpen((o) => !o)}
            aria-expanded={chapterOpen}
            className={`flex h-10 items-center gap-2.5 rounded-xl px-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer ${surfaceCls}`}
          >
            <BookOpen className={`h-4 w-4 shrink-0 ${isNightTheme ? 'text-amber-300' : 'text-emerald-700'}`} />
            <div className="min-w-0 leading-none">
              <div
                className={`text-[11px] font-extrabold whitespace-nowrap ${
                  isNightTheme ? 'text-amber-300' : 'text-emerald-700'
                }`}
              >
                {EPISODE_META[episodeId].badge} <span aria-hidden="true">·</span> Scene {sceneId}/{maxScene}
              </div>
              <div className="mt-0.5 font-display text-sm font-bold leading-tight truncate max-w-[165px] sm:max-w-[240px]">
                {sceneMeta.title}
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-150 ${chapterOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <div
            aria-label={`Stars collected: ${stars}`}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-amber-400 border-2 border-amber-500 px-3 font-display text-sm font-bold text-amber-950 shadow-[0_3px_0_#B45309] tabular-nums shrink-0"
          >
            <Star className="h-4 w-4 fill-amber-950" />
            <span>{stars}</span>
          </div>
        </div>

        {/* Right Zone: Auto Bobo + Sky + Record (V) + Audio */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoMode}
            title="Give Heroine Bobo full permission to decide where to hop, talk or stay quiet, and play on her own"
            className={`flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-extrabold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap shrink-0 ${
              autoMode
                ? 'bg-fuchsia-600 border-2 border-fuchsia-700 text-white shadow-[0_3px_0_#86198F] hover:bg-fuchsia-500'
                : surfaceCls
            }`}
          >
            {autoMode ? <Bot className="h-4 w-4" /> : <Hand className="h-4 w-4" />}
            <span>{autoMode ? 'Auto Bobo: ON' : 'Manual Play'}</span>
          </button>

          <button
            type="button"
            onClick={onCycleSkyMode}
            title="Cycle sky lighting: Auto Story, Bright Day, or Starry Night"
            className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap shrink-0 ${
              skyMode === 'NIGHT'
                ? 'bg-indigo-700 border-2 border-indigo-800 text-amber-200 shadow-[0_3px_0_#312E81] hover:bg-indigo-600'
                : surfaceCls
            }`}
          >
            {skyMode === 'NIGHT' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{skyMode === 'AUTO' ? 'Sky: Auto' : skyMode === 'NIGHT' ? 'Night' : 'Day'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleRecord}
            aria-label={isRecording ? 'Stop video recording (V)' : 'Start video recording (V)'}
            className={`flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-extrabold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              isRecording
                ? 'bg-rose-600 border-2 border-rose-700 text-white shadow-[0_3px_0_#9F1239] hover:bg-rose-500'
                : surfaceCls
            }`}
          >
            {isRecording ? <Square className="h-3.5 w-3.5 fill-white" /> : <Video className="h-4 w-4 text-rose-500" />}
            <span>{isRecording ? `Stop (V) · ${formatDuration(recordingSeconds)}` : 'Record (V)'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleNarration}
            aria-label={narrationOn ? 'Turn character voice off' : 'Turn character voice on'}
            title={narrationOn ? 'Character Voices: ON' : 'Character Voices: OFF'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer shrink-0 ${surfaceCls}`}
          >
            {narrationOn ? <MessageSquare className="h-4 w-4" /> : <MessageSquareOff className="h-4 w-4 opacity-55" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute Audio (M)' : 'Mute Audio (M)'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer shrink-0 ${surfaceCls}`}
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>

        {/* Popover Episode & Scene Chapter Menu */}
        {chapterOpen && (
          <div
            className={`pointer-events-auto absolute left-12 top-12 z-40 w-[305px] sm:w-[365px] rounded-2xl p-3.5 shadow-2xl ${surfaceCls}`}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-current/15">
              <span className="font-display text-sm font-bold">Choose Episode &amp; Scene</span>
              <button
                type="button"
                onClick={() => setChapterOpen(false)}
                className="rounded-lg px-2 py-0.5 text-xs font-extrabold opacity-75 hover:opacity-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {([1, 2] as EpisodeId[]).map((ep) => (
                <button
                  key={ep}
                  type="button"
                  onClick={() => {
                    onSelectEpisode(ep);
                    setChapterOpen(false);
                  }}
                  className={`rounded-xl px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    episodeId === ep
                      ? 'bg-amber-400 border border-amber-500 text-amber-950'
                      : subtleBtnCls
                  }`}
                >
                  {ep === 1 ? 'Ep 1 · Rainbow Carrot' : 'Ep 2 · Missing Moon'}
                </button>
              ))}
            </div>

            <div className="mt-2.5 flex flex-col gap-1 max-h-60 overflow-y-auto pr-0.5">
              {scenes.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    onSelectScene(sc.id);
                    setChapterOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                    sc.id === sceneId
                      ? 'bg-emerald-600 text-white'
                      : subtleBtnCls
                  }`}
                >
                  <span className="truncate">
                    {sc.id}. {sc.title}
                  </span>
                  {sc.id === sceneId && <span className="text-[10px] font-extrabold shrink-0 ml-2">Playing</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Karaoke Sing-Along Banner */}
      {hud.celebrationMode && hud.lyricText && (
        <div className="mx-auto mt-2 max-w-2xl rounded-2xl bg-amber-400 px-5 py-2.5 text-center shadow-[0_5px_0_#B45309,0_14px_26px_rgba(15,23,42,0.3)] border-2 border-[#FFFDF7]">
          {hud.songTitle && (
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
              <Music className="h-3.5 w-3.5" />
              <span>{hud.songTitle}</span>
            </div>
          )}
          <p className="mt-0.5 font-display text-lg sm:text-2xl font-bold text-amber-950 leading-snug">
            {hud.lyricText}
          </p>
        </div>
      )}

      {/* Open Center 3D Stage */}
      <div className="flex-1" />

      {/* Bottom Collapsible Story & Movement Dock */}
      <div className="pointer-events-auto mx-auto w-full max-w-4xl">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockExpanded((v) => !v)}
            className={`relative z-10 flex items-center gap-1.5 rounded-t-xl px-4 py-1 text-xs font-extrabold cursor-pointer whitespace-nowrap border-2 border-b-0 ${
              isNightTheme
                ? 'bg-slate-900/95 text-amber-200 border-slate-700'
                : 'bg-[#FFFDF7]/95 text-slate-800 border-amber-200'
            } ${dockExpanded ? '-mb-[2px]' : 'rounded-b-xl border-b-2 shadow-md'}`}
          >
            {dockExpanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Story &amp; Controls</span>
              </>
            )}
          </button>
        </div>

        {dockExpanded && (
          <div className={`rounded-2xl p-3 sm:p-3.5 ${surfaceCls}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2.5 border-b border-current/10">
              {/* Speaker Portrait Crest & Dialogue */}
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 font-display text-lg font-bold shadow-sm ${speakerMeta.badge}`}
                >
                  {speakerMeta.initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span
                      className={`font-extrabold ${
                        isNightTheme ? 'text-amber-300' : 'text-emerald-700'
                      }`}
                    >
                      {hud.speaker === 'PoorBird' ? 'Poor Bird' : hud.speaker}
                    </span>
                    <span aria-hidden="true" className="opacity-40">·</span>
                    <span className="font-bold capitalize opacity-80">{hud.emotion}</span>
                    <span aria-hidden="true" className="opacity-40">·</span>
                    <span className="font-semibold opacity-75">{hud.boboDecisionLabel}</span>
                  </div>
                  <p className="mt-0.5 text-sm sm:text-base font-bold leading-snug">
                    {hud.dialogueText || sceneMeta.goalHint}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold opacity-65">{sceneMeta.goalHint}</p>
                </div>
              </div>

              {/* 3D Hop, Walk & Magic Controls */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onStepMove(-1, 0)}
                    aria-label="Walk left"
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold cursor-pointer transition-transform active:translate-y-0.5 ${subtleBtnCls}`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepMove(0, -1)}
                    aria-label="Walk forward"
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold cursor-pointer transition-transform active:translate-y-0.5 ${subtleBtnCls}`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepMove(0, 1)}
                    aria-label="Walk back"
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold cursor-pointer transition-transform active:translate-y-0.5 ${subtleBtnCls}`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepMove(1, 0)}
                    aria-label="Walk right"
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold cursor-pointer transition-transform active:translate-y-0.5 ${subtleBtnCls}`}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onJump}
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-500 border border-sky-600 px-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#0369A1] hover:bg-sky-400 active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowUp className="h-4 w-4" />
                  <span>Jump 3D</span>
                </button>

                <button
                  type="button"
                  onClick={onNextLine}
                  className={`flex h-10 items-center gap-1 rounded-xl px-3 text-xs sm:text-sm font-extrabold active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 ${subtleBtnCls}`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Talk</span>
                </button>

                <button
                  type="button"
                  onClick={onInteractAction}
                  className={`flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-extrabold active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.goalCompleted
                      ? 'bg-amber-400 border border-amber-500 text-amber-950 shadow-[0_3px_0_#B45309] hover:bg-amber-300'
                      : 'bg-emerald-600 border border-emerald-700 text-white shadow-[0_3px_0_#15803D] hover:bg-emerald-500'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Do Story Magic</span>
                </button>
              </div>
            </div>

            {/* Segmented Storybook Scene Stepper */}
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onPrevScene}
                disabled={sceneId <= 1}
                className={`flex h-9 items-center gap-1 rounded-xl px-3 text-xs font-extrabold disabled:opacity-35 cursor-pointer whitespace-nowrap shrink-0 ${subtleBtnCls}`}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>

              <div className="flex flex-1 items-center gap-1 max-w-lg" role="group" aria-label="Scene progress">
                {scenes.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectScene(s.id)}
                    title={`Scene ${s.id}: ${s.title}`}
                    aria-label={`Go to scene ${s.id}: ${s.title}`}
                    className={`h-2.5 flex-1 rounded-sm transition-all cursor-pointer ${
                      s.id === sceneId
                        ? 'bg-emerald-500 scale-y-125'
                        : s.id < sceneId
                          ? 'bg-amber-400 hover:bg-amber-300'
                          : isNightTheme
                            ? 'bg-slate-700 hover:bg-slate-600'
                            : 'bg-amber-100 hover:bg-amber-200'
                    }`}
                  />
                ))}
              </div>

              {sceneId < maxScene ? (
                <button
                  type="button"
                  onClick={onNextScene}
                  className={`flex h-9 items-center gap-1 rounded-xl px-3.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.goalCompleted
                      ? 'bg-amber-400 border border-amber-500 text-amber-950 shadow-[0_2px_0_#B45309] hover:bg-amber-300'
                      : subtleBtnCls
                  }`}
                >
                  <span>Next Scene</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPlayAgain}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-amber-400 border border-amber-500 px-3.5 text-xs font-extrabold text-amber-950 shadow-[0_2px_0_#B45309] hover:bg-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Play Again</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
