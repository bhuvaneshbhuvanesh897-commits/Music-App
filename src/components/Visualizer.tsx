import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../services/audioEngine';
import { VisualizerMode } from '../types';

interface VisualizerProps {
  mode: VisualizerMode;
  isPlaying: boolean;
  className?: string;
  accentColor?: string;
}

export const Visualizer: React.FC<VisualizerProps> = ({
  mode,
  isPlaying,
  className = '',
  accentColor = '#8b5cf6' // Tailwind purple-500 default
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: { x: number; y: number; size: number; speedY: number; opacity: number }[] = [];

    const initParticles = (width: number, height: number) => {
      particles = Array.from({ length: 30 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 4 + 1,
        speedY: Math.random() * 1 + 0.2,
        opacity: Math.random() * 0.7 + 0.3
      }));
    };

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      if (particles.length === 0 && width > 0) {
        initParticles(width, height);
      }

      ctx.clearRect(0, 0, width, height);

      const freqData = audioEngine.getFrequencyData();
      const waveData = audioEngine.getWaveformData();

      if (mode === 'bars') {
        const barCount = 32;
        const barWidth = (width / barCount) * 0.75;
        const gap = (width / barCount) * 0.25;

        for (let i = 0; i < barCount; i++) {
          const val = isPlaying ? freqData[i] || 10 : 8 + Math.sin(Date.now() / 300 + i) * 4;
          const barHeight = (val / 255) * (height * 0.85);

          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, accentColor);
          gradient.addColorStop(1, '#ec4899'); // pink accent top

          ctx.fillStyle = gradient;
          const x = i * (barWidth + gap) + gap / 2;
          const y = height - barHeight;

          // Rounded top bars
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
          ctx.fill();
        }
      } else if (mode === 'wave') {
        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.strokeStyle = accentColor;

        const sliceWidth = width / waveData.length;
        let x = 0;

        for (let i = 0; i < waveData.length; i++) {
          const v = isPlaying ? waveData[i] / 128.0 : 1 + Math.sin((Date.now() / 200) + i * 0.1) * 0.05;
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.stroke();
      } else if (mode === 'aura') {
        const centerX = width / 2;
        const centerY = height / 2;
        const bassVal = isPlaying ? (freqData[2] || 50) : 40 + Math.sin(Date.now() / 400) * 10;
        const baseRadius = Math.min(width, height) * 0.25;
        const auraRadius = baseRadius + (bassVal / 255) * 40;

        // Outer glow aura
        const gradient = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.5, centerX, centerY, auraRadius);
        gradient.addColorStop(0, `${accentColor}99`);
        gradient.addColorStop(0.7, `${accentColor}33`);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Inner ring
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff88';
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (mode === 'particles') {
        const bassLevel = isPlaying ? ((freqData[1] || 20) / 255) : 0.2;

        particles.forEach((p) => {
          p.y -= p.speedY * (1 + bassLevel * 2);
          if (p.y < 0) {
            p.y = height;
            p.x = Math.random() * width;
          }

          ctx.fillStyle = accentColor;
          ctx.globalAlpha = p.opacity * (0.4 + bassLevel * 0.6);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + bassLevel), 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [mode, isPlaying, accentColor]);

  // Handle high resolution canvas resizing
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio || rect.width;
        canvas.height = rect.height * window.devicePixelRatio || rect.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div id="visualizer-container" className={`relative overflow-hidden ${className}`}>
      <canvas
        id="visualizer-canvas"
        ref={canvasRef}
        className="w-full h-full block"
      />
    </div>
  );
};
