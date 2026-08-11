import { Track, Playlist } from '../types';

export const TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Midnight Lofi Chill',
    artist: 'Aura Dreams',
    album: 'Nocturnal Echoes',
    genre: 'Lofi',
    duration: 184,
    coverGradient: 'from-violet-600 via-purple-700 to-indigo-900',
    coverPattern: 'waves',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    synthPreset: 'chill-lofi',
    lyrics: [
      { time: 0, text: '♪ (Muted vinyl crackle & warm electric piano) ♪' },
      { time: 12, text: 'Late night city lights flicker in the rain' },
      { time: 24, text: 'Soft coffee steam and quiet streetlamp glow' },
      { time: 38, text: 'Counting neon shadows on the window pane' },
      { time: 52, text: 'Letting all the worries fade away slow' },
      { time: 70, text: '♪ (Smooth jazzy chord progression) ♪' },
      { time: 92, text: 'Midnight breeze carrying a soothing tune' },
      { time: 110, text: 'Drifting away under the silver moon' },
      { time: 135, text: '♪ (Gentle fade out) ♪' }
    ]
  },
  {
    id: 'track-2',
    title: 'Neon Skyline 1984',
    artist: 'CyberDrive',
    album: 'Retro Horizon',
    genre: 'Synthwave',
    duration: 215,
    coverGradient: 'from-fuchsia-600 via-pink-600 to-rose-900',
    coverPattern: 'neon',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    synthPreset: 'synthwave-bass',
    lyrics: [
      { time: 0, text: '⚡ (Arpeggiated analog synth pulsing) ⚡' },
      { time: 15, text: 'Driving down the grid line at midnight' },
      { time: 30, text: 'Pink lasers beam through the digital mist' },
      { time: 48, text: 'Speeding through the synthetic horizon' },
      { time: 65, text: 'In a world where retro dreams exist' },
      { time: 85, text: '⚡ (Electric guitar solo synth modulation) ⚡' },
      { time: 120, text: 'High voltage heartbeats in synched rhythm' },
      { time: 145, text: 'Lost in the nostalgic analog glow' },
      { time: 175, text: 'Neon skyline burning infinitely bright' }
    ]
  },
  {
    id: 'track-3',
    title: 'Starlight Meditation',
    artist: 'Zenith Waves',
    album: 'Cosmology',
    genre: 'Ambient',
    duration: 240,
    coverGradient: 'from-blue-600 via-cyan-700 to-teal-900',
    coverPattern: 'circles',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    synthPreset: 'space-zen',
    lyrics: [
      { time: 0, text: '🌌 (Ethereal spatial pads and subtle frequency hums) 🌌' },
      { time: 25, text: 'Breathe in the calm celestial silence' },
      { time: 55, text: 'Floating weightless past galactic tides' },
      { time: 90, text: 'Every particle echoing peace' },
      { time: 130, text: 'Deep tranquil space where time abides' },
      { time: 170, text: 'Harmonic vibrations restoring the spirit' },
      { time: 200, text: '🌌 (Deep serene resonance) 🌌' }
    ]
  },
  {
    id: 'track-4',
    title: 'Rainy Cafe Piano',
    artist: 'Clara Vance',
    album: 'Solitude in D Minor',
    genre: 'Classical',
    duration: 198,
    coverGradient: 'from-amber-700 via-orange-800 to-stone-900',
    coverPattern: 'dots',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    synthPreset: 'piano-chords',
    lyrics: [
      { time: 0, text: '🎹 (Soft grand piano melody with rain ambience) 🎹' },
      { time: 16, text: 'Raindrops tap against the glass' },
      { time: 35, text: 'A warm tea cup resting on wood' },
      { time: 60, text: 'Memories gently dance and pass' },
      { time: 88, text: 'Finding peace right where I stood' },
      { time: 120, text: '🎹 (Rising arpeggios & emotional chords) 🎹' },
      { time: 160, text: 'Quiet reflection as the thunderstorm clears' }
    ]
  },
  {
    id: 'track-5',
    title: 'Acoustic Morning Breeze',
    artist: 'River & Pines',
    album: 'Woodland Sessions',
    genre: 'Acoustic',
    duration: 175,
    coverGradient: 'from-emerald-600 via-teal-700 to-slate-900',
    coverPattern: 'grid',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    synthPreset: 'chill-lofi',
    lyrics: [
      { time: 0, text: '🎸 (Fingerpicked acoustic guitar & birdsong) 🎸' },
      { time: 14, text: 'Sunlight filtering through pine trees' },
      { time: 32, text: 'Morning dew shining on the mountain trail' },
      { time: 54, text: 'Fresh air breathing life into the dawn' },
      { time: 80, text: 'Simple steps on a path where peace prevails' },
      { time: 110, text: '🎸 (Warm rhythmic strumming) 🎸' },
      { time: 140, text: 'Golden light welcoming a brand new day' }
    ]
  },
  {
    id: 'track-6',
    title: 'Quantum Synth Odyssey',
    artist: 'Procedural Audio Engine',
    album: 'Generated Resonance',
    genre: 'Procedural Synth',
    duration: 300,
    coverGradient: 'from-cyan-500 via-blue-600 to-indigo-950',
    coverPattern: 'neon',
    isSynthTrack: true,
    synthPreset: 'space-zen',
    lyrics: [
      { time: 0, text: '⚛️ (Live Web Audio API procedural synthesis active) ⚛️' },
      { time: 15, text: 'Real-time mathematical audio wave generation' },
      { time: 40, text: 'Generative oscillator frequencies harmonizing' },
      { time: 80, text: 'Sub-bass warmth blended with crystalline leads' },
      { time: 130, text: 'Zero network buffering — pure browser synthesis' },
      { time: 180, text: 'Infinitely evolving procedural chords' }
    ]
  },
  {
    id: 'track-7',
    title: 'Deep Focus Beta Waves',
    artist: 'Cognitive Flow',
    album: 'Brainwave Symphony',
    genre: 'Ambient',
    duration: 260,
    coverGradient: 'from-indigo-600 via-blue-700 to-gray-900',
    coverPattern: 'circles',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
    synthPreset: 'ambient-drone',
    lyrics: [
      { time: 0, text: '🧠 (Isochronic tones & deep focus ambient swell) 🧠' },
      { time: 20, text: 'Lock into the state of peak concentration' },
      { time: 60, text: 'Distractions dissolving into clarity' },
      { time: 110, text: 'Effortless mental flow and deep insight' },
      { time: 180, text: 'Sustained cognitive harmony' }
    ]
  },
  {
    id: 'track-8',
    title: 'Tokyo Sunset Lofi',
    artist: 'Nujabeats',
    album: 'Shibuya Dusk',
    genre: 'Lofi',
    duration: 205,
    coverGradient: 'from-rose-600 via-amber-600 to-purple-900',
    coverPattern: 'waves',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    synthPreset: 'chill-lofi',
    lyrics: [
      { time: 0, text: '🌇 (Soft saxophone sample & lofi hip-hop beat) 🌇' },
      { time: 18, text: 'Golden hour lights across Shibuya Crossing' },
      { time: 42, text: 'Train ringing softly in the distance' },
      { time: 70, text: 'Chilled beats matching the evening stride' },
      { time: 110, text: '🌇 (Jazzy fender rhodes improvisation) 🌇' },
      { time: 150, text: 'Dusk settling gently over the city skyline' }
    ]
  }
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'playlist-chill',
    name: 'Chill & Study Vibes',
    description: 'Relaxing lofi beats and acoustic piano to enhance focus and ease stress.',
    trackIds: ['track-1', 'track-4', 'track-5', 'track-8'],
    coverGradient: 'from-purple-600 via-indigo-600 to-blue-800'
  },
  {
    id: 'playlist-synth',
    name: 'Night Drive Synthwave',
    description: 'Pulsing analog synthesizers and retro neon anthems for nocturnal journeys.',
    trackIds: ['track-2', 'track-6'],
    coverGradient: 'from-fuchsia-600 via-pink-600 to-purple-900'
  },
  {
    id: 'playlist-focus',
    name: 'Deep Focus & Zen',
    description: 'Ambient spatial drones and cognitive flow soundscapes for deep work.',
    trackIds: ['track-3', 'track-6', 'track-7'],
    coverGradient: 'from-cyan-600 via-teal-700 to-slate-900'
  }
];
