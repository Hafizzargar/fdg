import { useState, useRef, useCallback, useEffect } from 'react';
import { RecordingOverlayState } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function composite3DFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  webglCanvas: HTMLCanvasElement | null,
  overlay: RecordingOverlayState
) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
    // Letterbox-free cover crop or full fit
    ctx.drawImage(webglCanvas, 0, 0, w, h);
  }

  // Subtle top episode & scene badge
  const epLabel =
    overlay.episodeId === 2
      ? `Ep 2 · Bobo & The Missing Moon · Scene ${overlay.sceneId}`
      : `Ep 1 · Magical Rainbow Carrot · Scene ${overlay.sceneId}`;

  ctx.font = '700 20px Nunito, sans-serif';
  const badgeW = Math.min(w - 60, ctx.measureText(epLabel).width + 40);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  drawRoundedBox(ctx, 28, 22, badgeW, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(epLabel, 48, 43);

  // Karaoke lyric banner if singing
  if (overlay.lyricText) {
    ctx.font = '700 28px Fredoka, sans-serif';
    const lw = Math.min(w - 120, ctx.measureText(overlay.lyricText).width + 64);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.94)';
    drawRoundedBox(ctx, (w - lw) / 2, 78, lw, 52, 16);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.textAlign = 'center';
    ctx.fillText(overlay.lyricText, w / 2, 105);
  }

  // Bottom crisp dialogue card
  if (overlay.dialogueText && overlay.screen !== 'TITLE_MENU') {
    const boxW = Math.min(960, w - 96);
    const boxX = (w - boxW) / 2;
    const boxY = h - 118;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundedBox(ctx, boxX, boxY, boxW, 86, 20);
    ctx.fill();

    ctx.fillStyle = '#059669';
    ctx.font = '800 20px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(overlay.speaker, boxX + 26, boxY + 28);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px Nunito, sans-serif';
    ctx.fillText(overlay.dialogueText.slice(0, 88), boxX + 26, boxY + 58);
  }
}

export function useVideoRecorder(
  overlayRef: React.MutableRefObject<RecordingOverlayState>,
  webglCanvasRef: React.MutableRefObject<HTMLCanvasElement | null>
) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawTimerRef = useRef<number | null>(null);
  const secTimerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (drawTimerRef.current !== null) {
      window.clearInterval(drawTimerRef.current);
      drawTimerRef.current = null;
    }
    if (secTimerRef.current !== null) {
      window.clearInterval(secTimerRef.current);
      secTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    soundEngine.stopRecordingKeepAlive();
    canvasRef.current = null;
  }, []);

  const stopRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      cleanup();
      setIsRecording(false);
    }
  }, [cleanup]);

  const startRecording = useCallback(() => {
    if (typeof MediaRecorder === 'undefined') return;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') return;

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvasRef.current = canvas;
    composite3DFrame(ctx, 1280, 720, webglCanvasRef.current, overlayRef.current);

    const videoStream = canvas.captureStream(30);
    const audioStream = soundEngine.getRecordingAudioStream();
    soundEngine.startRecordingBgm();

    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    if (audioStream) {
      audioStream.getAudioTracks().forEach((track) => tracks.push(track));
    }

    const combinedStream = new MediaStream(tracks);
    streamRef.current = combinedStream;

    const mimeType = pickSupportedMimeType();
    const recorder = mimeType
      ? new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 3_500_000 })
      : new MediaRecorder(combinedStream);

    chunksRef.current = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = () => {
      const actualType = recorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: actualType });
      const ext = actualType.includes('mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      const prefix = overlayRef.current.episodeId === 2 ? 'bobo-missing-moon-3d' : 'bobo-rainbow-carrot-3d';
      a.download = `${prefix}.${ext}`;
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 400);

      chunksRef.current = [];
      recorderRef.current = null;
      cleanup();
      setIsRecording(false);
      setRecordingSeconds(0);
    };

    recorderRef.current = recorder;
    recorder.start(250);
    setIsRecording(true);
    setRecordingSeconds(0);

    drawTimerRef.current = window.setInterval(() => {
      composite3DFrame(ctx, 1280, 720, webglCanvasRef.current, overlayRef.current);
    }, 33);

    secTimerRef.current = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
  }, [cleanup, overlayRef, webglCanvasRef]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      cleanup();
    };
  }, [cleanup]);

  return {
    isRecording,
    recordingSeconds,
    toggleRecording,
  };
}
