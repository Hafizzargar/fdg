import React from 'react';
import { Volume2, VolumeX, Play, Video, Square, Moon, Sun, CheckCircle2 } from 'lucide-react';
import { EpisodeId } from '../types/game';
import { EPISODE_META } from '../data/story';

interface TitleScreenProps {
  selectedEpisode: EpisodeId;
  onSelectEpisode: (ep: EpisodeId) => void;
  onStart: () => void;
  muted: boolean;
  onToggleMute: () => void;
  storiesCompleted: number;
  starsCollected: number;
  isRecording: boolean;
  recordingSeconds: number;
  onToggleRecord: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedEpisode,
  onSelectEpisode,
  onStart,
  muted,
  onToggleMute,
  storiesCompleted,
  starsCollected,
  isRecording,
  recordingSeconds,
  onToggleRecord,
}) => {
  const isNightEp = selectedEpisode === 2;

  return (
    <div className="relative z-30 flex h-full w-full flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 pointer-events-none">
      {/* Top Perimeter Strip: unboxed quiet progress + utility actions */}
      <div className="flex items-center justify-between gap-4 pointer-events-auto">
        <div
          className={`text-xs sm:text-sm font-extrabold tracking-wide tabular-nums ${
            isNightEp
              ? 'text-amber-100 drop-shadow-[0_1px_4px_rgba(15,23,42,0.85)]'
              : 'text-emerald-950 drop-shadow-[0_1px_2px_rgba(255,255,255,0.7)]'
          }`}
        >
          {storiesCompleted > 0 ? (
            <span>
              Stories Finished {storiesCompleted} <span aria-hidden="true">·</span> Stars {starsCollected}
            </span>
          ) : (
            <span>
              3D Interactive Storybook <span aria-hidden="true">·</span> Ages 2–5
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleRecord}
            aria-label={isRecording ? 'Stop video recording (V)' : 'Start video recording (V)'}
            className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-extrabold border-2 transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              isRecording
                ? 'bg-rose-600 border-rose-700 text-white shadow-[0_3px_0_#9F1239] hover:bg-rose-500'
                : 'bg-[#FFFDF7] border-amber-200 text-slate-900 shadow-[0_3px_0_rgba(180,83,9,0.22)] hover:bg-white'
            }`}
          >
            {isRecording ? <Square className="h-4 w-4 fill-white" /> : <Video className="h-4 w-4 text-rose-600" />}
            <span>{isRecording ? `Stop (V) · ${formatDuration(recordingSeconds)}` : 'Record (V)'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF7] border-2 border-amber-200 text-slate-900 shadow-[0_3px_0_rgba(180,83,9,0.22)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="h-5 w-5 text-slate-600" /> : <Volume2 className="h-5 w-5 text-emerald-700" />}
          </button>
        </div>
      </div>

      {/* Upper-Sky Storybook Wordmark — leaves center 3D meadow completely open */}
      <div className="flex flex-col items-center text-center pt-1 sm:pt-2 pointer-events-none">
        <div className="max-w-3xl px-2">
          <h1
            className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.04]"
            style={{
              textShadow: isNightEp
                ? '0 4px 0 #1E1B4B, 0 10px 26px rgba(15, 23, 42, 0.7)'
                : '0 4px 0 #14532D, 0 10px 24px rgba(15, 23, 42, 0.45)',
              textWrap: 'balance',
            }}
          >
            Bobo &amp; Friends 3D
          </h1>
          <p
            className={`mt-1.5 font-display text-lg sm:text-2xl font-bold ${
              isNightEp ? 'text-amber-200' : 'text-amber-100'
            }`}
            style={{ textShadow: '0 2px 10px rgba(15, 23, 42, 0.65)' }}
          >
            {EPISODE_META[selectedEpisode].title}
          </p>
        </div>
      </div>

      {/* Open Middle Viewport so 3D Characters, Trees, House, Car & Sky shine cleanly */}
      <div className="flex-1 min-h-14" />

      {/* Bottom Anchored Storybook Selection Dock & Primary Play CTA */}
      <div className="mx-auto w-full max-w-3xl flex flex-col items-center gap-3.5 pointer-events-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          {([1, 2] as EpisodeId[]).map((epId) => {
            const meta = EPISODE_META[epId];
            const active = selectedEpisode === epId;
            return (
              <button
                key={epId}
                type="button"
                onClick={() => onSelectEpisode(epId)}
                aria-pressed={active}
                className={`group flex items-center gap-3.5 rounded-2xl p-3.5 sm:p-4 text-left transition-all duration-150 cursor-pointer border-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                  active
                    ? 'bg-[#FFFDF7] border-amber-400 text-slate-900 -translate-y-0.5 shadow-[0_6px_0_#D97706,0_14px_26px_rgba(15,23,42,0.32)]'
                    : 'bg-slate-900/90 border-slate-700 text-white shadow-[0_4px_0_#0F172A] hover:bg-slate-900 hover:border-slate-500'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-transform duration-150 group-hover:scale-105 ${
                    epId === 2
                      ? active
                        ? 'bg-indigo-950 border-indigo-800 text-amber-300'
                        : 'bg-indigo-900 border-indigo-700 text-amber-200'
                      : active
                        ? 'bg-emerald-600 border-emerald-700 text-amber-200'
                        : 'bg-emerald-800 border-emerald-700 text-amber-200'
                  }`}
                >
                  {epId === 2 ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold ${
                        active ? 'text-amber-700' : 'text-amber-300'
                      }`}
                    >
                      {meta.badge} <span aria-hidden="true">·</span> {meta.sceneCount} Scenes
                    </span>
                    {active && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </div>
                  <div className="mt-0.5 font-display text-base sm:text-lg font-bold leading-snug truncate">
                    {meta.title}
                  </div>
                  <div
                    className={`mt-0.5 text-xs font-semibold truncate ${
                      active ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {epId === 1
                      ? '~20 Min · Mama & Papa Love, Respect, Songs & Car'
                      : 'Starry Night, Little Firefly & Mountain Moon'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Single Focal Primary CTA */}
        <button
          type="button"
          onClick={onStart}
          className="flex items-center justify-center gap-3 rounded-2xl bg-amber-400 border-2 border-amber-500 px-10 py-3.5 sm:py-4 font-display text-2xl sm:text-3xl font-bold text-amber-950 shadow-[0_6px_0_#B45309,0_14px_28px_rgba(15,23,42,0.42)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-300 active:translate-y-1 active:shadow-[0_2px_0_#B45309] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="h-7 w-7 fill-amber-950" />
          <span>Play {EPISODE_META[selectedEpisode].badge}</span>
        </button>

        {/* Quiet Single-Line Shortcuts Footer */}
        <p className="text-center text-xs font-bold text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
          Tap Grass, House or Bunny Car to Play · Space Jump · Auto Bobo · V Record · M Mute
        </p>
      </div>
    </div>
  );
};
