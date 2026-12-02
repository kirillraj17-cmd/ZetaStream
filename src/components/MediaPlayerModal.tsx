import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CatalogItem, MediaVariant, SeriesEpisode } from '../types';

interface MediaPlayerModalProps {
  item: CatalogItem;
  initialVariant: MediaVariant;
  initialEpisode?: SeriesEpisode;
  initialSeasonNumber?: number;
  onClose: () => void;
}

function parseDurationSeconds(durationStr?: string): number {
  if (!durationStr) return 5400;
  const parts = durationStr.split(':').map((n) => parseInt(n, 10));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    // Either MM:SS for episodes or HH:MM for movies
    if (parts[0] <= 5) {
      return parts[0] * 3600 + parts[1] * 60;
    }
    return parts[0] * 60 + parts[1];
  }
  return 5400;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const MediaPlayerModal: React.FC<MediaPlayerModalProps> = ({
  item,
  initialVariant,
  initialEpisode,
  initialSeasonNumber,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeVariant, setActiveVariant] = useState<MediaVariant>(initialVariant);
  const [activeEpisode, setActiveEpisode] = useState<SeriesEpisode | undefined>(
    initialEpisode
  );

  const totalSeconds = useMemo(
    () => parseDurationSeconds(activeEpisode?.duration ?? item.duration),
    [activeEpisode, item.duration]
  );

  const subtitleLines = useMemo(() => {
    const firstSentence = item.description.split('.')[0] || item.title;
    return [
      { from: 0, to: 6, text: `${item.title} (${item.year})` },
      { from: 6, to: 14, text: firstSentence },
      {
        from: 14,
        to: 24,
        text: activeEpisode
          ? `${activeEpisode.title} — ${activeEpisode.description}`
          : `${item.directorOrDeveloper} · ${activeVariant.voiceStudio}`,
      },
    ];
  }, [item, activeEpisode, activeVariant]);

  const activeSubtitle = useMemo(() => {
    if (!showSubtitles) return null;
    const loopTime = currentTime % 26;
    return subtitleLines.find((s) => loopTime >= s.from && loopTime < s.to)?.text ?? null;
  }, [showSubtitles, currentTime, subtitleLines]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setCurrentTime((t) => (t + playbackRate >= totalSeconds ? 0 : t + playbackRate));
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, playbackRate, totalSeconds]);

  // Keyboard shortcuts for Windows Desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
      if (e.key === 'ArrowRight') setCurrentTime((t) => Math.min(totalSeconds, t + 10));
      if (e.key === 'ArrowLeft') setCurrentTime((t) => Math.max(0, t - 10));
      if (e.key.toLowerCase() === 'm') setIsMuted((m) => !m);
      if (e.key.toLowerCase() === 'f') toggleFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [totalSeconds, onClose]);

  // Smooth atmospheric cinema stream renderer on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let img: HTMLImageElement | null = null;
    let imgReady = false;

    if (item.posterUrl) {
      img = new Image();
      img.src = item.posterUrl;
      img.onload = () => {
        imgReady = true;
      };
    }

    let phase = 0;
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      if (isPlaying) phase += 0.012 * playbackRate;

      // Ambient dark background gradient
      const grad = ctx.createRadialGradient(
        w * (0.5 + Math.sin(phase * 0.5) * 0.12),
        h * (0.4 + Math.cos(phase * 0.4) * 0.08),
        40,
        w * 0.5,
        h * 0.5,
        w * 0.75
      );
      grad.addColorStop(0, item.posterTheme.bgFrom);
      grad.addColorStop(1, '#080a0d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Slow Ken Burns cinematic drift on poster backdrop if loaded
      if (img && imgReady) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        const scale = 1.08 + Math.sin(phase * 0.25) * 0.04;
        const drawW = w * scale;
        const drawH = (img.height / img.width) * drawW;
        const offsetX = (w - drawW) / 2 + Math.sin(phase * 0.3) * 18;
        const offsetY = (h - drawH) / 2 + Math.cos(phase * 0.2) * 14;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();
      }

      // Atmospheric light sweep
      const sweep = ctx.createLinearGradient(0, 0, w, h);
      sweep.addColorStop(0, 'rgba(0,0,0,0.65)');
      sweep.addColorStop(0.5, 'rgba(0,0,0,0.2)');
      sweep.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, w, h);

      // Subtle floating dust particles
      ctx.fillStyle = item.posterTheme.accent + '44';
      for (let i = 0; i < 18; i++) {
        const px = ((i * 97 + phase * 22) % (w + 40)) - 20;
        const py = ((i * 53 + Math.sin(phase + i) * 30) % h + h) % h;
        ctx.beginPath();
        ctx.arc(px, py, (i % 3) + 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cinema letterbox bars
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillRect(0, 0, w, 34);
      ctx.fillRect(0, h - 34, w, 34);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [item, isPlaying, playbackRate]);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const currentEpisodes = useMemo(() => {
    if (!item.seasons || !initialSeasonNumber) return [];
    return (
      item.seasons.find((s) => s.seasonNumber === initialSeasonNumber)?.episodes ?? []
    );
  }, [item.seasons, initialSeasonNumber]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
    >
      {/* Top Player Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#12161b]/90 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <div className="truncate font-display text-sm font-bold text-white sm:text-base">
            {item.title}
            {activeEpisode ? ` — Серия ${activeEpisode.number}: ${activeEpisode.title}` : ''}
          </div>
          <div className="truncate font-mono text-[11px] text-[#94a0b0] tabular-nums">
            {activeVariant.qualityLabel} · {activeVariant.resolution} · {activeVariant.voiceStudio}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть плеер"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Viewport */}
      <div
        onClick={() => setIsPlaying((p) => !p)}
        className="relative flex flex-1 cursor-pointer items-center justify-center overflow-hidden bg-black"
      >
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="max-h-full max-w-full object-contain"
        />

        {/* Center Title / Pause Overlay */}
        {!isPlaying && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/40">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0088ff] text-white shadow-xl">
              <Play className="ml-1 h-7 w-7 fill-current" />
            </div>
            <span className="mt-3 text-sm font-medium text-white/90">Пауза</span>
          </div>
        )}

        {/* Synced Subtitles Overlay */}
        {activeSubtitle && (
          <div className="pointer-events-none absolute bottom-8 left-1/2 w-[90%] max-w-2xl -translate-x-1/2 text-center">
            <span className="inline-block rounded bg-black/75 px-3.5 py-1.5 text-sm leading-snug text-white shadow sm:text-base">
              {activeSubtitle}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="space-y-3 border-t border-white/10 bg-[#12161b]/95 px-4 py-3 pb-safe sm:px-6">
        {/* Timeline Scrubber */}
        <div className="flex items-center gap-3">
          <span className="w-14 font-mono text-xs text-[#cbd4df] tabular-nums">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={totalSeconds}
            value={currentTime}
            onChange={(e) => setCurrentTime(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer accent-[#0088ff]"
          />
          <span className="w-14 text-right font-mono text-xs text-[#8a95a5] tabular-nums">
            {formatTime(totalSeconds)}
          </span>
        </div>

        {/* Control Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-[#0088ff] text-white hover:bg-[#1a96ff]"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => setCurrentTime((t) => Math.max(0, t - 10))}
              title="-10 сек"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg text-[#cbd4df] hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentTime((t) => Math.min(totalSeconds, t + 10))}
              title="+10 сек"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg text-[#cbd4df] hover:bg-white/10 hover:text-white"
            >
              <RotateCw className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 pl-2 sm:flex">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#cbd4df] hover:bg-white/10"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setIsMuted(false);
                  setVolume(Number(e.target.value));
                }}
                className="w-20 accent-[#0088ff]"
              />
            </div>
          </div>

          {/* Quality, Episode, Subtitles, Fullscreen */}
          <div className="flex flex-wrap items-center gap-2">
            {currentEpisodes.length > 0 && (
              <select
                value={activeEpisode?.number ?? 1}
                onChange={(e) => {
                  const found = currentEpisodes.find(
                    (ep) => ep.number === Number(e.target.value)
                  );
                  if (found) {
                    setActiveEpisode(found);
                    setCurrentTime(0);
                  }
                }}
                className="min-h-[38px] rounded-md border border-white/15 bg-[#1e242c] px-2.5 text-xs text-white"
              >
                {currentEpisodes.map((ep) => (
                  <option key={ep.number} value={ep.number}>
                    Серия {ep.number}: {ep.title}
                  </option>
                ))}
              </select>
            )}

            <select
              value={activeVariant.id}
              onChange={(e) => {
                const found = item.variants.find((v) => v.id === e.target.value);
                if (found) setActiveVariant(found);
              }}
              className="min-h-[38px] rounded-md border border-white/15 bg-[#1e242c] px-2.5 text-xs text-white"
            >
              {item.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.qualityLabel} · {v.voiceStudio.slice(0, 26)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setPlaybackRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 1.5 : 1))
              }
              className="min-h-[38px] rounded-md border border-white/15 bg-[#1e242c] px-2.5 font-mono text-xs text-white hover:bg-[#2a323d]"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              title="Субтитры"
              className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border transition-colors ${
                showSubtitles
                  ? 'border-[#0088ff] bg-[#0088ff]/20 text-[#4daeff]'
                  : 'border-white/15 bg-[#1e242c] text-[#9aa5b5]'
              }`}
            >
              <Subtitles className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title="На весь экран"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-white/15 bg-[#1e242c] text-white hover:bg-[#2a323d]"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
