import React, { useState } from 'react';
import { Sparkles, Radio, Music, Play, Pause, Disc } from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

interface SynthNote {
  note: string;
  freq: number;
  color: string;
}

export const SynthPadView: React.FC = () => {
  const [waveType, setWaveType] = useState<OscillatorType>('sine');
  const [activeNote, setActiveNote] = useState<string | null>(null);

  const notes: SynthNote[] = [
    { note: 'C4', freq: 261.63, color: 'from-purple-600 to-indigo-600' },
    { note: 'D4', freq: 293.66, color: 'from-indigo-600 to-blue-600' },
    { note: 'E4', freq: 329.63, color: 'from-blue-600 to-teal-600' },
    { note: 'G4', freq: 392.00, color: 'from-teal-600 to-emerald-600' },
    { note: 'A4', freq: 440.00, color: 'from-emerald-600 to-amber-600' },
    { note: 'C5', freq: 523.25, color: 'from-amber-600 to-rose-600' },
    { note: 'D5', freq: 587.33, color: 'from-rose-600 to-pink-600' },
    { note: 'E5', freq: 659.25, color: 'from-pink-600 to-fuchsia-600' }
  ];

  const handlePadPress = (note: SynthNote) => {
    setActiveNote(note.note);
    audioEngine.playCustomNote(note.freq, waveType, 0.6);
    setTimeout(() => {
      setActiveNote(null);
    }, 300);
  };

  return (
    <div id="synth-studio-view" className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 backdrop-blur-xl shadow-2xl max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">Live Web Audio Synth Pads</h2>
            <p className="text-xs text-slate-400">Tap pads to play real-time polyphonic synthesizer melodies</p>
          </div>
        </div>

        {/* Waveform type picker */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['sine', 'triangle', 'sawtooth', 'square'] as OscillatorType[]).map((type) => (
            <button
              id={`synth-wave-${type}`}
              key={type}
              onClick={() => setWaveType(type)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                waveType === type
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Pads Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-950/60 rounded-xl border border-slate-800">
        {notes.map((item) => {
          const isActive = activeNote === item.note;
          return (
            <button
              id={`synth-pad-${item.note}`}
              key={item.note}
              onClick={() => handlePadPress(item)}
              className={`aspect-square rounded-2xl p-4 flex flex-col justify-between items-start transition-all duration-150 bg-gradient-to-br ${item.color} ${
                isActive
                  ? 'scale-95 ring-4 ring-white shadow-2xl brightness-125'
                  : 'hover:scale-105 opacity-85 hover:opacity-100 shadow-lg'
              }`}
            >
              <span className="text-xs font-mono font-bold text-white/80 uppercase">Pentatonic</span>
              <div className="w-full text-center my-auto">
                <span className="text-2xl font-black text-white tracking-widest drop-shadow-md">
                  {item.note}
                </span>
                <p className="text-[10px] font-mono text-white/70 mt-1">{Math.round(item.freq)} Hz</p>
              </div>
              <Radio className="w-4 h-4 text-white/60 self-end" />
            </button>
          );
        })}
      </div>

      {/* Info & Instructions */}
      <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
        <span className="flex items-center gap-2">
          <Disc className="w-4 h-4 text-purple-400 animate-spin-slow" />
          Web Audio API Direct Frequency Synthesis
        </span>
        <span className="font-mono text-slate-500">Zero Latency • Browser Native</span>
      </div>
    </div>
  );
};
