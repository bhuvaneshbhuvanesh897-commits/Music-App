import { EqualizerBands, EQPresetName, Track } from '../types';

export const EQ_PRESETS: Record<EQPresetName, EqualizerBands> = {
  'Flat': { bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 },
  'Bass Boost': { bass: 7, lowMid: 4, mid: 0, highMid: -1, treble: -2 },
  'Vocal Boost': { bass: -2, lowMid: 1, mid: 5, highMid: 4, treble: 2 },
  'Chill Lofi': { bass: 4, lowMid: 2, mid: -1, highMid: -3, treble: -5 },
  'Electronic': { bass: 6, lowMid: 3, mid: -2, highMid: 3, treble: 5 },
  'Acoustic': { bass: 2, lowMid: 3, mid: 2, highMid: 3, treble: 4 }
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private mediaSourceNode: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;

  // 5-band EQ filters
  private eqFilters: {
    bass: BiquadFilterNode;
    lowMid: BiquadFilterNode;
    mid: BiquadFilterNode;
    highMid: BiquadFilterNode;
    treble: BiquadFilterNode;
  } | null = null;

  // Procedural Synth state
  private isSynthRunning = false;
  private synthInterval: number | null = null;
  private currentTrack: Track | null = null;
  private synthStep = 0;

  // Event callbacks
  private onTimeUpdateCallback: ((time: number, duration: number) => void) | null = null;
  private onEndedCallback: (() => void) | null = null;
  private onErrorCallback: ((errorMsg: string) => void) | null = null;

  private currentBands: EqualizerBands = { ...EQ_PRESETS.Flat };

  constructor() {
    // Lazy init audio context on user interaction
  }

  public init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Create Analyser
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128; // 64 frequency bins
      this.analyser.smoothingTimeConstant = 0.8;

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;

      // Build 5-band Equalizer filters
      const bass = this.ctx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 60;

      const lowMid = this.ctx.createBiquadFilter();
      lowMid.type = 'peaking';
      lowMid.frequency.value = 250;
      lowMid.Q.value = 1.0;

      const mid = this.ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 1000;
      mid.Q.value = 1.0;

      const highMid = this.ctx.createBiquadFilter();
      highMid.type = 'peaking';
      highMid.frequency.value = 4000;
      highMid.Q.value = 1.0;

      const treble = this.ctx.createBiquadFilter();
      treble.type = 'highshelf';
      treble.frequency.value = 12000;

      this.eqFilters = { bass, lowMid, mid, highMid, treble };

      // Chain EQ filters: bass -> lowMid -> mid -> highMid -> treble -> masterGain -> analyser -> destination
      bass.connect(lowMid);
      lowMid.connect(mid);
      mid.connect(highMid);
      highMid.connect(treble);
      treble.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Create HTMLAudioElement
      this.audioElement = new Audio();
      this.audioElement.crossOrigin = 'anonymous';

      // Pipe Audio Element to Web Audio graph
      this.mediaSourceNode = this.ctx.createMediaElementSource(this.audioElement);
      this.mediaSourceNode.connect(bass);

      // Listeners
      this.audioElement.addEventListener('timeupdate', () => {
        if (this.audioElement && this.onTimeUpdateCallback && !this.isSynthRunning) {
          this.onTimeUpdateCallback(this.audioElement.currentTime, this.audioElement.duration || 0);
        }
      });

      this.audioElement.addEventListener('ended', () => {
        if (this.onEndedCallback) {
          this.onEndedCallback();
        }
      });

      this.audioElement.addEventListener('error', (e) => {
        console.warn('HTMLAudio error, falling back to procedural synthesizer', e);
        if (this.currentTrack && !this.isSynthRunning) {
          // Switch gracefully to procedural synth mode
          this.startProceduralSynth(this.currentTrack);
        }
      });

    } catch (err) {
      console.error('Failed to initialize AudioContext:', err);
    }
  }

  public setCallbacks(
    onTimeUpdate: (time: number, duration: number) => void,
    onEnded: () => void,
    onError?: (msg: string) => void
  ) {
    this.onTimeUpdateCallback = onTimeUpdate;
    this.onEndedCallback = onEnded;
    this.onErrorCallback = onError;
  }

  public async loadTrack(track: Track) {
    this.init();
    this.currentTrack = track;
    this.stopProceduralSynth();

    if (track.isSynthTrack || !track.audioUrl) {
      this.startProceduralSynth(track);
      return;
    }

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = track.audioUrl;
      this.audioElement.currentTime = 0;
      try {
        await this.audioElement.play();
      } catch (err) {
        console.warn('Playback error or blocked autoplay. Falling back to synth mode if needed.', err);
        // Fallback to procedural synth if audio URL fails to load due to CORS/network
        this.startProceduralSynth(track);
      }
    }
  }

  public play() {
    this.init();
    if (this.isSynthRunning) {
      if (!this.synthInterval && this.currentTrack) {
        this.startProceduralSynth(this.currentTrack);
      }
      return;
    }
    if (this.audioElement && this.audioElement.src) {
      this.audioElement.play().catch(() => {
        if (this.currentTrack) {
          this.startProceduralSynth(this.currentTrack);
        }
      });
    }
  }

  public pause() {
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.isSynthRunning && this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  public seek(seconds: number) {
    if (this.audioElement && !this.isSynthRunning) {
      this.audioElement.currentTime = seconds;
    }
  }

  public setVolume(volume: number) { // 0 to 1
    this.init();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime);
    }
  }

  public setPlaybackRate(rate: number) {
    if (this.audioElement) {
      this.audioElement.playbackRate = rate;
    }
  }

  // --- 5-Band EQ Control ---
  public setEqualizerBand(band: keyof EqualizerBands, dbValue: number) {
    this.init();
    this.currentBands[band] = dbValue;
    if (this.eqFilters && this.ctx) {
      const node = this.eqFilters[band];
      if (node) {
        node.gain.setValueAtTime(dbValue, this.ctx.currentTime);
      }
    }
  }

  public setEqualizerPreset(presetName: EQPresetName) {
    const preset = EQ_PRESETS[presetName];
    if (!preset) return;
    (Object.keys(preset) as (keyof EqualizerBands)[]).forEach((band) => {
      this.setEqualizerBand(band, preset[band]);
    });
  }

  public getCurrentEQBands(): EqualizerBands {
    return { ...this.currentBands };
  }

  // --- Analyser Data for Visualizer ---
  public getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(64);
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  public getWaveformData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(64);
    const dataArray = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }

  // --- Procedural Web Audio Synth Engine ---
  private startProceduralSynth(track: Track) {
    this.init();
    this.isSynthRunning = true;
    if (this.audioElement) {
      this.audioElement.pause();
    }

    if (this.synthInterval) {
      clearInterval(this.synthInterval);
    }

    let synthTime = 0;
    const duration = track.duration || 180;

    // Frequencies for soothing chord scales (C Major / A Minor lo-fi)
    const scale = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
    const bassScale = [130.81, 146.83, 164.81, 174.61, 196.00, 220.00];

    // Trigger step loop every 250ms (120 BPM sixteenth notes)
    this.synthInterval = window.setInterval(() => {
      synthTime += 0.25;
      this.synthStep = (this.synthStep + 1) % 16;

      if (this.onTimeUpdateCallback) {
        this.onTimeUpdateCallback(synthTime % duration, duration);
      }

      if (synthTime >= duration) {
        if (this.onEndedCallback) {
          this.onEndedCallback();
        }
      }

      this.triggerSynthNote(scale, bassScale, track.synthPreset);
    }, 250);
  }

  private stopProceduralSynth() {
    this.isSynthRunning = false;
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  private triggerSynthNote(scale: number[], bassScale: number[], preset?: string) {
    if (!this.ctx || !this.eqFilters || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;

    // 1. Bass synth on beat 1, 5, 9, 13
    if (this.synthStep % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const freq = bassScale[(this.synthStep / 4) % bassScale.length];

      osc.type = preset === 'synthwave-bass' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(this.eqFilters.bass);

      osc.start(now);
      osc.stop(now + 0.45);
    }

    // 2. Chord lead melody on key steps
    if (this.synthStep % 2 === 0 || Math.random() > 0.5) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const randomIndex = Math.floor(Math.random() * scale.length);
      const freq = scale[randomIndex];

      osc.type = preset === 'space-zen' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.eqFilters.mid);

      osc.start(now);
      osc.stop(now + 0.65);
    }

    // 3. Hi-hat / vinyl noise on offbeats
    if (this.synthStep % 2 === 1) {
      const bufferSize = this.ctx.sampleRate * 0.03; // 30ms noise
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 7000;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.eqFilters.treble);

      noise.start(now);
    }
  }

  // --- Live Synth Pad Trigger for user interactive play ---
  public playCustomNote(frequency: number, type: OscillatorType = 'sine', durationSec: number = 0.5) {
    this.init();
    if (!this.ctx || !this.eqFilters) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.eqFilters.mid);

    osc.start(now);
    osc.stop(now + durationSec);
  }
}

export const audioEngine = new AudioEngine();
