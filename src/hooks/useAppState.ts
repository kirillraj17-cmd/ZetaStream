import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  CatalogItem,
  DownloadTask,
  MediaCategory,
  MediaVariant,
} from '../types';

const STORAGE_KEYS = {
  favorites: 'zetastream_favorites_v1',
  watched: 'zetastream_watched_v1',
  downloads: 'zetastream_downloads_v1',
  settings: 'zetastream_settings_v1',
};

const isAndroidEnv =
  typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ru',
  scale: 'auto',
  autoLaunchForDownloads: true,
  captureTorrentAndMagnet: true,
  hideAdultContent: false,
  shareViaDlna: true,
  priorities: [
    { id: 'p1', audioLanguage: 'рус', subtitleLanguage: 'без субтитров' },
    { id: 'p2', audioLanguage: 'без перевода', subtitleLanguage: 'рус' },
  ],
  hideItemsWithoutPriority: false,
  maxConcurrentDownloads: 4,
  downloadFolder: isAndroidEnv
    ? '/storage/emulated/0/Download/ZetaStream'
    : 'D:\\ZetaStream Downloads',
  downloadSpeedLimitKBps: 0,
  uploadSpeedLimitKBps: 0,
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatSpeed(kbps: number, lang: AppSettings['language'] = 'ru'): string {
  const secUnit = lang === 'en' ? '/s' : '/с';
  const kbUnit = lang === 'en' ? 'KB' : 'КБ';
  const mbUnit = lang === 'en' ? 'MB' : 'МБ';
  const bUnit = lang === 'en' ? 'B' : 'Б';

  if (kbps <= 0) return `0 ${bUnit}${secUnit}`;
  if (kbps >= 1024) {
    return `${(kbps / 1024).toFixed(1).replace('.', ',')} ${mbUnit}${secUnit}`;
  }
  return `${kbps.toFixed(1).replace('.', ',')} ${kbUnit}${secUnit}`;
}

export function formatSizeMB(mb: number, lang: AppSettings['language'] = 'ru'): string {
  const mbUnit = lang === 'en' ? 'MB' : 'МБ';
  const gbUnit = lang === 'en' ? 'GB' : 'ГБ';
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(1).replace('.', ',')} ${gbUnit}`;
  }
  return `${Math.round(mb)} ${mbUnit}`;
}

export function formatETA(remainingMB: number, speedKBps: number): string {
  if (speedKBps <= 0 || remainingMB <= 0) return '—';
  const totalSec = Math.round((remainingMB * 1024) / speedKBps);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}ч ${m}м`;
  if (m > 0) return `${m}м ${s}с`;
  return `${s}с`;
}

export function pickBestVariant(item: CatalogItem, settings: AppSettings): MediaVariant {
  if (item.variants.length === 0) {
    throw new Error(`No variants for item ${item.id}`);
  }
  for (const rule of settings.priorities) {
    const match = item.variants.find((v) => {
      const audioMatch =
        rule.audioLanguage === 'без перевода'
          ? v.language.includes('анг') || v.language.includes('яп')
          : v.language.toLowerCase().includes(rule.audioLanguage.toLowerCase());
      const subMatch =
        rule.subtitleLanguage === 'без субтитров'
          ? true
          : v.subtitles.toLowerCase().includes(rule.subtitleLanguage.toLowerCase());
      return audioMatch && subMatch;
    });
    if (match) return match;
  }
  return item.variants[0];
}

