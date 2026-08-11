import React, { useState } from 'react';
import { X, Plus, Sparkles, FolderPlus } from 'lucide-react';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, gradient: string) => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGradient, setSelectedGradient] = useState('from-purple-600 via-pink-600 to-indigo-900');

  if (!isOpen) return null;

  const gradients = [
    'from-purple-600 via-pink-600 to-indigo-900',
    'from-blue-600 via-teal-600 to-emerald-800',
    'from-amber-600 via-orange-600 to-rose-900',
    'from-fuchsia-600 via-rose-600 to-purple-950',
    'from-cyan-600 via-blue-700 to-slate-900'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name, description, selectedGradient);
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <div id="playlist-modal-backdrop" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div id="playlist-modal-card" className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative text-slate-100">
        <button
          id="close-playlist-modal"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Create Playlist</h2>
            <p className="text-xs text-slate-400">Organize your favorite music into custom mixes</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Playlist Name</label>
            <input
              id="playlist-name-input"
              type="text"
              required
              placeholder="e.g. Late Night Coding Vibes"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Description (Optional)</label>
            <textarea
              id="playlist-desc-input"
              rows={2}
              placeholder="What is the mood or vibe of this playlist?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">Cover Theme Gradient</label>
            <div className="grid grid-cols-5 gap-2">
              {gradients.map((grad, idx) => (
                <button
                  id={`gradient-option-${idx}`}
                  key={grad}
                  type="button"
                  onClick={() => setSelectedGradient(grad)}
                  className={`h-10 rounded-xl bg-gradient-to-br ${grad} border-2 transition-transform ${
                    selectedGradient === grad ? 'border-white scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              id="cancel-playlist-modal"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              id="submit-playlist-modal"
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
