import React, { useState } from 'react';
import { Play, Pause, Heart, Plus, Disc, Sparkles, MoreVertical } from 'lucide-react';
import { Track, Playlist } from '../types';

interface TrackCardProps {
  track: Track;
  isPlaying: boolean;
  isCurrentTrack: boolean;
  isFavorite: boolean;
  onPlayTrack: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  playlists: Playlist[];
  onAddToPlaylist: (trackId: string, playlistId: string) => void;
  layout?: 'grid' | 'row';
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  isPlaying,
  isCurrentTrack,
  isFavorite,
  onPlayTrack,
  onToggleFavorite,
  playlists,
  onAddToPlaylist,
  layout = 'grid'
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (layout === 'row') {
    return (
      <div
        id={`track-row-${track.id}`}
        className={`group relative flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${
          isCurrentTrack
            ? 'bg-purple-950/40 border-purple-500/40 shadow-sm'
            : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800/60'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Cover Art Thumbnail */}
          <div
            onClick={() => onPlayTrack(track)}
            className={`relative w-12 h-12 rounded-lg bg-gradient-to-br ${track.coverGradient} flex-shrink-0 flex items-center justify-center cursor-pointer shadow-md overflow-hidden group/art`}
          >
            <Disc className="w-6 h-6 text-white/40 animate-spin-slow" />
            <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
              isCurrentTrack ? 'opacity-100' : 'opacity-0 group-hover/art:opacity-100'
            }`}>
              {isCurrentTrack && isPlaying ? (
                <Pause className="w-5 h-5 text-white fill-white" />
              ) : (
                <Play className="w-5 h-5 text-white fill-white ml-0.5" />
              )}
            </div>
          </div>

          {/* Title & Artist */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className={`font-semibold text-sm truncate ${isCurrentTrack ? 'text-purple-300' : 'text-slate-100'}`}>
                {track.title}
              </p>
              {track.isSynthTrack && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Sparkles className="w-2.5 h-2.5 inline mr-0.5" /> Synth
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 truncate">{track.artist} • {track.album}</p>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3 ml-4">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">{formatDuration(track.duration)}</span>

          {/* Favorite Toggle */}
          <button
            id={`fav-btn-${track.id}`}
            onClick={() => onToggleFavorite(track.id)}
            className={`p-1.5 rounded-lg transition-colors ${
              isFavorite ? 'text-rose-500 hover:text-rose-400' : 'text-slate-500 hover:text-slate-300'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>

          {/* More Options Dropdown */}
          <div className="relative">
            <button
              id={`more-menu-btn-${track.id}`}
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-8 z-30 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 text-xs text-slate-200">
                <p className="px-3 py-1.5 font-semibold text-slate-400 border-b border-slate-700/60">Add to Playlist</p>
                {playlists.length === 0 ? (
                  <p className="px-3 py-2 text-slate-500 italic">No custom playlists</p>
                ) : (
                  playlists.map((pl) => (
                    <button
                      id={`add-to-pl-${track.id}-${pl.id}`}
                      key={pl.id}
                      onClick={() => {
                        onAddToPlaylist(track.id, pl.id);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-purple-600/20 hover:text-purple-300 flex items-center gap-2"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span className="truncate">{pl.name}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid layout
  return (
    <div
      id={`track-card-${track.id}`}
      className={`group relative flex flex-col p-3.5 rounded-2xl bg-slate-900/80 border transition-all duration-300 hover:-translate-y-1 ${
        isCurrentTrack
          ? 'border-purple-500/50 shadow-lg shadow-purple-900/20'
          : 'border-slate-800/80 hover:border-slate-700 shadow-md'
      }`}
    >
      {/* Artwork Box */}
      <div
        onClick={() => onPlayTrack(track)}
        className={`relative aspect-square w-full rounded-xl bg-gradient-to-br ${track.coverGradient} flex items-center justify-center cursor-pointer shadow-md overflow-hidden mb-3`}
      >
        <Disc className="w-16 h-16 text-white/20 animate-spin-slow" />

        {/* Genre Tag Pill */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/40 backdrop-blur-md text-white border border-white/10">
          {track.genre}
        </span>

        {/* Favorite Heart Badge */}
        <button
          id={`grid-fav-btn-${track.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(track.id);
          }}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-md transition-transform ${
            isFavorite ? 'bg-rose-500/30 text-rose-400' : 'bg-black/30 text-white/70 hover:text-white'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Play/Pause Center Overlay */}
        <div className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-all duration-200 ${
          isCurrentTrack ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}>
          <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg shadow-purple-600/40 transform transition-transform group-hover:scale-105">
            {isCurrentTrack && isPlaying ? (
              <Pause className="w-6 h-6 fill-white" />
            ) : (
              <Play className="w-6 h-6 fill-white ml-1" />
            )}
          </div>
        </div>
      </div>

      {/* Info Details */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className={`font-semibold text-sm truncate ${isCurrentTrack ? 'text-purple-300' : 'text-slate-100'}`}>
            {track.title}
          </h3>
          <p className="text-xs text-slate-400 truncate mt-0.5">{track.artist}</p>
        </div>

        <div className="relative">
          <button
            id={`grid-more-btn-${track.id}`}
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-800 transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 bottom-6 z-30 w-44 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 text-xs text-slate-200">
              <p className="px-3 py-1.5 font-semibold text-slate-400 border-b border-slate-700/60">Add to Playlist</p>
              {playlists.length === 0 ? (
                <p className="px-3 py-2 text-slate-500 italic">No custom playlists</p>
              ) : (
                playlists.map((pl) => (
                  <button
                    id={`grid-add-pl-${track.id}-${pl.id}`}
                    key={pl.id}
                    onClick={() => {
                      onAddToPlaylist(track.id, pl.id);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-purple-600/20 hover:text-purple-300 flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span className="truncate">{pl.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
