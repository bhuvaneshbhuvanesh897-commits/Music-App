import React, { useEffect, useRef } from 'react';
import { LyricLine } from '../types';
import { Mic2 } from 'lucide-react';

interface LyricsViewProps {
  lyrics?: LyricLine[];
  currentTime: number;
  trackTitle: string;
  artist: string;
}

export const LyricsView: React.FC<LyricsViewProps> = ({
  lyrics,
  currentTime,
  trackTitle,
  artist
}) => {
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  // Determine current active lyric line
  const activeIndex = lyrics
    ? lyrics.reduce((acc, line, idx) => {
        if (currentTime >= line.time) return idx;
        return acc;
      }, 0)
    : -1;

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex]);

  if (!lyrics || lyrics.length === 0) {
    return (
      <div id="lyrics-empty" className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
        <Mic2 className="w-12 h-12 mb-3 text-slate-600 animate-bounce" />
        <p className="font-semibold text-slate-400">Instrumental Track</p>
        <p className="text-xs text-slate-500 mt-1">No timed lyrics available for this song.</p>
      </div>
    );
  }

  return (
    <div id="lyrics-container" className="flex flex-col h-full p-6 bg-slate-900/60 rounded-2xl border border-slate-800/80 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-3">
        <Mic2 className="w-5 h-5 text-purple-400" />
        <div>
          <h3 className="font-bold text-slate-100 text-sm">{trackTitle} — Synced Lyrics</h3>
          <p className="text-xs text-slate-400">{artist}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-thin">
        {lyrics.map((line, idx) => {
          const isActive = idx === activeIndex;
          return (
            <p
              id={`lyric-line-${idx}`}
              key={idx}
              ref={isActive ? activeLineRef : null}
              className={`text-base sm:text-lg font-medium transition-all duration-300 leading-relaxed ${
                isActive
                  ? 'text-purple-300 font-bold scale-105 origin-left drop-shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {line.text}
            </p>
          );
        })}
      </div>
    </div>
  );
};
