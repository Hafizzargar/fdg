import { SongKey, StoryLine } from '../types/game';

export type SpeakerRole = StoryLine['speaker'];

interface VoiceProfile {
  pitch: number;
  rate: number;
}

const CHARACTER_VOICE_PROFILES: Record<SpeakerRole, VoiceProfile> = {
  Narrator: { pitch: 1.02, rate: 0.92 },
  Bobo: { pitch: 1.82, rate: 1.04 },
  Ducky: { pitch: 1.96, rate: 1.16 },
  Bumpy: { pitch: 1.16, rate: 0.86 },
  Twinkle: { pitch: 1.94, rate: 0.98 },
  Mama: { pitch: 1.48, rate: 0.86 },
  Papa: { pitch: 0.62, rate: 0.82 },
  Snake: { pitch: 1.3, rate: 0.8 },
  PoorBird: { pitch: 1.9, rate: 1.1 },
  Firefly: { pitch: 2.0, rate: 1.05 },
};

const FEMALE_VOICE_HINTS = [
  'female',
  'woman',
  'girl',
  'samantha',
  'victoria',
  'karen',
  'zira',
  'hazel',
  'susan',
  'jenny',
  'aria',
  'libby',
  'sonia',
  'natasha',
  'tessa',
  'moira',
  'veena',
  'fiona',
  'serena',
  'kate',
  'allison',
  'ava',
  'nicky',
  'emma',
  'amy',
  'joanna',
  'kimberly',
  'kendra',
  'ivy',
  'salli',
  'alice',
  'amelie',
  'anna',
  'ellen',
  'elsa',
  'helena',
  'kathy',
  'melina',
  'monica',
  'nora',
  'paulina',
  'sara',
  'shelley',
  'sandy',
  'zoe',
  'google uk english female',
  'google us english',
];

const MALE_VOICE_HINTS = [
  'male',
  'man',
  'boy',
  'daniel',
  'david',
  'mark',
  'george',
  'ryan',
  'guy',
  'alex',
  'fred',
  'tom',
  'oliver',
  'arthur',
  'thomas',
  'aaron',
  'albert',
  'eddy',
  'reed',
  'matthew',
  'joey',
  'justin',
  'brian',
  'google uk english male',
];

const ROLE_ORDER: SpeakerRole[] = [
  'Narrator',
  'Bobo',
  'Mama',
  'Papa',
  'Ducky',
  'Bumpy',
  'Twinkle',
  'Snake',
  'PoorBird',
  'Firefly',
];

const SONG_SCORES: Record<
  SongKey,
  { tempoMs: number; wave: OscillatorType; melody: (number | null)[]; bass: (number | null)[] }
