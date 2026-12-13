import React from 'react';
import { Play, RotateCcw, Home, Moon, Sun } from 'lucide-react';
import { EpisodeId } from '../types/game';
import { EPISODE_META } from '../data/story';

interface PauseModalProps {
  episodeId: EpisodeId;
  onResume: () => void;
  onRestart: () => void;
  onSwitchEpisode: (ep: EpisodeId) => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  episodeId,
  onResume,
  onRestart,
  onSwitchEpisode,
  onTitle,
}) => {
  const otherEpisode: EpisodeId = episodeId === 1 ? 2 : 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] p-7 text-center border-2 border-amber-300 shadow-[0_8px_0_rgba(180,83,9,0.28),0_24px_48px_rgba(15,23,42,0.5)]">
        <p className="text-xs font-extrabold text-emerald-700">
          {EPISODE_META[episodeId].badge} <span aria-hidden="true">·</span> {EPISODE_META[episodeId].title}
        </p>
        <h2 id="pause-title" className="mt-1 font-display text-3xl font-bold text-slate-900">
          Story Paused
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-slate-600">
          Take a little breather! Ready to keep playing?
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 border-2 border-emerald-700 px-5 py-3.5 font-display text-xl font-bold text-white shadow-[0_4px_0_#15803D] transition-all duration-150 hover:bg-emerald-500 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>Resume Story</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchEpisode(otherEpisode)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 border-2 border-indigo-700 px-5 py-3 font-display text-lg font-bold text-white shadow-[0_4px_0_#3730A3] transition-all duration-150 hover:bg-indigo-500 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap"
          >
            {otherEpisode === 2 ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            <span>Play {EPISODE_META[otherEpisode].badge}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 border-2 border-amber-500 px-5 py-3 font-display text-lg font-bold text-amber-950 shadow-[0_4px_0_#B45309] transition-all duration-150 hover:bg-amber-300 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Restart Episode</span>
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-50 border-2 border-amber-200 px-5 py-3 font-display text-base font-bold text-slate-700 shadow-[0_3px_0_rgba(180,83,9,0.18)] transition-colors duration-150 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Home className="h-5 w-5" />
            <span>Title Screen</span>
          </button>
        </div>

        <p className="mt-5 text-xs font-semibold text-slate-500">
          WASD / Arrows Move · Space Jump · V Record · M Mute · Esc Resume
        </p>
      </div>
    </div>
  );
};
