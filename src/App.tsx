import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  Sparkles,
  Heart,
  Music2,
  ListMusic,
  Plus,
  Radio,
  Sliders,
  Disc,
  FolderPlus,
  Mic2,
  ListFilter
} from 'lucide-react';

import { Track, Playlist, ActiveTab, VisualizerMode } from './types';
import { TRACKS, INITIAL_PLAYLISTS } from './data/tracks';
import { audioEngine } from './services/audioEngine';

import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { TrackCard } from './components/TrackCard';
import { Visualizer } from './components/Visualizer';
import { PlayerBar } from './components/PlayerBar';
import { EqualizerView } from './components/EqualizerView';
import { SynthPadView } from './components/SynthPadView';
import { LyricsView } from './components/LyricsView';
import { PlaylistModal } from './components/PlaylistModal';

export default function App() {
  // Navigation & View state
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [viewLayout, setViewLayout] = useState<'grid' | 'row'>('grid');

  // Favorites & Custom Playlists persisted in LocalStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aura_favorites');
      return saved ? JSON.parse(saved) : ['track-1', 'track-2'];
    } catch {
      return ['track-1', 'track-2'];
    }
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem('aura_playlists');
      return saved ? JSON.parse(saved) : INITIAL_PLAYLISTS;
    } catch {
      return INITIAL_PLAYLISTS;
    }
  });

  // Player state
  const [currentTrack, setCurrentTrack] = useState<Track | null>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(TRACKS[0].duration);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>('bars');
  const [showLyrics, setShowLyrics] = useState(false);

  // Sync callbacks with audioEngine
  useEffect(() => {
    audioEngine.setCallbacks(
      (time, dur) => {
        setCurrentTime(time);
        if (dur > 0) setDuration(dur);
      },
      () => {
        // Track ended handler
        handleTrackEnded();
      }
    );
  }, [currentTrack, repeatMode, isShuffle]);

  // Save favorites & playlists to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('aura_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.warn('Failed to save favorites', e);
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('aura_playlists', JSON.stringify(playlists));
    } catch (e) {
      console.warn('Failed to save playlists', e);
    }
  }, [playlists]);

  // Handle Play/Pause
  const handlePlayPause = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.play();
      setIsPlaying(true);
    }
  };

  // Load and play track
  const handleSelectTrack = (track: Track) => {
    setCurrentTrack(track);
    setDuration(track.duration);
    setIsPlaying(true);
    audioEngine.loadTrack(track);
  };

  // Skip Next
  const handleNextTrack = () => {
    if (!currentTrack) return;
    const currentList = getActiveTrackList();
    if (currentList.length === 0) return;

    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * currentList.length);
      handleSelectTrack(currentList[randomIndex]);
      return;
    }

    const currentIndex = currentList.findIndex((t) => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % currentList.length;
    handleSelectTrack(currentList[nextIndex]);
  };

  // Skip Prev
  const handlePrevTrack = () => {
    if (!currentTrack) return;
    const currentList = getActiveTrackList();
    if (currentList.length === 0) return;

    const currentIndex = currentList.findIndex((t) => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    handleSelectTrack(currentList[prevIndex]);
  };

  const handleTrackEnded = () => {
    if (repeatMode === 'one' && currentTrack) {
      audioEngine.seek(0);
      audioEngine.play();
      setIsPlaying(true);
    } else {
      handleNextTrack();
    }
  };

  // Helper to retrieve list of tracks for current view context
  const getActiveTrackList = (): Track[] => {
    if (selectedPlaylistId) {
      const pl = playlists.find((p) => p.id === selectedPlaylistId);
      if (pl) {
        return TRACKS.filter((t) => pl.trackIds.includes(t.id));
      }
    }
    if (activeTab === 'favorites') {
      return TRACKS.filter((t) => favorites.includes(t.id));
    }
    return TRACKS;
  };

  // Toggle Favorite
  const handleToggleFavorite = (trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  };

  // Add Track to Playlist
  const handleAddToPlaylist = (trackId: string, playlistId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId && !pl.trackIds.includes(trackId)) {
          return { ...pl, trackIds: [...pl.trackIds, trackId] };
        }
        return pl;
      })
    );
  };

  // Create Playlist
  const handleCreatePlaylist = (name: string, description: string, coverGradient: string) => {
    const newPl: Playlist = {
      id: `pl-user-${Date.now()}`,
      name,
      description: description || 'Custom user music playlist',
      trackIds: [],
      coverGradient,
      isCustom: true
    };
    setPlaylists((prev) => [...prev, newPl]);
    setSelectedPlaylistId(newPl.id);
    setActiveTab('playlist-detail');
  };

  // Genres List
  const genres = useMemo(() => {
    return ['All', 'Lofi', 'Synthwave', 'Ambient', 'Classical', 'Acoustic', 'Procedural Synth'];
  }, []);

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    return TRACKS.filter((track) => {
      const matchesSearch =
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.album.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesGenre = selectedGenre === 'All' || track.genre === selectedGenre;

      return matchesSearch && matchesGenre;
    });
  }, [searchQuery, selectedGenre]);

  const selectedPlaylist = useMemo(() => {
    return playlists.find((p) => p.id === selectedPlaylistId) || null;
  }, [playlists, selectedPlaylistId]);

  return (
    <div id="aura-music-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white">
      {/* Main Layout Wrapper */}
      <div className="flex-1 flex overflow-hidden pb-24">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedPlaylistId(null);
          }}
          playlists={playlists}
          onSelectPlaylist={(plId) => {
            setSelectedPlaylistId(plId);
            if (plId) setActiveTab('playlist-detail');
          }}
          selectedPlaylistId={selectedPlaylistId}
          onCreatePlaylist={() => setIsCreatePlaylistOpen(true)}
          favoritesCount={favorites.length}
        />

        {/* Content Area */}
        <main id="app-main-content" className="flex-1 flex flex-col overflow-y-auto">
          {/* Header Bar */}
          <Header
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            genres={genres}
          />

          <div className="p-6 space-y-8 flex-1 max-w-7xl mx-auto w-full">

            {/* TAB: DISCOVER / HOME */}
            {activeTab === 'home' && !selectedPlaylistId && (
              <div id="view-home" className="space-y-8">
                {/* Hero Featured Visualizer Banner */}
                {currentTrack && (
                  <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/80 shadow-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 group">
                    {/* Visualizer Canvas Backdrop */}
                    <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                      <Visualizer mode={visualizerMode} isPlaying={isPlaying} className="w-full h-full" />
                    </div>

                    <div className="relative z-10 flex items-center gap-6 max-w-lg">
                      <div className={`relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br ${currentTrack.coverGradient} flex items-center justify-center shadow-xl border border-white/10 flex-shrink-0`}>
                        <Disc className={`w-12 h-12 text-white/30 ${isPlaying ? 'animate-spin-slow' : ''}`} />
                        {currentTrack.isSynthTrack && (
                          <span className="absolute top-2 right-2 p-1 rounded-full bg-amber-500/30 text-amber-300">
                            <Sparkles className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                          <Radio className="w-3.5 h-3.5 animate-pulse" /> Now Spotlight
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{currentTrack.title}</h2>
                        <p className="text-sm text-slate-300 font-medium">{currentTrack.artist} — {currentTrack.album}</p>
                        <p className="text-xs text-slate-500">{currentTrack.genre} • Web Audio Synthesized Engine</p>
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-3">
                      <button
                        id="hero-play-btn"
                        onClick={handlePlayPause}
                        className="px-6 py-3 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-xl shadow-purple-600/30 transition-all flex items-center gap-2"
                      >
                        {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                        {isPlaying ? 'Pause Spotlight' : 'Listen Now'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Picks Track Grid */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-white">Recommended Tracks</h2>
                      <p className="text-xs text-slate-400">Handcrafted audio streams & synthesized soundscapes</p>
                    </div>
                    <button
                      id="view-all-tracks-btn"
                      onClick={() => setActiveTab('library')}
                      className="text-xs font-semibold text-purple-400 hover:text-purple-300"
                    >
                      View All ({filteredTracks.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredTracks.slice(0, 8).map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={isPlaying}
                        isCurrentTrack={currentTrack?.id === track.id}
                        isFavorite={favorites.includes(track.id)}
                        onPlayTrack={(t) => {
                          if (currentTrack?.id === t.id) handlePlayPause();
                          else handleSelectTrack(t);
                        }}
                        onToggleFavorite={handleToggleFavorite}
                        playlists={playlists}
                        onAddToPlaylist={handleAddToPlaylist}
                        layout="grid"
                      />
                    ))}
                  </div>
                </div>

                {/* Curated Playlists Banner */}
                <div>
                  <h2 className="text-lg font-bold text-white mb-4">Featured Playlists</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {playlists.map((pl) => (
                      <div
                        id={`home-pl-card-${pl.id}`}
                        key={pl.id}
                        onClick={() => {
                          setSelectedPlaylistId(pl.id);
                          setActiveTab('playlist-detail');
                        }}
                        className={`group cursor-pointer p-5 rounded-2xl bg-gradient-to-br ${pl.coverGradient} border border-white/10 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
                      >
                        <div className="absolute right-4 bottom-4 opacity-20 group-hover:opacity-40 transition-opacity">
                          <Disc className="w-20 h-20 text-white" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 bg-black/30 px-2.5 py-1 rounded-full">
                          {pl.trackIds.length} Tracks
                        </span>
                        <h3 className="font-extrabold text-white text-lg mt-3">{pl.name}</h3>
                        <p className="text-xs text-white/70 mt-1 line-clamp-2">{pl.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: ALL TRACKS / LIBRARY */}
            {activeTab === 'library' && !selectedPlaylistId && (
              <div id="view-library" className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Music Library</h2>
                    <p className="text-xs text-slate-400">Explore {filteredTracks.length} available songs and audio generators</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id="toggle-layout-grid"
                      onClick={() => setViewLayout('grid')}
                      className={`p-2 rounded-lg text-xs font-semibold ${
                        viewLayout === 'grid' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      id="toggle-layout-row"
                      onClick={() => setViewLayout('row')}
                      className={`p-2 rounded-lg text-xs font-semibold ${
                        viewLayout === 'row' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      List
                    </button>
                  </div>
                </div>

                <div className={viewLayout === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4' : 'space-y-2'}>
                  {filteredTracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      isPlaying={isPlaying}
                      isCurrentTrack={currentTrack?.id === track.id}
                      isFavorite={favorites.includes(track.id)}
                      onPlayTrack={(t) => {
                        if (currentTrack?.id === t.id) handlePlayPause();
                        else handleSelectTrack(t);
                      }}
                      onToggleFavorite={handleToggleFavorite}
                      playlists={playlists}
                      onAddToPlaylist={handleAddToPlaylist}
                      layout={viewLayout}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB: FAVORITES */}
            {activeTab === 'favorites' && !selectedPlaylistId && (
              <div id="view-favorites" className="space-y-6">
                <div className="border-b border-slate-800 pb-4 flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    <Heart className="w-6 h-6 fill-rose-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Your Favorites</h2>
                    <p className="text-xs text-slate-400">{favorites.length} saved songs in your personal collection</p>
                  </div>
                </div>

                {favorites.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800">
                    <Heart className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                    <p className="font-semibold text-slate-300">No favorite tracks yet</p>
                    <p className="text-xs text-slate-500 mt-1">Click the heart icon on any track to add it here.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {TRACKS.filter((t) => favorites.includes(t.id)).map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={isPlaying}
                        isCurrentTrack={currentTrack?.id === track.id}
                        isFavorite={true}
                        onPlayTrack={(t) => {
                          if (currentTrack?.id === t.id) handlePlayPause();
                          else handleSelectTrack(t);
                        }}
                        onToggleFavorite={handleToggleFavorite}
                        playlists={playlists}
                        onAddToPlaylist={handleAddToPlaylist}
                        layout="row"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: PLAYLISTS OVERVIEW */}
            {activeTab === 'playlists' && !selectedPlaylistId && (
              <div id="view-playlists-list" className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Your Playlists</h2>
                    <p className="text-xs text-slate-400">Curated collections and custom soundboards</p>
                  </div>
                  <button
                    id="overview-create-pl-btn"
                    onClick={() => setIsCreatePlaylistOpen(true)}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Create Playlist
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {playlists.map((pl) => (
                    <div
                      id={`pl-overview-${pl.id}`}
                      key={pl.id}
                      onClick={() => {
                        setSelectedPlaylistId(pl.id);
                        setActiveTab('playlist-detail');
                      }}
                      className={`group cursor-pointer p-6 rounded-2xl bg-gradient-to-br ${pl.coverGradient} border border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-white/80 bg-black/40 px-3 py-1 rounded-full border border-white/10">
                        {pl.trackIds.length} Tracks
                      </span>
                      <h3 className="font-extrabold text-white text-xl mt-4">{pl.name}</h3>
                      <p className="text-xs text-white/70 mt-1 line-clamp-2">{pl.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PLAYLIST DETAIL */}
            {selectedPlaylist && (
              <div id="view-playlist-detail" className="space-y-6">
                <div className={`p-8 rounded-3xl bg-gradient-to-br ${selectedPlaylist.coverGradient} border border-white/10 shadow-2xl flex flex-col md:flex-row items-start md:items-end justify-between gap-6`}>
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-white/80 bg-black/30 px-3 py-1 rounded-full border border-white/10">
                      Playlist
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-white">{selectedPlaylist.name}</h1>
                    <p className="text-sm text-white/80 max-w-xl">{selectedPlaylist.description}</p>
                    <p className="text-xs font-mono text-white/60">{selectedPlaylist.trackIds.length} Songs</p>
                  </div>

                  {selectedPlaylist.trackIds.length > 0 && (
                    <button
                      id="play-all-playlist-btn"
                      onClick={() => {
                        const firstTrack = TRACKS.find((t) => t.id === selectedPlaylist.trackIds[0]);
                        if (firstTrack) handleSelectTrack(firstTrack);
                      }}
                      className="px-6 py-3 rounded-full bg-white text-slate-900 font-extrabold text-sm hover:bg-slate-100 shadow-xl flex items-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-slate-900" /> Play All
                    </button>
                  )}
                </div>

                {/* Track Rows in Playlist */}
                <div className="space-y-2">
                  {selectedPlaylist.trackIds.length === 0 ? (
                    <div className="p-12 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800">
                      <ListMusic className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                      <p className="font-semibold text-slate-300">This playlist is empty</p>
                      <p className="text-xs text-slate-500 mt-1">Add tracks from the music library using the option menu.</p>
                    </div>
                  ) : (
                    TRACKS.filter((t) => selectedPlaylist.trackIds.includes(t.id)).map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={isPlaying}
                        isCurrentTrack={currentTrack?.id === track.id}
                        isFavorite={favorites.includes(track.id)}
                        onPlayTrack={(t) => {
                          if (currentTrack?.id === t.id) handlePlayPause();
                          else handleSelectTrack(t);
                        }}
                        onToggleFavorite={handleToggleFavorite}
                        playlists={playlists}
                        onAddToPlaylist={handleAddToPlaylist}
                        layout="row"
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB: EQUALIZER */}
            {activeTab === 'equalizer' && !selectedPlaylistId && <EqualizerView />}

            {/* TAB: SYNTH STUDIO */}
            {activeTab === 'synth-studio' && !selectedPlaylistId && <SynthPadView />}

            {/* SYNCED LYRICS DRAWER / VIEW */}
            {showLyrics && currentTrack && (
              <div className="mt-8">
                <LyricsView
                  lyrics={currentTrack.lyrics}
                  currentTime={currentTime}
                  trackTitle={currentTrack.title}
                  artist={currentTrack.artist}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Sticky Bottom Player Control Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        isShuffle={isShuffle}
        repeatMode={repeatMode}
        playbackSpeed={playbackSpeed}
        isFavorite={currentTrack ? favorites.includes(currentTrack.id) : false}
        visualizerMode={visualizerMode}
        showLyrics={showLyrics}
        onPlayPause={handlePlayPause}
        onNextTrack={handleNextTrack}
        onPrevTrack={handlePrevTrack}
        onSeek={(secs) => {
          setCurrentTime(secs);
          audioEngine.seek(secs);
        }}
        onVolumeChange={(vol) => {
          setVolume(vol);
          setIsMuted(false);
          audioEngine.setVolume(vol);
        }}
        onToggleMute={() => {
          const newMute = !isMuted;
          setIsMuted(newMute);
          audioEngine.setVolume(newMute ? 0 : volume);
        }}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        onToggleRepeat={() => {
          if (repeatMode === 'off') setRepeatMode('all');
          else if (repeatMode === 'all') setRepeatMode('one');
          else setRepeatMode('off');
        }}
        onChangeSpeed={(spd) => {
          setPlaybackSpeed(spd);
          audioEngine.setPlaybackRate(spd);
        }}
        onToggleFavorite={handleToggleFavorite}
        onSelectVisualizerMode={(mode) => setVisualizerMode(mode)}
        onToggleLyrics={() => setShowLyrics(!showLyrics)}
      />

      {/* Create Playlist Modal */}
      <PlaylistModal
        isOpen={isCreatePlaylistOpen}
        onClose={() => setIsCreatePlaylistOpen(false)}
        onCreate={handleCreatePlaylist}
      />
    </div>
  );
}