> = {
  morning: {
    tempoMs: 280,
    wave: 'triangle',
    melody: [
      523.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25, null,
      698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, null,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, null,
      659.25, 587.33, 523.25, 440.0, 392.0, 523.25, 523.25, null,
    ],
    bass: [
      261.63, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 261.63, null, 261.63, null,
      261.63, null, 220.0, null, 196.0, null, 174.61, null,
      196.0, null, 174.61, null, 196.0, null, 261.63, null,
    ],
  },
  bunnyhop: {
    tempoMs: 250,
    wave: 'triangle',
    melody: [
      587.33, 587.33, 783.99, 659.25, 587.33, 783.99, 880.0, null,
      698.46, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, null,
      783.99, 880.0, 987.77, 1046.5, 987.77, 880.0, 783.99, null,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, null,
    ],
    bass: [
      261.63, null, 261.63, null, 196.0, null, 220.0, null,
      174.61, null, 174.61, null, 196.0, null, 261.63, null,
      196.0, null, 220.0, null, 261.63, null, 196.0, null,
      174.61, null, 196.0, null, 261.63, null, 261.63, null,
    ],
  },
  friends: {
    tempoMs: 265,
    wave: 'triangle',
    melody: [
      659.25, 783.99, 880.0, 880.0, 783.99, 659.25, 523.25, null,
      587.33, 659.25, 698.46, 783.99, 659.25, 587.33, 523.25, null,
      880.0, 880.0, 783.99, 659.25, 698.46, 783.99, 880.0, null,
      1046.5, 880.0, 783.99, 659.25, 587.33, 659.25, 523.25, null,
    ],
    bass: [
      261.63, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 261.63, null, 196.0, null,
      220.0, null, 196.0, null, 174.61, null, 220.0, null,
      261.63, null, 174.61, null, 196.0, null, 261.63, null,
    ],
  },
  loveparents: {
    tempoMs: 310,
    wave: 'sine',
    melody: [
      440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, null,
      440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, null,
      698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, null,
      440.0, 493.88, 523.25, 659.25, 587.33, 523.25, 523.25, null,
    ],
    bass: [
      220.0, null, 196.0, null, 174.61, null, 196.0, null,
      220.0, null, 196.0, null, 261.63, null, 261.63, null,
      174.61, null, 196.0, null, 220.0, null, 261.63, null,
      174.61, null, 196.0, null, 261.63, null, 261.63, null,
    ],
  },
  bravepapa: {
    tempoMs: 285,
    wave: 'triangle',
    melody: [
      392.0, 493.88, 587.33, 587.33, 659.25, 587.33, 493.88, null,
      440.0, 523.25, 587.33, 659.25, 587.33, 493.88, 392.0, null,
      523.25, 659.25, 783.99, 783.99, 698.46, 659.25, 587.33, null,
      659.25, 587.33, 523.25, 493.88, 440.0, 392.0, 523.25, null,
    ],
    bass: [
      196.0, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 220.0, null, 196.0, null,
      261.63, null, 196.0, null, 174.61, null, 196.0, null,
      220.0, null, 196.0, null, 174.61, null, 261.63, null,
    ],
  },
  finale: {
    tempoMs: 265,
    wave: 'triangle',
    melody: [
      523.25, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, null,
      587.33, 659.25, 698.46, 659.25, 587.33, 523.25, 392.0, null,
      523.25, 659.25, 783.99, 783.99, 880.0, 987.77, 1046.5, null,
      880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 523.25, null,
    ],
    bass: [
      261.63, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 196.0, null, 261.63, null,
      261.63, null, 196.0, null, 174.61, null, 261.63, null,
      174.61, null, 196.0, null, 261.63, null, 261.63, null,
    ],
  },
  ep2_moon: {
    tempoMs: 280,
    wave: 'sine',
    melody: [
      523.25, 523.25, 783.99, 783.99, 880.0, 880.0, 783.99, null,
      698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25, null,
      783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, null,
      783.99, 698.46, 659.25, 587.33, 523.25, 659.25, 523.25, null,
    ],
    bass: [
      261.63, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 196.0, null, 261.63, null,
      261.63, null, 196.0, null, 174.61, null, 261.63, null,
      174.61, null, 196.0, null, 261.63, null, 261.63, null,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private speakerGain: GainNode | null = null;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;
  private keepAliveOsc: OscillatorNode | null = null;

  private muted = false;
  private narrationEnabled = true;
  private songTimer: number | null = null;
  private bgmTimer: number | null = null;
  private bgmNightMode = false;
  private speakTimer: number | null = null;
  private beatIndex = 0;
  private bgmIndex = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshVoices = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices();
        } catch {
          this.cachedVoices = [];
        }
      };
      refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    }
  }

  private pickVoiceForSpeaker(speaker: SpeakerRole): {
    voice: SpeechSynthesisVoice | null;
    isVerifiedFemale: boolean;
  } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { voice: null, isVerifiedFemale: false };
    }
    if (this.cachedVoices.length === 0) {
      try {
        this.cachedVoices = window.speechSynthesis.getVoices();
      } catch {
        return { voice: null, isVerifiedFemale: false };
      }
    }
    if (this.cachedVoices.length === 0) return { voice: null, isVerifiedFemale: false };

    const english = this.cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pool = english.length > 0 ? english : this.cachedVoices;

    const isFemale = (v: SpeechSynthesisVoice) => {
      const n = v.name.toLowerCase();
      return !n.includes('male') && !n.includes('man ') && FEMALE_VOICE_HINTS.some((h) => n.includes(h));
    };
    const isMale = (v: SpeechSynthesisVoice) => {
      const n = v.name.toLowerCase();
      return !n.includes('female') && !n.includes('woman') && MALE_VOICE_HINTS.some((h) => n.includes(h));
    };

    const femaleVoices = pool.filter(isFemale);
    const maleVoices = pool.filter(isMale);
    const otherVoices = pool.filter((v) => !isFemale(v) && !isMale(v));

    // Female characters NEVER overflow into maleVoices!
    const pickFemaleOnly = (offset: number): { voice: SpeechSynthesisVoice | null; isVerifiedFemale: boolean } => {
      if (femaleVoices.length > 0) {
        return { voice: femaleVoices[offset % femaleVoices.length], isVerifiedFemale: true };
      }
      if (otherVoices.length > 0) {
        return { voice: otherVoices[offset % otherVoices.length], isVerifiedFemale: false };
      }
      return { voice: pool[offset % pool.length] ?? null, isVerifiedFemale: false };
    };

    const pickMaleOnly = (offset: number): SpeechSynthesisVoice | null => {
      if (maleVoices.length > 0) return maleVoices[offset % maleVoices.length];
      if (otherVoices.length > 0) return otherVoices[offset % otherVoices.length];
      return pool[offset % pool.length] ?? null;
    };

    const pickChildNeutral = (offset: number): { voice: SpeechSynthesisVoice | null; isVerifiedFemale: boolean } => {
      const childPool = Array.from(new Set([...femaleVoices, ...otherVoices]));
      if (childPool.length > 0) {
        const chosen = childPool[offset % childPool.length];
        return { voice: chosen, isVerifiedFemale: isFemale(chosen) };
      }
      const fallback = pool[offset % pool.length] ?? null;
      return { voice: fallback, isVerifiedFemale: fallback ? isFemale(fallback) : false };
    };

    switch (speaker) {
      case 'Bobo':
        return pickFemaleOnly(0);
      case 'Mama':
        // Prefer a second distinct female voice (e.g. UK Female / Samantha) so Mama and Bobo sound clearly distinct
        return pickFemaleOnly(femaleVoices.length > 1 ? 1 : 0);
      case 'Snake':
        return pickFemaleOnly(femaleVoices.length > 2 ? 2 : 0);
      case 'Twinkle':
        return pickFemaleOnly(femaleVoices.length > 3 ? 3 : 0);
      case 'PoorBird':
        return pickChildNeutral(2);
      case 'Firefly':
        return pickChildNeutral(3);
      case 'Ducky':
        return pickChildNeutral(1);
      case 'Bumpy':
        return {
          voice:
            otherVoices[0] ??
            (maleVoices.length > 1 ? maleVoices[1] : femaleVoices[0] ?? pool[0] ?? null),
          isVerifiedFemale: false,
        };
      case 'Papa':
        return { voice: pickMaleOnly(0), isVerifiedFemale: false };
      case 'Narrator':
      default: {
        const roleIdx = Math.max(0, ROLE_ORDER.indexOf(speaker));
        const narrVoice = otherVoices[0] ?? pool[roleIdx % pool.length] ?? null;
        return { voice: narrVoice, isVerifiedFemale: narrVoice ? isFemale(narrVoice) : false };
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;

      this.speakerGain = this.ctx.createGain();
      this.speakerGain.gain.value = this.muted ? 0 : 1;

      this.mediaDest = this.ctx.createMediaStreamDestination();

      this.masterGain.connect(this.speakerGain);
      this.speakerGain.connect(this.ctx.destination);
      this.masterGain.connect(this.mediaDest);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public getRecordingAudioStream(): MediaStream | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.mediaDest || !this.masterGain) return null;

    if (!this.keepAliveOsc) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 440;
      gain.gain.value = 0.00001;
      osc.connect(gain);
      gain.connect(this.mediaDest);
      osc.start();
      this.keepAliveOsc = osc;
    }

    return this.mediaDest.stream;
  }

  public stopRecordingKeepAlive(): void {
    if (this.keepAliveOsc) {
      try {
        this.keepAliveOsc.stop();
        this.keepAliveOsc.disconnect();
      } catch {
        // Ignore
      }
      this.keepAliveOsc = null;
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.speakerGain && this.ctx) {
      this.speakerGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
    if (muted) {
      this.stopSpeaking();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setNarrationEnabled(enabled: boolean): void {
    this.narrationEnabled = enabled;
    if (!enabled) {
      this.stopSpeaking();
    }
  }

  public isNarrationEnabled(): boolean {
    return this.narrationEnabled;
  }

  public playCharacterSpeakCue(speaker: SpeakerRole): void {
    switch (speaker) {
      case 'Bobo':
        this.playTone(587.33, 0.11, 'sine', 0.12, 0, 783.99);
        this.playTone(783.99, 0.11, 'sine', 0.11, 0.09, 987.77);
        this.playTone(1046.5, 0.14, 'triangle', 0.09, 0.18);
        break;
      case 'Ducky':
        this.playTone(392.0, 0.13, 'sawtooth', 0.08, 0, 350);
        this.playTone(523.25, 0.16, 'sawtooth', 0.085, 0.15, 460);
        this.playTone(783.99, 0.14, 'triangle', 0.1, 0.33);
        break;
      case 'Bumpy':
        this.playTone(220.0, 0.14, 'triangle', 0.14, 0, 261.63);
        this.playTone(261.63, 0.14, 'triangle', 0.14, 0.12, 329.63);
        this.playTone(293.66, 0.18, 'sine', 0.12, 0.24, 349.23);
        break;
      case 'Twinkle':
        this.playTone(987.77, 0.16, 'sine', 0.09, 0);
        this.playTone(1318.51, 0.16, 'triangle', 0.09, 0.06);
        this.playTone(1567.98, 0.18, 'sine', 0.09, 0.12);
        this.playTone(1975.53, 0.22, 'triangle', 0.08, 0.18);
        break;
      case 'Firefly':
        this.playTone(1174.66, 0.14, 'sine', 0.095, 0);
        this.playTone(1567.98, 0.16, 'sine', 0.09, 0.07);
        this.playTone(2093.0, 0.2, 'triangle', 0.075, 0.15);
        break;
      case 'Mama':
        this.playTone(440.0, 0.2, 'sine', 0.11, 0);
        this.playTone(554.37, 0.22, 'sine', 0.1, 0.08);
        this.playTone(659.25, 0.25, 'triangle', 0.09, 0.16);
        break;
      case 'Papa':
        this.playTone(196.0, 0.22, 'triangle', 0.13, 0);
        this.playTone(246.94, 0.22, 'sine', 0.12, 0.09);
        this.playTone(293.66, 0.26, 'sine', 0.11, 0.18);
        break;
      case 'Snake':
        this.playSnakeHiss();
        break;
      case 'PoorBird':
        this.playTone(1120, 0.1, 'sine', 0.1, 0, 1460);
        this.playTone(1040, 0.12, 'sine', 0.1, 0.13, 880);
        break;
      case 'Narrator':
      default:
        this.playTone(523.25, 0.15, 'sine', 0.08, 0);
        this.playTone(659.25, 0.18, 'sine', 0.08, 0.09);
        break;
    }
  }

  public playRainPatter(): void {
    const drops = [880, 740, 987.77, 659.25, 830.61];
    drops.forEach((f, idx) => {
      this.playTone(f, 0.11, 'sine', 0.06, idx * 0.075, f * 0.85);
    });
  }

  public playSnakeHiss(): void {
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.26);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 2800;
      const gain = ctx.createGain();
      gain.gain.value = 0.09;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start();
    }
    this.playTone(349.23, 0.18, 'sawtooth', 0.055, 0, 233.08);
  }

  public playRescueFanfare(): void {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.12, idx * 0.07);
    });
  }

  public playMoonReveal(): void {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'sine', 0.12, idx * 0.08);
    });
  }

  public playLeafLift(): void {
    this.playTone(330, 0.16, 'sine', 0.12, 0, 620);
    this.playTone(987.77, 0.2, 'triangle', 0.1, 0.1);
    this.playTone(1318.51, 0.24, 'sine', 0.09, 0.18);
  }

  public speakDialogue(speaker: SpeakerRole, text: string): void {
    this.stopSpeaking();

    if (!this.muted) {
      this.playCharacterSpeakCue(speaker);
    }

    if (this.muted || !this.narrationEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const profile = CHARACTER_VOICE_PROFILES[speaker] ?? CHARACTER_VOICE_PROFILES.Narrator;
    const cueDelayMs = speaker === 'Narrator' ? 120 : 230;

    let spokenText = text;
    if (speaker === 'Ducky' && !text.toLowerCase().startsWith('doo doo')) {
      spokenText = `Doo doo! ${text}`;
    } else if (speaker === 'Bumpy' && !text.toLowerCase().startsWith('ho ho')) {
      spokenText = `Ho ho! ${text}`;
    }

    this.speakTimer = window.setTimeout(() => {
      this.speakTimer = null;
      if (this.muted || !this.narrationEnabled) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(spokenText);
        const { voice: matchedVoice, isVerifiedFemale } = this.pickVoiceForSpeaker(speaker);
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
        // If browser has no verified female voice (e.g. generic Linux TTS), lift female/child pitch so Mama never sounds like a man!
        let targetPitch = profile.pitch;
        if (speaker === 'Mama' && !isVerifiedFemale) {
          targetPitch = Math.max(targetPitch, 1.62);
        } else if ((speaker === 'Bobo' || speaker === 'Snake') && !isVerifiedFemale) {
          targetPitch = Math.min(2.0, targetPitch + 0.14);
        }
        utterance.pitch = targetPitch;
        utterance.rate = profile.rate;
        utterance.volume = 0.94;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on restricted browsers
      }
    }, cueDelayMs);
  }

  public speak(text: string): void {
    this.speakDialogue('Narrator', text);
  }

  public stopSpeaking(): void {
    if (this.speakTimer !== null) {
      window.clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playBounce(): void {
    this.playTone(320, 0.16, 'sine', 0.16, 0, 560);
    this.playTone(540, 0.12, 'triangle', 0.1, 0.08, 660);
  }

  public playJump(): void {
    this.playTone(290, 0.15, 'sine', 0.13, 0, 620);
    this.playTone(520, 0.11, 'triangle', 0.08, 0.06, 760);
  }

  public playSparkle(): void {
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.1, idx * 0.055);
    });
  }

  public playSunRise(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'sine', 0.13, idx * 0.08);
    });
  }

  public playBirdChirp(): void {
    this.playTone(1180, 0.09, 'sine', 0.11, 0, 1580);
    this.playTone(1320, 0.1, 'sine', 0.11, 0.11, 1760);
  }

  public playQuack(): void {
    this.playTone(340, 0.12, 'sawtooth', 0.08, 0, 260);
    this.playTone(360, 0.14, 'sawtooth', 0.08, 0.14, 240);
  }

  public playBearGiggle(): void {
    this.playTone(260, 0.13, 'triangle', 0.14, 0, 330);
    this.playTone(310, 0.13, 'triangle', 0.14, 0.11, 392);
    this.playTone(360, 0.16, 'triangle', 0.14, 0.22, 440);
  }

  public playCarHorn(): void {
    this.playTone(523.25, 0.13, 'triangle', 0.14, 0, 554.37);
    this.playTone(659.25, 0.18, 'triangle', 0.14, 0.16, 698.46);
  }

  public playWhooshRainbow(): void {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.42, 'sine', 0.1, idx * 0.055);
    });
  }

  public playDimDown(): void {
    this.playTone(440, 0.28, 'sine', 0.12, 0, 220);
    this.playTone(330, 0.35, 'triangle', 0.1, 0.18, 174.61);
  }

  public playCarrotCrack(step: number): void {
    const base = 440 + step * 110;
    this.playTone(base, 0.08, 'square', 0.08, 0, base * 1.4);
    this.playTone(base * 1.5, 0.16, 'triangle', 0.12, 0.04);
  }

  public playShareGift(): void {
    this.playTone(523.25, 0.16, 'sine', 0.14, 0);
    this.playTone(659.25, 0.2, 'triangle', 0.14, 0.09);
    this.playTone(783.99, 0.26, 'sine', 0.14, 0.18);
  }

  public playFlowerPop(delay = 0): void {
    this.playTone(420, 0.1, 'sine', 0.15, delay, 880);
    this.playTone(1046.5, 0.22, 'triangle', 0.12, delay + 0.06);
  }

  public playClap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.22;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  public startContinuousBgm(isNight = false): void {
    this.bgmNightMode = isNight;
    if (this.bgmTimer !== null) return;

    const dayMelody: (number | null)[] = [
      523.25, null, 659.25, null, 783.99, null, 659.25, null,
      587.33, null, 698.46, null, 659.25, null, 523.25, null,
      440.0, null, 523.25, null, 659.25, null, 523.25, null,
      587.33, null, 392.0, null, 523.25, null, null, null,
    ];
    const nightMelody: (number | null)[] = [
      392.0, null, 493.88, null, 587.33, null, 523.25, null,
      493.88, null, 440.0, null, 392.0, null, 329.63, null,
      349.23, null, 440.0, null, 523.25, null, 493.88, null,
      440.0, null, 392.0, null, 523.25, null, null, null,
    ];
    const bassLine: (number | null)[] = [
      261.63, null, null, null, 196.0, null, null, null,
      220.0, null, null, null, 196.0, null, null, null,
      174.61, null, null, null, 196.0, null, null, null,
      261.63, null, null, null, 196.0, null, null, null,
    ];

    this.bgmIndex = 0;
    const tick = () => {
      if (this.songTimer === null) {
        const activeNotes = this.bgmNightMode ? nightMelody : dayMelody;
        const idx = this.bgmIndex % activeNotes.length;
        const note = activeNotes[idx];
        const bass = bassLine[idx];
        if (note) {
          this.playTone(note, 0.38, this.bgmNightMode ? 'sine' : 'triangle', 0.045);
        }
        if (bass) {
          this.playTone(bass, 0.45, 'sine', 0.034);
        }
      }
      this.bgmIndex = (this.bgmIndex + 1) % 32;
    };
    tick();
    this.bgmTimer = window.setInterval(tick, 330);
  }

  public setBgmNightMode(isNight: boolean): void {
    this.bgmNightMode = isNight;
  }

  public stopContinuousBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public startRecordingBgm(): void {
    this.startContinuousBgm(this.bgmNightMode);
  }

  public stopRecordingBgm(): void {
    // Keep continuous BGM alive during active gameplay
  }

  public startStorySong(songKey: SongKey, onBeat?: (beat: number) => void): void {
    this.stopSong();
    const score = SONG_SCORES[songKey] ?? SONG_SCORES.finale;
    this.beatIndex = 0;

    const tick = () => {
      const idx = this.beatIndex % score.melody.length;
      if (onBeat) onBeat(idx);

      const note = score.melody[idx];
      const bassNote = score.bass[idx];
      if (note) {
        this.playTone(note, 0.24, score.wave, 0.105);
      }
      if (bassNote) {
        this.playTone(bassNote, 0.34, 'sine', 0.075);
      }
      this.beatIndex = (this.beatIndex + 1) % score.melody.length;
    };

    tick();
    this.songTimer = window.setInterval(tick, score.tempoMs);
  }

  public stopSong(): void {
    if (this.songTimer !== null) {
      window.clearInterval(this.songTimer);
      this.songTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
