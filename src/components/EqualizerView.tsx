import React, { useState } from 'react';
import { Sliders, RotateCcw, Volume2, Sparkles } from 'lucide-react';
import { audioEngine, EQ_PRESETS } from '../services/audioEngine';
import { EqualizerBands, EQPresetName } from '../types';

export const EqualizerView: React.FC = () => {
  const [bands, setBands] = useState<EqualizerBands>(audioEngine.getCurrentEQBands());
  const [activePreset, setActivePreset] = useState<EQPresetName>('Flat');

  const handleBandChange = (band: keyof EqualizerBands, value: number) => {
    setBands((prev) => ({ ...prev, [band]: value }));
    audioEngine.setEqualizerBand(band, value);
  };

  const handlePresetSelect = (presetName: EQPresetName) => {
    setActivePreset(presetName);
    const newBands = EQ_PRESETS[presetName];
    setBands(newBands);
    audioEngine.setEqualizerPreset(presetName);
  };

  const bandConfigs: { key: keyof EqualizerBands; label: string; freq: string }[] = [
    { key: 'bass', label: 'Bass', freq: '60 Hz' },
    { key: 'lowMid', label: 'Low Mid', freq: '250 Hz' },
    { key: 'mid', label: 'Mid', freq: '1 kHz' },
    { key: 'highMid', label: 'High Mid', freq: '4 kHz' },
    { key: 'treble', label: 'Treble', freq: '12 kHz' }
  ];

  return (
    <div id="equalizer-view" className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 backdrop-blur-xl shadow-2xl max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">5-Band Studio Equalizer</h2>
            <p className="text-xs text-slate-400">Precision Web Audio Biquad Filter shaping</p>
          </div>
        </div>

        <button
          id="reset-eq-btn"
          onClick={() => handlePresetSelect('Flat')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold hover:bg-slate-700 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset to Flat
        </button>
      </div>

      {/* Preset Selector Buttons */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" /> EQ Presets
        </p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(EQ_PRESETS) as EQPresetName[]).map((preset) => {
            const isSelected = activePreset === preset;
            return (
              <button
                id={`eq-preset-${preset.toLowerCase().replace(/\s+/g, '-')}`}
                key={preset}
                onClick={() => handlePresetSelect(preset)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 border border-purple-400/40'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200 border border-slate-700/50'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5-Band Vertical Sliders Grid */}
      <div className="grid grid-cols-5 gap-3 sm:gap-6 bg-slate-950/60 p-6 rounded-xl border border-slate-800/80">
        {bandConfigs.map(({ key, label, freq }) => {
          const val = bands[key];
          return (
            <div key={key} className="flex flex-col items-center gap-3">
              <span className="text-xs font-mono font-bold text-purple-400">
                {val > 0 ? `+${val}` : val} dB
              </span>

              {/* Slider Track */}
              <div className="relative h-48 sm:h-56 flex items-center justify-center">
                <input
                  id={`eq-slider-${key}`}
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={val}
                  onChange={(e) => handleBandChange(key, parseFloat(e.target.value))}
                  className="h-44 sm:h-52 w-2 appearance-none bg-slate-800 rounded-lg outline-none cursor-pointer accent-purple-500 origin-center -rotate-90"
                />
              </div>

              <div className="text-center">
                <p className="text-xs font-bold text-slate-200">{label}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{freq}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-slate-500 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5 text-purple-400" /> Biquad LowShelf, Peaking & HighShelf Filters
        </span>
        <span>Range: -12dB to +12dB</span>
      </div>
    </div>
  );
};
