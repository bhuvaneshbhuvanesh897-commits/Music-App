import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  Mic2,
  Activity,
  Maximize2,
  Minimize2,
  Disc,
  Gauge,
  Sparkles
} from 'lucide-react';
import { Track, VisualizerMode } from '../types';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: 'off' | 'all' | 'one';
  playbackSpeed: number;
  isFavorite: boolean;
  visualizerMode: VisualizerMode;
  showLyrics: boolean;
  onPlayPause: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onChangeSpeed: (speed: number) => void;
  onToggleFavorite: (trackId: string) => void;
  onSelectVisualizerMode: (mode: VisualizerMode) => void;
  onToggleLyrics: () => void;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isShuffle,
  repeatMode,
  playbackSpeed,
  isFavorite,
  visualizerMode,
  showLyrics,
  onPlayPause,
  onNextTrack,
  onPrevTrack,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onChangeSpeed,
  onToggleFavorite,
  onSelectVisualizerMode,
  onToggleLyrics
}) => {
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showVizMenu, setShowVizMenu] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentTrack) {
    return (
      <div id="player-bar-idle" className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/90 border-t border-slate-800 p-4 text-center text-xs text-slate-500 backdrop-blur-md">
        Select a track or playlist to start listening
      </div>
    );
  }

  return (
    <>
      {/* Full-Screen Immersion Backdrop View when Expanded */}
      {isExpanded && (
        <div id="expanded-player-backdrop" className="fixed inset-0 z-40 bg-slate-950 flex flex-col justify-between p-6 sm:p-12 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-purple-400 flex items-center gap-2">
              <Disc className="w-4 h-4 animate-spin-slow" /> Now Playing Full View
            </span>
            <button
              id="close-expanded-player"
              onClick={() => setIsExpanded(false)}
              className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 my-auto max-w-4xl mx-auto w-full">
            {/* Big Artwork Box */}
            <div className={`relative w-64 sm:w-80 aspect-square rounded-3xl bg-gradient-to-br ${currentTrack.coverGradient} shadow-2xl flex items-center justify-center p-6 border border-white/10 overflow-hidden`}>
              <Disc className={`w-36 h-36 text-white/20 ${isPlaying ? 'animate-spin-slow' : ''}`} />
              <div className="absolute bottom-4 left-4 right-4 bg-black/40 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center">
                <span className="text-xs font-bold text-purple-300">{currentTrack.genre}</span>
              </div>
            </div>

            {/* Track Info & Lyric Snippet */}
            <div className="text-center md:text-left space-y-2 max-w-md">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{currentTrack.title}</h2>
              <p className="text-slate-400 text-lg font-medium">{currentTrack.artist}</p>
              <p className="text-slate-500 text-xs font-mono">{currentTrack.album}</p>
              {currentTrack.isSynthTrack && (
                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold mt-2 border border-amber-500/30">
                  <Sparkles className="w-3.5 h-3.5" /> Web Audio Synthesized Track
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Player Bar */}
      <footer id="app-player-bar" className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 border-t border-slate-800/90 text-slate-100 backdrop-blur-2xl px-4 py-3 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">

          {/* Left: Track Details */}
          <div className="flex items-center gap-3 w-full sm:w-1/4 min-w-0">
            <div
              onClick={() => setIsExpanded(!isExpanded)}
              className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${currentTrack.coverGradient} flex-shrink-0 flex items-center justify-center shadow-lg cursor-pointer overflow-hidden group`}
            >
              <Disc className={`w-6 h-6 text-white/30 ${isPlaying ? 'animate-spin-slow' : ''}`} />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Maximize2 className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-sm text-slate-100 truncate">{currentTrack.title}</p>
                {currentTrack.isSynthTrack && (
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-400 truncate">{currentTrack.artist}</p>
            </div>

            <button
              id="player-fav-btn"
              onClick={() => onToggleFavorite(currentTrack.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isFavorite ? 'text-rose-500' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          {/* Center: Playback Controls & Progress Slider */}
          <div className="flex flex-col items-center gap-1.5 w-full sm:w-2/4 max-w-xl">
            <div className="flex items-center gap-4">
              {/* Shuffle */}
              <button
                id="shuffle-btn"
                onClick={onToggleShuffle}
                className={`p-1.5 rounded-lg transition-colors ${
                  isShuffle ? 'text-purple-400 bg-purple-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Shuffle Queue"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              {/* Prev */}
              <button
                id="prev-btn"
                onClick={onPrevTrack}
                className="p-1.5 text-slate-300 hover:text-white transition-colors"
                title="Previous Track"
              >
                <SkipBack className="w-5 h-5" />
              </button>

              {/* Play / Pause Primary Button */}
              <button
                id="main-play-pause-btn"
                onClick={onPlayPause}
                className="w-10 h-10 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow-lg shadow-purple-600/40 transition-transform active:scale-95"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </button>

              {/* Next */}
              <button
                id="next-btn"
                onClick={onNextTrack}
                className="p-1.5 text-slate-300 hover:text-white transition-colors"
                title="Next Track"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              {/* Repeat */}
              <button
                id="repeat-btn"
                onClick={onToggleRepeat}
                className={`p-1.5 rounded-lg transition-colors ${
                  repeatMode !== 'off' ? 'text-purple-400 bg-purple-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Repeat: ${repeatMode}`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              </button>
            </div>

            {/* Seek Timeline Slider */}
            <div className="w-full flex items-center gap-3 text-xs font-mono text-slate-400">
              <span className="w-9 text-right">{formatTime(currentTime)}</span>
              <div className="relative flex-1 flex items-center">
                <input
                  id="seek-timeline-slider"
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => onSeek(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none"
                />
              </div>
              <span className="w-9">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Volume, Visualizer & Lyrics Toggles */}
          <div className="flex items-center justify-end gap-3 w-full sm:w-1/4">
            {/* Speed Picker */}
            <div className="relative">
              <button
                id="speed-picker-btn"
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-mono font-bold"
                title="Playback Speed"
              >
                <Gauge className="w-4 h-4" /> {playbackSpeed}x
              </button>

              {showSpeedMenu && (
                <div className="absolute right-0 bottom-10 z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-1 text-xs flex flex-col gap-1 w-24">
                  {[0.75, 1.0, 1.25, 1.5, 2.0].map((spd) => (
                    <button
                      id={`speed-opt-${spd}`}
                      key={spd}
                      onClick={() => {
                        onChangeSpeed(spd);
                        setShowSpeedMenu(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-left font-mono font-semibold transition-colors ${
                        playbackSpeed === spd ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Visualizer Mode Picker */}
            <div className="relative">
              <button
                id="visualizer-picker-btn"
                onClick={() => setShowVizMenu(!showVizMenu)}
                className="p-1.5 text-slate-400 hover:text-purple-400 rounded-lg hover:bg-slate-800 transition-colors"
                title="Visualizer Mode"
              >
                <Activity className="w-4 h-4 text-purple-400" />
              </button>

              {showVizMenu && (
                <div className="absolute right-0 bottom-10 z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-1.5 text-xs flex flex-col gap-1 w-32">
                  <p className="px-2 py-1 font-semibold text-slate-500 uppercase text-[10px]">Canvas Mode</p>
                  {(['bars', 'wave', 'aura', 'particles'] as VisualizerMode[]).map((mode) => (
                    <button
                      id={`viz-opt-${mode}`}
                      key={mode}
                      onClick={() => {
                        onSelectVisualizerMode(mode);
                        setShowVizMenu(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-left capitalize font-medium transition-colors ${
                        visualizerMode === mode ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lyrics Drawer Toggle */}
            <button
              id="lyrics-toggle-btn"
              onClick={onToggleLyrics}
              className={`p-1.5 rounded-lg transition-colors ${
                showLyrics ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Toggle Synced Lyrics"
            >
              <Mic2 className="w-4 h-4" />
            </button>

            {/* Volume Control */}
            <div className="flex items-center gap-1.5">
              <button
                id="mute-toggle-btn"
                onClick={onToggleMute}
                className="text-slate-400 hover:text-slate-200 p-1"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <input
                id="volume-slider"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-16 sm:w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
