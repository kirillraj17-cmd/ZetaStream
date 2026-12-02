export type MediaCategory = 'movies' | 'series' | 'games';

export type NavSection = 'movies' | 'series' | 'games' | 'downloads' | 'settings';

export type QualityTier = 'high' | 'medium' | 'low';

export interface MediaVariant {
  id: string;
  seeds: number;
  peers: number;
  qualityTier: QualityTier;
  qualityLabel: string;
  videoSpec: string;
  resolution: string;
  language: string;
  subtitles: string;
  voiceStudio: string;
  sizeMB: number;
  sizeLabel: string;
  platform?: 'Windows' | 'Android' | 'Windows / Android';
  magnetLink: string;
}

export interface SeriesEpisode {
  number: number;
  title: string;
  duration: string;
  description: string;
}

export interface SeriesSeason {
  seasonNumber: number;
  episodes: SeriesEpisode[];
}

export interface PosterTheme {
  bgFrom: string;
  bgTo: string;
  accent: string;
  motif: 'planet' | 'flame' | 'city' | 'wave' | 'crown' | 'shield' | 'truck' | 'gear' | 'compass';
  tagline?: string;
}

export interface CatalogItem {
  id: string;
  category: MediaCategory;
  title: string;
  originalTitle: string;
  year: number;
  rating: number;
  imdbRating?: number;
  kpRating?: number;
  genres: string[];
  countries: string[];
  duration?: string;
  budget?: string;
  boxOffice?: string;
  premiere?: string;
  directorOrDeveloper: string;
  castOrPublisher: string[];
  description: string;
  posterUrl?: string;
  posterTheme: PosterTheme;
  isAdult?: boolean;
  maxQuality: '4K UHD' | '1080p' | '720p' | 'Repack' | 'APK';
  platform?: 'Windows' | 'Android' | 'Windows / Android';
  seasons?: SeriesSeason[];
  variants: MediaVariant[];
  relatedIds: string[];
}

export type DownloadStatus = 'downloading' | 'paused' | 'queued' | 'completed';

export interface DownloadTask {
  id: string;
  itemId: string;
  variantId: string;
  category: MediaCategory;
  title: string;
  variantLabel: string;
  voiceStudio: string;
  posterUrl?: string;
  posterTheme: PosterTheme;
  totalMB: number;
  downloadedMB: number;
  speedKBps: number;
  uploadKBps: number;
  status: DownloadStatus;
  addedAt: number;
  magnetLink?: string;
  episodeLabel?: string;
}

export interface AudioPriorityRule {
  id: string;
  audioLanguage: string;
  subtitleLanguage: string;
}

export type AppLanguage = 'ru' | 'uk' | 'en';
export type InterfaceScale = '100' | '110' | '125' | 'auto';

export interface AppSettings {
  language: AppLanguage;
  scale: InterfaceScale;
  autoLaunchForDownloads: boolean;
  captureTorrentAndMagnet: boolean;
  hideAdultContent: boolean;
  shareViaDlna: boolean;
  priorities: AudioPriorityRule[];
  hideItemsWithoutPriority: boolean;
  maxConcurrentDownloads: number;
  downloadFolder: string;
  downloadSpeedLimitKBps: number; // 0 = unlimited
  uploadSpeedLimitKBps: number; // 0 = unlimited
}

export interface CatalogFilters {
  listMode: 'all' | 'favorites' | 'watched';
  genre: string;
  country: string;
  year: string;
  minRating: string;
  quality: string;
  platform: string;
  sortBy: 'popularity' | 'rating' | 'year' | 'title';
}
