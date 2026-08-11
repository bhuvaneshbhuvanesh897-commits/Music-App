import React from 'react';
import { Search, Sparkles, Filter } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedGenre: string;
  setSelectedGenre: (genre: string) => void;
  genres: string[];
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  selectedGenre,
  setSelectedGenre,
  genres
}) => {
  return (
    <header id="app-header" className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      {/* Search Bar */}
      <div id="header-search-container" className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="track-search-input"
          type="text"
          placeholder="Search tracks, artists, or genres..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-800/80 text-slate-100 text-sm placeholder:text-slate-500 rounded-full pl-10 pr-4 py-2 border border-slate-700/60 focus:outline-none focus:border-purple-500/80 focus:ring-2 focus:ring-purple-500/20 transition-all"
        />
      </div>

      {/* Genre Filter Pills */}
      <div id="genre-filter-pills" className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        <Filter className="w-4 h-4 text-slate-500 flex-shrink-0 mr-1 hidden md:block" />
        {genres.map((genre) => {
          const isSelected = selectedGenre === genre;
          return (
            <button
              id={`genre-pill-${genre.toLowerCase().replace(/\s+/g, '-')}`}
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                isSelected
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-1 ring-purple-400/50'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700/40'
              }`}
            >
              {genre === 'Procedural Synth' && <Sparkles className="w-3 h-3 inline mr-1 text-amber-300" />}
              {genre}
            </button>
          );
        })}
      </div>
    </header>
  );
};
