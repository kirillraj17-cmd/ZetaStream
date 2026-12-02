import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  Eye,
  Heart,
  Play,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { AppLanguage, CatalogFilters, CatalogItem, MediaCategory } from '../types';
import { PosterArtwork } from './PosterArtwork';

interface CatalogViewProps {
  category: MediaCategory;
  items: CatalogItem[];
  searchQuery: string;
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
  favorites: string[];
  watched: string[];
  downloadedItemIds: Set<string>;
  language: AppLanguage;
  onSelectItem: (item: CatalogItem) => void;
  onQuickPlay: (item: CatalogItem) => void;
  onQuickDownload: (item: CatalogItem) => void;
  mobileFiltersOpen: boolean;
  onCloseMobileFilters: () => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  category,
  items,
  searchQuery,
  filters,
  onFiltersChange,
  favorites,
  watched,
  downloadedItemIds,
  language,
  onSelectItem,
  onQuickPlay,
  onQuickDownload,
  mobileFiltersOpen,
  onCloseMobileFilters,
}) => {
  const t = TRANSLATIONS[language];
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const categoryItems = useMemo(
    () => items.filter((item) => item.category === category),
    [items, category]
  );

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    categoryItems.forEach((item) => item.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [categoryItems]);

  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    categoryItems.forEach((item) => item.countries.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [categoryItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const res = categoryItems.filter((item) => {
      if (filters.listMode === 'favorites' && !favorites.includes(item.id)) return false;
      if (filters.listMode === 'watched' && !watched.includes(item.id)) return false;

      if (q) {
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.originalTitle.toLowerCase().includes(q) ||
          item.directorOrDeveloper.toLowerCase().includes(q) ||
          item.castOrPublisher.some((c) => c.toLowerCase().includes(q)) ||
          item.genres.some((g) => g.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (filters.genre !== 'all' && !item.genres.includes(filters.genre)) return false;
      if (filters.country !== 'all' && !item.countries.includes(filters.country)) return false;

      if (filters.year !== 'all') {
        if (filters.year === '2026' && item.year !== 2026) return false;
        if (filters.year === '2025' && item.year !== 2025) return false;
        if (filters.year === '2024' && item.year !== 2024) return false;
        if (filters.year === 'older' && item.year >= 2024) return false;
      }

      if (filters.minRating !== 'all') {
        const min = parseFloat(filters.minRating);
        if (item.rating < min) return false;
      }

      if (filters.quality !== 'all' && item.maxQuality !== filters.quality) return false;

      if (category === 'games' && filters.platform !== 'all') {
        if (!item.platform?.toLowerCase().includes(filters.platform.toLowerCase())) return false;
      }

      return true;
    });

    const sorted = [...res];
    sorted.sort((a, b) => {
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'year') return b.year - a.year;
      if (filters.sortBy === 'title') return a.title.localeCompare(b.title, 'ru');
      // popularity: highest seeds sum
      const aSeeds = a.variants.reduce((s, v) => s + v.seeds, 0);
      const bSeeds = b.variants.reduce((s, v) => s + v.seeds, 0);
      return bSeeds - aSeeds;
    });

    return sorted;
  }, [categoryItems, filters, favorites, watched, searchQuery, category]);

  const allLabel =
    category === 'movies'
      ? t.filters.allMovies
      : category === 'series'
      ? t.filters.allSeries
      : t.filters.allGames;

  const resetFilters = () => {
    onFiltersChange({
      listMode: 'all',
      genre: 'all',
      country: 'all',
      year: 'all',
      minRating: 'all',
      quality: 'all',
      platform: 'all',
      sortBy: 'popularity',
    });
  };

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* Quick list modes */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onFiltersChange({ ...filters, listMode: 'all' })}
          className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 text-left text-sm transition-colors ${
            filters.listMode === 'all'
              ? 'bg-[#2c333d] font-medium text-[#0088ff]'
              : 'text-[#c2cbd6] hover:bg-[#262c34] hover:text-white'
          }`}
        >
          <span>{allLabel}</span>
          <span className="font-mono text-xs text-[#7c8796] tabular-nums">
            {categoryItems.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onFiltersChange({ ...filters, listMode: 'favorites' })}
          className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 text-left text-sm transition-colors ${
            filters.listMode === 'favorites'
              ? 'bg-[#2c333d] font-medium text-[#0088ff]'
              : 'text-[#c2cbd6] hover:bg-[#262c34] hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 opacity-75" />
            <span>{t.filters.favorites}</span>
          </span>
          <span className="font-mono text-xs text-[#7c8796] tabular-nums">
            {categoryItems.filter((i) => favorites.includes(i.id)).length}
          </span>
        </button>

        {category !== 'games' && (
          <button
            type="button"
            onClick={() => onFiltersChange({ ...filters, listMode: 'watched' })}
            className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 text-left text-sm transition-colors ${
              filters.listMode === 'watched'
                ? 'bg-[#2c333d] font-medium text-[#0088ff]'
                : 'text-[#c2cbd6] hover:bg-[#262c34] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Eye className="h-4 w-4 opacity-75" />
              <span>{t.filters.watched}</span>
            </span>
            <span className="font-mono text-xs text-[#7c8796] tabular-nums">
              {categoryItems.filter((i) => watched.includes(i.id)).length}
            </span>
          </button>
        )}
      </div>

      <div className="h-px bg-[#2e3540]" />

      {/* Dropdown filters matching screenshot right panel */}
      <div className="space-y-3 text-sm">
        <FilterSelect
          label={t.filters.genres}
          value={filters.genre}
          onChange={(val) => onFiltersChange({ ...filters, genre: val })}
          options={[
            { value: 'all', label: t.filters.allGenres },
            ...availableGenres.map((g) => ({
              value: g,
              label: g.charAt(0).toUpperCase() + g.slice(1),
            })),
          ]}
        />

        {category !== 'games' ? (
          <FilterSelect
            label={t.filters.countries}
            value={filters.country}
            onChange={(val) => onFiltersChange({ ...filters, country: val })}
            options={[
              { value: 'all', label: t.filters.all },
              ...availableCountries.map((c) => ({ value: c, label: c })),
            ]}
          />
        ) : (
          <FilterSelect
            label={t.filters.platform}
            value={filters.platform}
            onChange={(val) => onFiltersChange({ ...filters, platform: val })}
            options={[
              { value: 'all', label: t.filters.all },
              { value: 'Windows', label: 'Windows' },
              { value: 'Android', label: 'Android' },
            ]}
          />
        )}

        <FilterSelect
          label={t.filters.year}
          value={filters.year}
          onChange={(val) => onFiltersChange({ ...filters, year: val })}
          options={[
            { value: 'all', label: t.filters.all },
            { value: '2026', label: '2026' },
            { value: '2025', label: '2025' },
            { value: '2024', label: '2024' },
            { value: 'older', label: 'До 2024' },
          ]}
        />

        <FilterSelect
          label={t.filters.rating}
          value={filters.minRating}
          onChange={(val) => onFiltersChange({ ...filters, minRating: val })}
          options={[
            { value: 'all', label: t.filters.all },
            { value: '8', label: '8.0 +' },
            { value: '7', label: '7.0 +' },
            { value: '6', label: '6.0 +' },
          ]}
        />

        {category !== 'games' && (
          <FilterSelect
            label={t.filters.quality}
            value={filters.quality}
            onChange={(val) => onFiltersChange({ ...filters, quality: val })}
            options={[
              { value: 'all', label: t.filters.all },
              { value: '4K UHD', label: '4K UHD' },
              { value: '1080p', label: '1080p Full HD' },
              { value: '720p', label: '720p HD' },
            ]}
          />
        )}
      </div>

      <div className="h-px bg-[#2e3540]" />

      {/* Sort select */}
      <FilterSelect
        label={t.filters.sortBy}
        value={filters.sortBy}
        onChange={(val) =>
          onFiltersChange({ ...filters, sortBy: val as CatalogFilters['sortBy'] })
        }
        options={[
          { value: 'popularity', label: t.filters.sortPopularity },
          { value: 'rating', label: t.filters.sortRating },
          { value: 'year', label: t.filters.sortYear },
          { value: 'title', label: t.filters.sortTitle },
        ]}
      />

      {(filters.genre !== 'all' ||
        filters.country !== 'all' ||
        filters.year !== 'all' ||
        filters.minRating !== 'all' ||
        filters.quality !== 'all' ||
        filters.platform !== 'all' ||
        filters.listMode !== 'all') && (
        <button
          type="button"
          onClick={resetFilters}
          className="min-h-[40px] w-full rounded-md border border-[#363e4a] bg-[#262c34] px-3 py-2 text-xs font-medium text-[#c2cbd6] transition-colors hover:bg-[#2f3742] hover:text-white"
        >
          {t.filters.reset}
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 gap-6">
      {/* Main poster grid */}
      <div className="min-w-0 flex-1">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#2d343e] bg-[#242a32] px-6 py-16 text-center">
            <SlidersHorizontal className="mb-3 h-9 w-9 text-[#5c6777]" />
            <p className="text-base font-medium text-[#e6ebf2]">
              Ничего не найдено
            </p>
            <p className="mt-1 max-w-md text-sm text-[#8a95a5]">
              Попробуйте изменить поисковый запрос или сбросить активные фильтры.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 min-h-[44px] rounded-lg bg-[#0088ff] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1a96ff]"
            >
              {t.filters.reset}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredItems.map((item) => {
              const isDownloaded = downloadedItemIds.has(item.id);
              const isOverlayVisible = activeCardId === item.id;
              return (
                <article
                  key={item.id}
                  className="group flex flex-col"
                  onMouseEnter={() => setActiveCardId(item.id)}
                  onMouseLeave={() => setActiveCardId(null)}
                >
                  {/* Poster Box */}
                  <div
                    onClick={() => onSelectItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectItem(item);
                      }
                    }}
                    className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-md bg-[#181c21] ring-1 ring-white/5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0088ff] group-hover:ring-[#0088ff]/60"
                  >
                    <PosterArtwork
                      title={item.title}
                      originalTitle={item.originalTitle}
                      year={item.year}
                      posterUrl={item.posterUrl}
                      theme={item.posterTheme}
                    />

                    {/* Hover action overlay matching Zona screenshot */}
                    <div
                      className={`absolute inset-0 flex flex-col items-center justify-between bg-[#101419]/80 p-3 transition-opacity duration-150 ${
                        isOverlayVisible ? 'opacity-100' : 'opacity-0 pointer-events-none sm:group-hover:opacity-100 sm:group-hover:pointer-events-auto'
                      }`}
                    >
                      <span className="text-[11px] font-semibold tracking-wide text-[#5ce184]">
                        {item.maxQuality}
                      </span>

                      <div className="flex flex-col items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Смотреть ${item.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickPlay(item);
                          }}
                          className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/85 bg-black/45 text-white transition-transform hover:scale-105 hover:border-[#0088ff] hover:bg-[#0088ff]"
                        >
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </button>

                        <button
                          type="button"
                          aria-label={`Скачать ${item.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickDownload(item);
                          }}
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                            isDownloaded
                              ? 'border-[#22c55e] bg-[#22c55e]/20 text-[#22c55e]'
                              : 'border-white/60 bg-black/45 text-white hover:border-white hover:bg-white/20'
                          }`}
                        >
                          {isDownloaded ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      <span className="text-[11px] text-[#c5cedb] truncate max-w-full">
                        {item.variants[0]?.sizeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Clean metadata below poster (Zero pills!) */}
                  <div className="mt-2.5 flex flex-col">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="text-left text-[13.5px] font-medium leading-snug text-[#eef2f7] transition-colors hover:text-[#0088ff] line-clamp-2"
                    >
                      {item.title}
                    </button>

                    <div className="mt-0.5 truncate text-[12px] text-[#838e9e]">
                      {item.genres.slice(0, 2).join(' · ')}
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-[12px] text-[#838e9e] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-medium text-[#f5b81c]">
                        <Star className="h-3 w-3 fill-[#f5b81c]" />
                        {item.rating.toFixed(1).replace('.', ',')}
                      </span>
                      <span>{item.year}</span>
                      {item.platform && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-[#9ba6b5]">{item.platform}</span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Right Filter Sidebar */}
      <aside className="hidden w-[228px] shrink-0 lg:block">
        <div className="sticky top-4">{renderFilterControls()}</div>
      </aside>

      {/* Mobile Android Bottom Sheet for Filters */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-xs lg:hidden">
          <div className="max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-[#323a46] bg-[#1d2228] p-5 pb-8">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#3a4350]" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                {t.topbar.filters}
              </h2>
              <button
                type="button"
                onClick={onCloseMobileFilters}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#9aa5b5] hover:bg-[#2a313b] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={onCloseMobileFilters}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0088ff] py-3 text-sm font-semibold text-white"
            >
              {t.filters.apply}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

const FilterSelect: React.FC<FilterSelectProps> = ({
  label,
  value,
  onChange,
  options,
}) => (
  <div className="flex items-center justify-between gap-2">
    <span className="shrink-0 text-[13px] text-[#94a0b0]">{label}</span>
    <div className="relative min-w-0 max-w-[140px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none rounded-md bg-transparent py-1.5 pr-6 pl-2 text-right text-[13px] font-medium text-[#e6ebf2] transition-colors hover:bg-[#2a313a] focus:bg-[#2a313a] focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#1e2329] text-[#e6ebf2]">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8a99]" />
    </div>
  </div>
);