export function exportDownloadToDevice(task: DownloadTask) {
  const safeName = task.title
    .replace(/[^\p{L}\p{N}\s._-]/gu, '')
    .trim()
    .replace(/\s+/g, '_');

  const manifestContent = [
    `ZetaStream Media Package`,
    `========================`,
    `Title: ${task.title}`,
    `Category: ${task.category}`,
    `Variant: ${task.variantLabel}`,
    `Release / Studio: ${task.voiceStudio}`,
    `Size: ${formatSizeMB(task.totalMB)}`,
    task.episodeLabel ? `Episode: ${task.episodeLabel}` : null,
    task.magnetLink ? `Magnet URI: ${task.magnetLink}` : null,
    `Exported: ${new Date().toISOString()}`,
  ]
    .filter(Boolean)
    .join('\n');

  const blob = new Blob([manifestContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeName || 'zetastream_media'}.magnet.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useAppState() {
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadJSON<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [watched, setWatched] = useState<string[]>(() =>
    loadJSON<string[]>(STORAGE_KEYS.watched, [])
  );
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJSON<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [downloads, setDownloads] = useState<DownloadTask[]>(() =>
    loadJSON<DownloadTask[]>(STORAGE_KEYS.downloads, [])
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watched, JSON.stringify(watched));
  }, [watched]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.downloads, JSON.stringify(downloads));
  }, [downloads]);

  // Live download simulation engine respecting maxConcurrentDownloads and speed limits
  useEffect(() => {
    const timer = setInterval(() => {
      setDownloads((prev) => {
        const hasActiveOrQueued = prev.some(
          (t) => t.status === 'downloading' || t.status === 'queued'
        );
        if (!hasActiveOrQueued) return prev;

        let activeCount = prev.filter((t) => t.status === 'downloading').length;
        const limitKBps = settings.downloadSpeedLimitKBps;
        const uploadLimitKBps = settings.uploadSpeedLimitKBps;

        return prev.map((task) => {
          if (task.status === 'completed' || task.status === 'paused') {
            return task.speedKBps !== 0 || task.uploadKBps !== 0
              ? { ...task, speedKBps: 0, uploadKBps: 0 }
              : task;
          }

          if (task.status === 'queued') {
            if (activeCount < settings.maxConcurrentDownloads) {
              activeCount += 1;
              return { ...task, status: 'downloading' };
            }
            return { ...task, speedKBps: 0, uploadKBps: 0 };
          }

          // Enforce concurrency cap if user reduced maxConcurrentDownloads
          const baseSpeed = 4200 + Math.sin(Date.now() / 700 + task.addedAt) * 1400; // ~4.2 MB/s
          const perTaskCap =
            limitKBps > 0 ? Math.max(120, limitKBps / Math.max(1, activeCount)) : baseSpeed;
          const actualSpeedKBps = Math.round(Math.min(baseSpeed, perTaskCap));

          const rawUpload = 180 + Math.round(Math.random() * 140);
          const actualUploadKBps =
            uploadLimitKBps > 0 ? Math.min(rawUpload, uploadLimitKBps) : rawUpload;

          // Advance by ~0.8s worth of speed (scaled nicely so user sees real progress without waiting hours)
          const deltaMB = (actualSpeedKBps / 1024) * 3.5;
          const nextDownloaded = Math.min(task.totalMB, task.downloadedMB + deltaMB);

          if (nextDownloaded >= task.totalMB) {
            return {
              ...task,
              downloadedMB: task.totalMB,
              speedKBps: 0,
              uploadKBps: 0,
              status: 'completed',
            };
          }

          return {
            ...task,
            downloadedMB: nextDownloaded,
            speedKBps: actualSpeedKBps,
            uploadKBps: actualUploadKBps,
          };
        });
      });
    }, 800);

    return () => clearInterval(timer);
  }, [settings.maxConcurrentDownloads, settings.downloadSpeedLimitKBps, settings.uploadSpeedLimitKBps]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleWatched = useCallback((id: string) => {
    setWatched((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const markWatched = useCallback((id: string) => {
    setWatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const startDownload = useCallback(
    (item: CatalogItem, variant?: MediaVariant, episodeLabel?: string) => {
      const chosen = variant ?? pickBestVariant(item, settings);
      setDownloads((prev) => {
        const existing = prev.find(
          (d) =>
            d.itemId === item.id &&
            d.variantId === chosen.id &&
            d.episodeLabel === episodeLabel
        );
        if (existing) {
          if (existing.status === 'paused') {
            return prev.map((d) =>
              d.id === existing.id ? { ...d, status: 'queued' } : d
            );
          }
          return prev;
        }
        const activeCount = prev.filter((d) => d.status === 'downloading').length;
        const newTask: DownloadTask = {
          id: `${item.id}-${chosen.id}-${Date.now()}`,
          itemId: item.id,
          variantId: chosen.id,
          category: item.category,
          title: item.title,
          variantLabel: `${chosen.qualityLabel} · ${chosen.videoSpec}`,
          voiceStudio: chosen.voiceStudio,
          posterUrl: item.posterUrl,
          posterTheme: item.posterTheme,
          totalMB: chosen.sizeMB,
          downloadedMB: 0,
          speedKBps: 0,
          uploadKBps: 0,
          status: activeCount < settings.maxConcurrentDownloads ? 'downloading' : 'queued',
          addedAt: Date.now(),
          magnetLink: chosen.magnetLink,
          episodeLabel,
        };
        return [newTask, ...prev];
      });
    },
    [settings]
  );

  const addCustomDownload = useCallback(
    (magnetOrUrl: string, customName?: string, category: MediaCategory = 'movies') => {
      const trimmed = magnetOrUrl.trim();
      if (!trimmed) return;
      const inferredName =
        customName?.trim() ||
        (trimmed.startsWith('magnet:')
          ? 'Раздача по magnet-ссылке'
          : trimmed.split('/').pop() || 'Пользовательский файл');

      setDownloads((prev) => {
        const activeCount = prev.filter((d) => d.status === 'downloading').length;
        const newTask: DownloadTask = {
          id: `custom-${Date.now()}`,
          itemId: 'custom',
          variantId: 'custom',
          category,
          title: inferredName,
          variantLabel: trimmed.startsWith('magnet:') ? 'Magnet P2P' : 'Прямая ссылка HTTP',
          voiceStudio: 'Внешний источник',
          posterTheme: { bgFrom: '#24303f', bgTo: '#141921', accent: '#0088ff', motif: 'compass' },
          totalMB: 2450,
          downloadedMB: 0,
          speedKBps: 0,
          uploadKBps: 0,
          status: activeCount < settings.maxConcurrentDownloads ? 'downloading' : 'queued',
          addedAt: Date.now(),
          magnetLink: trimmed,
        };
        return [newTask, ...prev];
      });
    },
    [settings.maxConcurrentDownloads]
  );

  const pauseDownload = useCallback((taskId: string) => {
    setDownloads((prev) =>
      prev.map((t) =>
        t.id === taskId && (t.status === 'downloading' || t.status === 'queued')
          ? { ...t, status: 'paused', speedKBps: 0, uploadKBps: 0 }
          : t
      )
    );
  }, []);

  const resumeDownload = useCallback((taskId: string) => {
    setDownloads((prev) =>
      prev.map((t) =>
        t.id === taskId && t.status === 'paused' ? { ...t, status: 'queued' } : t
      )
    );
  }, []);

  const removeDownload = useCallback((taskId: string) => {
    setDownloads((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const totalDownloadSpeedKBps = useMemo(
    () => downloads.reduce((sum, d) => sum + (d.status === 'downloading' ? d.speedKBps : 0), 0),
    [downloads]
  );

  const totalUploadSpeedKBps = useMemo(
    () => downloads.reduce((sum, d) => sum + (d.status === 'downloading' ? d.uploadKBps : 0), 0),
    [downloads]
  );

  const activeDownloadCount = useMemo(
    () => downloads.filter((d) => d.status === 'downloading' || d.status === 'queued').length,
    [downloads]
  );

  return {
    favorites,
    watched,
    settings,
    setSettings,
    downloads,
    toggleFavorite,
    toggleWatched,
    markWatched,
    startDownload,
    addCustomDownload,
    pauseDownload,
    resumeDownload,
    removeDownload,
    totalDownloadSpeedKBps,
    totalUploadSpeedKBps,
    activeDownloadCount,
  };
}
