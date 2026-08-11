import React from 'react';
import {
  Home,
  Music2,
  ListMusic,
  Heart,
  Sliders,
  Sparkles,
  Plus,
  Radio,
  Disc
} from 'lucide-react';
import { ActiveTab, Playlist } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  playlists: Playlist[];
  onSelectPlaylist: (playlistId: string) => void;
  selectedPlaylistId: string | null;
  onCreatePlaylist: () => void;
  favoritesCount: number;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  playlists,
  onSelectPlaylist,
  selectedPlaylistId,
  onCreatePlaylist,
  favoritesCount,
  className = ''
}) => {
  const mainNavItems = [
    { id: 'home' as ActiveTab, label: 'Discover', icon: Home },
    { id: 'library' as ActiveTab, label: 'All Tracks', icon: Music2 },
    { id: 'favorites' as ActiveTab, label: 'Favorites', icon: Heart, badge: favoritesCount > 0 ? favoritesCount : undefined },
    { id: 'playlists' as ActiveTab, label: 'Playlists', icon: ListMusic }
  ];

  const studioNavItems = [
    { id: 'equalizer' as ActiveTab, label: '5-Band EQ', icon: Sliders },
    { id: 'synth-studio' as ActiveTab, label: 'Synth Studio', icon: Sparkles }
  ];

  return (
    <aside id="app-sidebar" className={`w-64 flex-shrink-0 bg-slate-900/90 border-r border-slate-800 text-slate-300 flex flex-col justify-between p-4 backdrop-blur-md ${className}`}>
      <div className="space-y-6">
        {/* Brand Header */}
        <div id="brand-header" className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg tracking-tight leading-none">Aura Wave</h1>
            <p className="text-xs text-purple-400 font-medium">Hi-Fi Music Studio</p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="space-y-1">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Menu</p>
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !selectedPlaylistId;
            return (
              <button
                id={`nav-btn-${item.id}`}
                key={item.id}
                onClick={() => {
                  onSelectPlaylist('');
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm'
                    : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-semibold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Audio Studio Tools */}
        <div className="space-y-1">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Audio Tools</p>
          {studioNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`studio-btn-${item.id}`}
                key={item.id}
                onClick={() => {
                  onSelectPlaylist('');
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm'
                    : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Playlists Section */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your Playlists</p>
            <button
              id="create-playlist-btn"
              onClick={onCreatePlaylist}
              className="text-slate-400 hover:text-purple-400 p-1 rounded-lg hover:bg-slate-800 transition-colors"
              title="Create Playlist"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {playlists.map((pl) => {
              const isSelected = selectedPlaylistId === pl.id;
              return (
                <button
                  id={`playlist-item-${pl.id}`}
                  key={pl.id}
                  onClick={() => {
                    onSelectPlaylist(pl.id);
                    setActiveTab('playlist-detail');
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium truncate flex items-center gap-2 transition-all ${
                    isSelected
                      ? 'bg-slate-800 text-purple-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Disc className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-purple-400' : 'text-slate-500'}`} />
                  <span className="truncate">{pl.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div id="sidebar-footer" className="pt-4 border-t border-slate-800 px-2 text-xs text-slate-500 flex flex-col gap-1">
        <p className="font-semibold text-slate-400">Web Audio Engine Active</p>
        <p>5-Band EQ & Real-time Synth</p>
      </div>
    </aside>
  );
};
