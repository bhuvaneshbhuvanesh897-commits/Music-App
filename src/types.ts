export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: 'Lofi' | 'Synthwave' | 'Ambient' | 'Classical' | 'Acoustic' | 'Procedural Synth';
  duration: number; // in seconds
  coverGradient: string; // e.g., "from-purple-600 to-indigo-900"
  coverPattern?: 'dots' | 'waves' | 'circles' | 'grid' | 'neon';
  audioUrl?: string; // audio file or stream URL
  isSynthTrack?: boolean; // if true, uses Web Audio synth generator
  synthPreset?: 'chill-lofi' | 'ambient-drone' | 'synthwave-bass' | 'piano-chords' | 'space-zen';
  lyrics?: LyricLine[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  coverGradient: string;
  isCustom?: boolean;
}

export type VisualizerMode = 'bars' | 'wave' | 'aura' | 'spectrum' | 'particles';

export type ActiveTab = 'home' | 'library' | 'playlists' | 'playlist-detail' | 'equalizer' | 'synth-studio' | 'favorites';

export interface EqualizerBands {
  bass: number;     // 60Hz (-12 to +12 dB)
  lowMid: number;   // 250Hz (-12 to +12 dB)
  mid: number;      // 1kHz (-12 to +12 dB)
  highMid: number;  // 4kHz (-12 to +12 dB)
  treble: number;   // 12kHz (-12 to +12 dB)
}

export type EQPresetName = 'Flat' | 'Bass Boost' | 'Vocal Boost' | 'Chill Lofi' | 'Electronic' | 'Acoustic';
