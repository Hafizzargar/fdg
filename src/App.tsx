/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  EpisodeId,
  GameScreen,
  RecordingOverlayState,
  SaveProgress,
  SceneId,
  SkyTimeMode,
  StageHudState,
  WorldCommand,
} from './types/game';
import { EPISODE_META, getEpisodeScenes } from './data/story';
import { soundEngine } from './audio/soundEngine';
import { useVideoRecorder } from './video/useVideoRecorder';
import { World3DCanvas } from './components/World3DCanvas';
import { TitleScreen } from './components/TitleScreen';
import { StageHUD } from './components/StageHUD';
import { PauseModal } from './components/PauseModal';

const STORAGE_KEY = 'bobo_rainbow_carrot_save_v1';

function loadProgress(): SaveProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { storiesCompleted: 0, starsCollected: 0 };
    const parsed = JSON.parse(raw) as Partial<SaveProgress>;
    return {
      storiesCompleted: typeof parsed.storiesCompleted === 'number' ? parsed.storiesCompleted : 0,
      starsCollected: typeof parsed.starsCollected === 'number' ? parsed.starsCollected : 0,
    };
  } catch {
    return { storiesCompleted: 0, starsCollected: 0 };
  }
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [episodeId, setEpisodeId] = useState<EpisodeId>(1);
  const [sceneId, setSceneId] = useState<SceneId>(1);
  const [runKey, setRunKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);
  const [narrationOn, setNarrationOn] = useState(true);
  const [autoMode, setAutoMode] = useState(true);
  const [skyMode, setSkyMode] = useState<SkyTimeMode>('AUTO');
  const [save, setSave] = useState<SaveProgress>(() => loadProgress());
  const [command, setCommand] = useState<WorldCommand | null>(null);
  const cmdCounterRef = useRef(1);

  const [hud, setHud] = useState<StageHudState>({
    speaker: 'Narrator',
    emotion: 'happy',
    dialogueText: '',
    lyricText: '',
    songTitle: '',
    goalCompleted: false,
    celebrationMode: false,
    activeControlChar: 'Bobo',
    boboDecisionLabel: 'Bobo is exploring',
  });

  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<RecordingOverlayState>({
    screen: 'TITLE_MENU',
    episodeId: 1,
    sceneId: 1,
    sceneTitle: 'A Beautiful Morning',
    speaker: 'Narrator',
    dialogueText: '',
    lyricText: '',
  });

  useEffect(() => {
    const scenes = getEpisodeScenes(episodeId);
    const meta = scenes.find((s) => s.id === sceneId) ?? scenes[0];
    overlayRef.current = {
      screen,
      episodeId,
      sceneId,
      sceneTitle: meta.title,
      speaker: hud.speaker,
      dialogueText: hud.dialogueText,
      lyricText: hud.lyricText,
    };
  }, [screen, episodeId, sceneId, hud]);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    webglCanvasRef.current = canvas;
  }, []);

  const { isRecording, recordingSeconds, toggleRecording } = useVideoRecorder(
    overlayRef,
    webglCanvasRef
  );

  // Continuous background music always plays during active story gameplay
  useEffect(() => {
    if (screen === 'PLAYING') {
      const defaultNight = skyMode === 'NIGHT' || (skyMode === 'AUTO' && episodeId === 2);
      soundEngine.startContinuousBgm(defaultNight);
    } else if (screen === 'PAUSED') {
      soundEngine.stopContinuousBgm();
      soundEngine.stopSong();
      soundEngine.stopSpeaking();
    }
  }, [screen, episodeId, skyMode]);

  const handleStart = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playSparkle();
    setStars(0);
    setSceneId(1);
    setRunKey((k) => k + 1);
    setScreen('PLAYING');
  }, []);

  const handlePlayAgain = useCallback(() => {
    soundEngine.stopSong();
    soundEngine.stopSpeaking();
    soundEngine.playSparkle();
    setStars(0);
    setSceneId(1);
    setRunKey((k) => k + 1);
    setScreen('PLAYING');
  }, []);

  const handleReturnToTitle = useCallback(() => {
    soundEngine.stopSong();
    soundEngine.stopContinuousBgm();
    soundEngine.stopSpeaking();
    setScreen('TITLE_MENU');
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleNarration = useCallback(() => {
    setNarrationOn((prev) => {
      const next = !prev;
      soundEngine.setNarrationEnabled(next);
      return next;
    });
  }, []);

  const handleCycleSkyMode = useCallback(() => {
    setSkyMode((prev) => (prev === 'AUTO' ? 'NIGHT' : prev === 'NIGHT' ? 'DAY' : 'AUTO'));
  }, []);

  const handleCompleteStory = useCallback(() => {
    setSave((prev) => {
      const updated: SaveProgress = {
        storiesCompleted: prev.storiesCompleted + 1,
        starsCollected: prev.starsCollected + Math.max(3, stars),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, [stars]);

  const sendCommand = useCallback((type: WorldCommand['type'], dx?: number, dz?: number) => {
    setCommand({ id: cmdCounterRef.current++, type, dx, dz });
  }, []);

  // Global keyboard shortcuts (V record, M mute, Esc pause, N next scene, Enter start)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        toggleRecording();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }
      if (screen === 'TITLE_MENU') {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleStart();
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setScreen((curr) => (curr === 'PLAYING' ? 'PAUSED' : curr === 'PAUSED' ? 'PLAYING' : curr));
        return;
      }
      if (screen === 'PLAYING' && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        const maxScene = EPISODE_META[episodeId].sceneCount;
        setSceneId((curr) => (curr < maxScene ? ((curr + 1) as SceneId) : curr));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, episodeId, handleStart, handleToggleMute, toggleRecording]);

  const maxScene = EPISODE_META[episodeId].sceneCount;

  return (
    <div className="relative h-dvh w-screen overflow-hidden select-none bg-slate-950">
      <World3DCanvas
        screen={screen}
        episodeId={episodeId}
        sceneId={sceneId}
        runKey={runKey}
        skyMode={skyMode}
        autoMode={autoMode}
        command={command}
        onCanvasReady={handleCanvasReady}
        onHudUpdate={setHud}
        onAddStar={() => setStars((s) => s + 1)}
        onChangeScene={setSceneId}
        onCompleteStory={handleCompleteStory}
      />

      {screen === 'TITLE_MENU' && (
        <TitleScreen
          selectedEpisode={episodeId}
          onSelectEpisode={(ep) => {
            setEpisodeId(ep);
            setSceneId(1);
            setRunKey((k) => k + 1);
          }}
          onStart={handleStart}
          muted={muted}
          onToggleMute={handleToggleMute}
          storiesCompleted={save.storiesCompleted}
          starsCollected={save.starsCollected}
          isRecording={isRecording}
          recordingSeconds={recordingSeconds}
          onToggleRecord={toggleRecording}
        />
      )}

      {screen !== 'TITLE_MENU' && (
        <StageHUD
          episodeId={episodeId}
          sceneId={sceneId}
          hud={hud}
          stars={stars}
          muted={muted}
          narrationOn={narrationOn}
          autoMode={autoMode}
          skyMode={skyMode}
          isRecording={isRecording}
          recordingSeconds={recordingSeconds}
          onToggleMute={handleToggleMute}
          onToggleNarration={handleToggleNarration}
          onToggleAutoMode={() => setAutoMode((a) => !a)}
          onCycleSkyMode={handleCycleSkyMode}
          onToggleRecord={toggleRecording}
          onPause={() => setScreen('PAUSED')}
          onSelectEpisode={(ep) => {
            soundEngine.stopSong();
            soundEngine.stopSpeaking();
            setEpisodeId(ep);
            setSceneId(1);
            setRunKey((k) => k + 1);
          }}
          onSelectScene={(sc) => setSceneId(sc)}
          onPrevScene={() => setSceneId((s) => (s > 1 ? ((s - 1) as SceneId) : s))}
          onNextScene={() => setSceneId((s) => (s < maxScene ? ((s + 1) as SceneId) : s))}
          onJump={() => sendCommand('JUMP')}
          onInteractAction={() => sendCommand('ADVANCE_ACTION')}
          onNextLine={() => sendCommand('NEXT_LINE')}
          onStepMove={(dx, dz) => sendCommand('STEP', dx, dz)}
          onPlayAgain={handlePlayAgain}
        />
      )}

      {screen === 'PAUSED' && (
        <PauseModal
          episodeId={episodeId}
          onResume={() => setScreen('PLAYING')}
          onRestart={handlePlayAgain}
          onSwitchEpisode={(ep) => {
            soundEngine.stopSong();
            soundEngine.stopSpeaking();
            setEpisodeId(ep);
            setSceneId(1);
            setStars(0);
            setRunKey((k) => k + 1);
            setScreen('PLAYING');
          }}
          onTitle={handleReturnToTitle}
        />
      )}
    </div>
  );
}
