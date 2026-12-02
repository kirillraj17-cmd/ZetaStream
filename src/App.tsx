import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Download,
  Film,
  Gamepad2,
  MonitorDown,
  Search,
  Settings,
  SlidersHorizontal,
  Tv,
  WifiOff,
  X,
} from 'lucide-react';
import { CatalogView } from './components/CatalogView';
import { DetailView } from './components/DetailView';
import { DownloadsView } from './components/DownloadsView';
import { MediaPlayerModal } from './components/MediaPlayerModal';
import { SettingsView } from './components/SettingsView';
import { CATALOG_ITEMS } from './data/catalog';
import { formatSpeed, pickBestVariant, useAppState } from './hooks/useAppState';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { TRANSLATIONS } from './i18n/translations';
import {
  CatalogFilters,
  CatalogItem,
  DownloadTask,
  MediaCategory,
  MediaVariant,
  NavSection,
  SeriesEpisode,
} from './types';

const INITIAL_FILTERS: CatalogFilters = {
  listMode: 'all',
  genre: 'all',
  country: 'all',
  year: 'all',
  minRating: 'all',
  quality: 'all',
  platform: 'all',
  sortBy: 'popularity',
};

export default function App() {
  const {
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
  } = useAppState();

  const { isInstallable, isInstalled, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [activeNav, setActiveNav] = useState<NavSection>('movies');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [playerState, setPlayerState] = useState<{
    item: CatalogItem;
    variant: MediaVariant;
    episode?: SeriesEpisode;
    seasonNum?: number;
  } | null>(null);

  const t = TRANSLATIONS[settings.language];

  const visibleCatalog = useMemo(() => {
    return CATALOG_ITEMS.filter((item) => {
      if (settings.hideAdultContent && item.isAdult) return false;
      if (settings.hideItemsWithoutPriority) {
        const hasMatch = settings.priorities.some((rule) =>
          item.variants.some((v) => {
            const audioMatch =
              rule.audioLanguage === 'без перевода'
                ? v.language.includes('анг') || v.language.includes('яп')
                : v.language.toLowerCase().includes(rule.audioLanguage.toLowerCase());
            return audioMatch;
          })
        );
        if (!hasMatch) return false;
      }
      return true;
    });
  }, [settings.hideAdultContent, settings.hideItemsWithoutPriority, settings.priorities]);

  const selectedItem = useMemo(
    () => CATALOG_ITEMS.find((i) => i.id === selectedItemId) ?? null,
    [selectedItemId]
  );

  const downloadedItemIds = useMemo(
    () => new Set(downloads.map((d) => d.itemId)),
    [downloads]
  );

  const downloadedVariantIds = useMemo(
    () => new Set(downloads.map((d) => d.variantId)),
    [downloads]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleNavChange = (next: NavSection) => {
    setActiveNav(next);
    setSelectedItemId(null);
    if (next === 'movies' || next === 'series' || next === 'games') {
      setFilters(INITIAL_FILTERS);
    }
  };

  const handleOpenPlayer = (
    item: CatalogItem,
    variant?: MediaVariant,
    episode?: SeriesEpisode,
    seasonNum?: number
  ) => {
    const chosenVariant = variant ?? pickBestVariant(item, settings);
    markWatched(item.id);
    setPlayerState({
      item,
      variant: chosenVariant,
      episode: episode ?? item.seasons?.[0]?.episodes[0],
      seasonNum: seasonNum ?? item.seasons?.[0]?.seasonNumber,
    });
  };

  const handleDownload = (
    item: CatalogItem,
    variant?: MediaVariant,
    episodeLabel?: string
  ) => {
    startDownload(item, variant, episodeLabel);
    showToast(`${t.detail.addedToDownloads}: ${item.title}`);
  };

  const handlePlayTask = (task: DownloadTask) => {
    const matchedItem = CATALOG_ITEMS.find((i) => i.id === task.itemId);
    if (matchedItem) {
      const matchedVar =
        matchedItem.variants.find((v) => v.id === task.variantId) ??
        matchedItem.variants[0];
      handleOpenPlayer(matchedItem, matchedVar);
    } else {
      handleOpenPlayer({
        id: task.id,
        category: task.category,
        title: task.title,
        originalTitle: task.title,
        year: 2026,
        rating: 8.0,
        genres: ['видео'],
        countries: ['—'],
        duration: '01:45',
        directorOrDeveloper: task.voiceStudio,
        castOrPublisher: ['ZetaStream'],
        description: task.variantLabel,
        posterTheme: task.posterTheme,
        maxQuality: '1080p',
        variants: [
          {
            id: task.variantId,
            seeds: 1,
            peers: 0,
            qualityTier: 'high',
            qualityLabel: '1080p',
            videoSpec: task.variantLabel,
            resolution: '1080p',
            language: 'рус',
            subtitles: 'рус',
            voiceStudio: task.voiceStudio,
            sizeMB: task.totalMB,
            sizeLabel: `${(task.totalMB / 1024).toFixed(1)} ГБ`,
            magnetLink: task.magnetLink ?? '',
          },
        ],
        relatedIds: [],
      });
    }
  };

  const scaleStyle = useMemo(() => {
    if (settings.scale === '110') return { zoom: 1.06 } as React.CSSProperties;
    if (settings.scale === '125') return { zoom: 1.14 } as React.CSSProperties;
    return undefined;
  }, [settings.scale]);

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'movies', label: t.nav.movies, icon: Film },
    { id: 'series', label: t.nav.series, icon: Tv },
    { id: 'games', label: t.nav.games, icon: Gamepad2 },
    { id: 'downloads', label: t.nav.downloads, icon: Download },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const isCatalogView =
    !selectedItem &&
    (activeNav === 'movies' || activeNav === 'series' || activeNav === 'games');

  return (
    <div
      style={scaleStyle}
      className="flex min-h-screen w-full flex-col bg-[#20252b] text-[#e6ebf2] md:flex-row"
    >
      {/* Desktop Left Sidebar (Windows / Tablet Landscape) */}
      <aside className="hidden w-[212px] shrink-0 flex-col justify-between border-r border-[#2a3038] bg-[#191d22] md:sticky md:top-0 md:flex md:h-screen">
        <div>
          {/* Brand Wordmark */}
          <div className="flex h-[56px] items-center px-6">
            <button
              type="button"
              onClick={() => handleNavChange('movies')}
              className="font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap"
            >
              Zeta<span className="text-[#0088ff]">Stream</span>
            </button>
          </div>

          {/* ONLY 5 Clean Nav Items */}
          <nav className="mt-3 space-y-0.5 px-3">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeNav === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleNavChange(nav.id)}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-md px-3 text-[14.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#222830] text-[#0088ff]'
                      : 'text-[#cbd4df] hover:bg-[#20262e] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{nav.label}</span>
                  </span>

                  {nav.id === 'downloads' && totalDownloadSpeedKBps > 0 && (
                    <span className="font-mono text-[11px] font-semibold text-[#f5b81c] tabular-nums">
                      {formatSpeed(totalDownloadSpeedKBps, settings.language)}
                    </span>
                  )}

                  {nav.id === 'downloads' &&
                    totalDownloadSpeedKBps === 0 &&
                    activeDownloadCount > 0 && (
                      <span className="font-mono text-[11px] text-[#8a95a5] tabular-nums">
                        {activeDownloadCount}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom PWA Install button for Windows */}
        {!isInstalled && isInstallable && (
          <div className="border-t border-[#262c34] p-3">
            <button
              type="button"
              onClick={install}
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#0088ff]/15 px-3 py-2 text-xs font-semibold text-[#4daeff] transition-colors hover:bg-[#0088ff] hover:text-white"
            >
              <MonitorDown className="h-4 w-4 shrink-0" />
              <span className="truncate">{t.nav.installApp}</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-[68px] md:pb-0">
        {/* Top Search Header */}
        <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between gap-3 border-b border-[#2b313a] bg-[#20252b]/95 px-4 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {/* Mobile Brand or Back Button */}
            {selectedItem ? (
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                className="flex min-h-[40px] items-center gap-1 rounded-md px-2 text-sm font-medium text-[#cbd4df] transition-colors hover:bg-[#2a313b] hover:text-white whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t.topbar.back}</span>
              </button>
            ) : (
              <span className="font-display text-base font-extrabold tracking-tight text-white md:hidden whitespace-nowrap shrink-0">
                Zeta<span className="text-[#0088ff]">Stream</span>
              </span>
            )}

            {/* Search Input (shown on catalogs & detail) */}
            {(isCatalogView || selectedItem) && (
              <div className="relative flex-1 max-w-2xl">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (selectedItem) setSelectedItemId(null);
                  }}
                  placeholder={t.topbar.searchPlaceholder}
                  className="h-9 w-full rounded bg-[#2a3038] pr-16 pl-3.5 text-[13.5px] text-white placeholder-[#7f8a99] transition-colors focus:bg-[#313842] focus:outline-none focus:ring-1 focus:ring-[#0088ff]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Очистить поиск"
                    className="absolute top-1/2 right-8 -translate-y-1/2 p-1 text-[#8a95a5] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <Search className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-[#8a95a5]" />
              </div>
            )}

            {!isCatalogView && !selectedItem && (
              <h1 className="font-display text-base font-semibold text-white">
                {activeNav === 'downloads' ? t.nav.downloads : t.nav.settings}
              </h1>
            )}
          </div>

          {/* Mobile Filter Trigger */}
          {isCatalogView && (
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-label={t.topbar.filters}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md bg-[#2a3038] text-[#e6ebf2] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          )}
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 md:p-6">
          {selectedItem ? (
            <DetailView
              item={selectedItem}
              allItems={visibleCatalog}
              settings={settings}
              language={settings.language}
              isFavorite={favorites.includes(selectedItem.id)}
              isWatched={watched.includes(selectedItem.id)}
              downloadedVariantIds={downloadedVariantIds}
              onToggleFavorite={() => toggleFavorite(selectedItem.id)}
              onToggleWatched={() => toggleWatched(selectedItem.id)}
              onPlay={handleOpenPlayer}
              onDownloadVariant={handleDownload}
              onSelectRelated={(rel) => {
                setSelectedItemId(rel.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : activeNav === 'movies' || activeNav === 'series' || activeNav === 'games' ? (
            <CatalogView
              category={activeNav as MediaCategory}
              items={visibleCatalog}
              searchQuery={searchQuery}
              filters={filters}
              onFiltersChange={setFilters}
              favorites={favorites}
              watched={watched}
              downloadedItemIds={downloadedItemIds}
              language={settings.language}
              onSelectItem={(item) => setSelectedItemId(item.id)}
              onQuickPlay={(item) => handleOpenPlayer(item)}
              onQuickDownload={(item) => handleDownload(item)}
              mobileFiltersOpen={mobileFiltersOpen}
              onCloseMobileFilters={() => setMobileFiltersOpen(false)}
            />
          ) : activeNav === 'downloads' ? (
            <DownloadsView
              downloads={downloads}
              language={settings.language}
              totalDownloadSpeedKBps={totalDownloadSpeedKBps}
              totalUploadSpeedKBps={totalUploadSpeedKBps}
              onPause={pauseDownload}
              onResume={resumeDownload}
              onRemove={removeDownload}
              onPlayTask={handlePlayTask}
              onAddCustom={addCustomDownload}
              onGoToCatalog={() => handleNavChange('movies')}
            />
          ) : (
            <SettingsView settings={settings} onChange={setSettings} />
          )}
        </main>
      </div>

      {/* Android Mobile Fixed Bottom Navigation Bar (5 clean tabs) */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 grid h-[60px] grid-cols-5 items-center border-t border-[#2c333d] bg-[#191d22]/95 backdrop-blur-md pb-safe md:hidden">
        {navItems.map((nav) => {
          const Icon = nav.icon;
          const isActive = activeNav === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => handleNavChange(nav.id)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-[#0088ff]' : 'text-[#9aa5b5]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-[68px] truncate text-[10px] font-medium tracking-tight">
                {nav.label}
              </span>
              {nav.id === 'downloads' && activeDownloadCount > 0 && (
                <span className="absolute top-1.5 right-3 font-mono text-[9px] font-bold text-[#f5b81c] tabular-nums">
                  {activeDownloadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Cinema / Video Stream Player Modal */}
      {playerState && (
        <MediaPlayerModal
          item={playerState.item}
          initialVariant={playerState.variant}
          initialEpisode={playerState.episode}
          initialSeasonNumber={playerState.seasonNum}
          onClose={() => setPlayerState(null)}
        />
      )}

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white shadow-lg md:bottom-4">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Офлайн-режим — кэшированные данные</span>
        </div>
      )}

      {/* Subtle Download Added Toast */}
      {toastMsg && (
        <div className="fixed right-4 bottom-20 z-50 flex items-center gap-2.5 rounded-lg border border-[#343c47] bg-[#191d22] px-4 py-2.5 text-xs font-medium text-white shadow-xl md:bottom-5">
          <Download className="h-4 w-4 text-[#0088ff]" />
          <span className="max-w-[260px] truncate">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
