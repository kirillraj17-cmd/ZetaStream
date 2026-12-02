import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  Heart,
  Monitor,
  Play,
  Smartphone,
  Star,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { pickBestVariant } from '../hooks/useAppState';
import {
  AppLanguage,
  AppSettings,
  CatalogItem,
  MediaVariant,
  SeriesEpisode,
} from '../types';
import { PosterArtwork } from './PosterArtwork';

interface DetailViewProps {
  item: CatalogItem;
  allItems: CatalogItem[];
  settings: AppSettings;
  language: AppLanguage;
  isFavorite: boolean;
  isWatched: boolean;
  downloadedVariantIds: Set<string>;
  onToggleFavorite: () => void;
  onToggleWatched: () => void;
  onPlay: (item: CatalogItem, variant?: MediaVariant, episode?: SeriesEpisode, seasonNum?: number) => void;
  onDownloadVariant: (item: CatalogItem, variant: MediaVariant, episodeLabel?: string) => void;
  onSelectRelated: (item: CatalogItem) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  item,
  allItems,
  settings,
  language,
  isFavorite,
  isWatched,
  downloadedVariantIds,
  onToggleFavorite,
  onToggleWatched,
  onPlay,
  onDownloadVariant,
  onSelectRelated,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedSeason, setSelectedSeason] = useState<number>(
    item.seasons?.[0]?.seasonNumber ?? 1
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const primaryVariant = useMemo(() => pickBestVariant(item, settings), [item, settings]);

  const relatedItems = useMemo(
    () =>
      item.relatedIds
        .map((id) => allItems.find((x) => x.id === id))
        .filter((x): x is CatalogItem => Boolean(x)),
    [item.relatedIds, allItems]
  );

  const activeSeasonObj = useMemo(
    () => item.seasons?.find((s) => s.seasonNumber === selectedSeason),
    [item.seasons, selectedSeason]
  );

  const handleDownloadClick = (variant: MediaVariant, episodeLabel?: string) => {
    onDownloadVariant(item, variant, episodeLabel);
    setJustAddedId(variant.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === variant.id ? null : curr));
    }, 1800);
  };

  const qualityTierLabel = (tier: MediaVariant['qualityTier']) => {
    if (tier === 'high') return { text: t.detail.qualityHigh, cls: 'text-[#4ade80]' };
    if (tier === 'medium') return { text: t.detail.qualityMedium, cls: 'text-[#e6ebf2]' };
    return { text: t.detail.qualityLow, cls: 'text-[#f87171]' };
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-8">
      {/* Header Title & Primary Actions matching Screenshot 4 */}
      <div className="border-b border-[#2e3540] pb-6">
        <h1 className="font-display text-center text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
          {item.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          {/* Rating Box */}
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#3a6b48] bg-[#213328] px-3 py-1.5 font-mono text-sm font-semibold text-[#5ce184] tabular-nums">
            <Star className="h-4 w-4 fill-current" />
            <span>{item.rating.toFixed(1).replace('.', ',')}</span>
          </div>

          {/* Primary Play + Download CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onPlay(
                  item,
                  primaryVariant,
                  activeSeasonObj?.episodes[0],
                  activeSeasonObj?.seasonNumber
                )
              }
              className="flex min-h-[44px] items-center gap-2.5 rounded-md bg-[#0088ff] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a96ff] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {item.category === 'games' ? t.detail.watchTrailer : t.detail.watchOnline}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadClick(primaryVariant)}
              className="flex min-h-[44px] items-center gap-2 rounded-md border border-[#3a4350] bg-[#2b323c] px-4 py-2.5 text-sm font-medium text-[#e6ebf2] transition-colors hover:bg-[#343d49] hover:text-white whitespace-nowrap"
            >
              {justAddedId === primaryVariant.id ? (
                <>
                  <Check className="h-4 w-4 text-[#4ade80]" />
                  <span>{t.detail.addedToDownloads}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>
                    {item.category === 'games' ? t.detail.downloadGame : t.detail.download}{' '}
                    {primaryVariant.sizeLabel}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Favorite & Watched toggles */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFavorite}
              title={t.detail.favorite}
              aria-label={t.detail.favorite}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-colors ${
                isFavorite
                  ? 'border-[#ef4444]/60 bg-[#ef4444]/15 text-[#ef4444]'
                  : 'border-[#333b47] bg-[#262c34] text-[#9ba6b5] hover:text-white'
              }`}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            {item.category !== 'games' && (
              <button
                type="button"
                onClick={onToggleWatched}
                title={t.detail.watched}
                aria-label={t.detail.watched}
                className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-colors ${
                  isWatched
                    ? 'border-[#0088ff]/60 bg-[#0088ff]/15 text-[#0088ff]'
                    : 'border-[#333b47] bg-[#262c34] text-[#9ba6b5] hover:text-white'
                }`}
              >
                <Eye className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Poster + Description + Info Table */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
        <div className="mx-auto w-[210px] sm:w-[240px]">
          <div className="aspect-[3/4] overflow-hidden rounded-md bg-[#181c21] ring-1 ring-white/10">
            <PosterArtwork
              title={item.title}
              originalTitle={item.originalTitle}
              year={item.year}
              posterUrl={item.posterUrl}
              theme={item.posterTheme}
            />
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          {/* Key stats row */}
          <div className="flex flex-wrap gap-8">
            <div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {item.year}
              </div>
              <div className="text-xs text-[#8a95a5]">{t.detail.year}</div>
            </div>

            {item.budget && (
              <div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                  {item.budget}
                </div>
                <div className="text-xs text-[#8a95a5]">{t.detail.budget}</div>
              </div>
            )}

            {item.platform && (
              <div>
                <div className="flex items-center gap-2 font-display text-xl font-semibold text-white">
                  {item.platform.includes('Windows') && <Monitor className="h-5 w-5 text-[#0088ff]" />}
                  {item.platform.includes('Android') && <Smartphone className="h-5 w-5 text-[#4ade80]" />}
                  <span>{item.platform}</span>
                </div>
                <div className="text-xs text-[#8a95a5]">{t.detail.platform}</div>
              </div>
            )}

            {item.duration && (
              <div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                  {item.duration}
                </div>
                <div className="text-xs text-[#8a95a5]">{t.detail.duration}</div>
              </div>
            )}

            {item.seasons && (
              <div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                  {item.seasons.length}
                </div>
                <div className="text-xs text-[#8a95a5]">{t.detail.seasonsCount}</div>
              </div>
            )}
          </div>

          <p className="max-w-3xl text-[15px] leading-relaxed text-[#d7dee8]">
            {item.description}
          </p>

          {/* Clean Metadata Key-Value Grid */}
          <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-2.5 text-[13.5px] sm:grid-cols-[140px_1fr]">
            <dt className="text-[#8a95a5]">{t.detail.originalTitle}</dt>
            <dd className="text-[#e6ebf2]">{item.originalTitle}</dd>

            {(item.imdbRating || item.kpRating) && (
              <>
                <dt className="text-[#8a95a5]">{t.detail.rating}</dt>
                <dd className="space-y-0.5 font-mono text-[#e6ebf2] tabular-nums">
                  {item.imdbRating && (
                    <div>
                      {item.imdbRating.toFixed(1).replace('.', ',')}{' '}
                      <span className="font-sans text-[#8a95a5]">IMDb</span>
                    </div>
                  )}
                  {item.kpRating && (
                    <div>
                      {item.kpRating.toFixed(1).replace('.', ',')}{' '}
                      <span className="font-sans text-[#8a95a5]">КиноПоиск</span>
                    </div>
                  )}
                </dd>
              </>
            )}

            {item.boxOffice && (
              <>
                <dt className="text-[#8a95a5]">{t.detail.boxOffice}</dt>
                <dd className="font-mono text-[#e6ebf2] tabular-nums">{item.boxOffice}</dd>
              </>
            )}

            <dt className="text-[#8a95a5]">{t.detail.countries}</dt>
            <dd className="text-[#e6ebf2]">{item.countries.join(', ')}</dd>

            <dt className="text-[#8a95a5]">{t.detail.genres}</dt>
            <dd className="capitalize text-[#e6ebf2]">{item.genres.join(', ')}</dd>

            {item.premiere && (
              <>
                <dt className="text-[#8a95a5]">{t.detail.premiere}</dt>
                <dd className="text-[#e6ebf2]">{item.premiere}</dd>
              </>
            )}

            <dt className="text-[#8a95a5]">
              {item.category === 'games' ? t.detail.developer : t.detail.director}
            </dt>
            <dd className="text-[#e6ebf2]">{item.directorOrDeveloper}</dd>

            <dt className="text-[#8a95a5]">
              {item.category === 'games' ? t.detail.publisher : t.detail.cast}
            </dt>
            <dd className="text-[#e6ebf2]">{item.castOrPublisher.join(', ')}</dd>
          </dl>
        </div>
      </div>

      {/* Series Episodes Selector */}
      {item.category === 'series' && item.seasons && item.seasons.length > 0 && (
        <section className="border-t border-[#2e3540] pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-white">
              {t.detail.episodesTitle}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {item.seasons.map((season) => (
                <button
                  key={season.seasonNumber}
                  type="button"
                  onClick={() => setSelectedSeason(season.seasonNumber)}
                  className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedSeason === season.seasonNumber
                      ? 'bg-[#0088ff] text-white'
                      : 'bg-[#262c34] text-[#b4becb] hover:bg-[#303843] hover:text-white'
                  }`}
                >
                  {t.detail.season} {season.seasonNumber}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#2c333d] rounded-lg border border-[#2e3540] bg-[#242a32]">
            {activeSeasonObj?.episodes.map((ep) => (
              <div
                key={ep.number}
                className="flex flex-col gap-3 p-3.5 transition-colors hover:bg-[#2a313b] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-[#0088ff] tabular-nums">
                      {t.detail.episode} {ep.number}
                    </span>
                    <span className="font-medium text-white truncate">{ep.title}</span>
                    <span className="font-mono text-xs text-[#8a95a5] tabular-nums">
                      {ep.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#94a0b0] line-clamp-1">{ep.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlay(item, primaryVariant, ep, selectedSeason)}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0088ff]/15 px-3 py-1.5 text-xs font-medium text-[#4daeff] transition-colors hover:bg-[#0088ff] hover:text-white"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Смотреть</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadClick(
                        primaryVariant,
                        `${t.detail.season} ${selectedSeason} · ${t.detail.episode} ${ep.number}`
                      )
                    }
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#353d49] text-[#b4becb] transition-colors hover:bg-[#323a46] hover:text-white"
                    title={t.detail.download}
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Download & Quality Variants Table (matching Screenshot 5) */}
      <section className="border-t border-[#2e3540] pt-7">
        <h2 className="mb-5 text-center font-display text-xl font-bold text-white">
          {t.detail.variantsCount(item.variants.length)}
        </h2>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#323a46] text-[#8a95a5]">
                <th className="w-12 py-2.5 pr-2 font-normal" />
                <th className="py-2.5 pr-4 font-normal text-[#f5b81c]">{t.detail.colSeeds}</th>
                <th className="py-2.5 pr-4 font-normal">{t.detail.colQuality}</th>
                <th className="py-2.5 pr-4 font-normal">{t.detail.colVideo}</th>
                <th className="py-2.5 pr-4 font-normal">{t.detail.colLanguage}</th>
                <th className="py-2.5 pr-4 font-normal">{t.detail.colSubtitles}</th>
                <th className="py-2.5 pr-4 font-normal">{t.detail.colVoice}</th>
                <th className="py-2.5 pr-4 text-right font-normal">{t.detail.colSize}</th>
                <th className="w-12 py-2.5 pl-2 font-normal" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a313a]">
              {item.variants.map((v) => {
                const tier = qualityTierLabel(v.qualityTier);
                const isDownloaded = downloadedVariantIds.has(v.id);
                return (
                  <tr
                    key={v.id}
                    className="transition-colors hover:bg-[#262d36]"
                  >
                    <td className="py-3.5 pr-2">
                      <button
                        type="button"
                        onClick={() => onPlay(item, v)}
                        title="Воспроизвести"
                        className="flex h-9 w-9 items-center justify-center rounded-md text-[#e6ebf2] transition-colors hover:bg-[#0088ff] hover:text-white"
                      >
                        <Play className="h-4 w-4 fill-current" />
                      </button>
                    </td>
                    <td className="py-3.5 pr-4 font-mono tabular-nums whitespace-nowrap">
                      <span className="text-[#e6ebf2]">{v.seeds}</span>
                      <span className="text-[#6c7786]">/{v.peers}</span>
                    </td>
                    <td className={`py-3.5 pr-4 font-medium whitespace-nowrap ${tier.cls}`}>
                      {tier.text}
                    </td>
                    <td className="py-3.5 pr-4 text-[#e6ebf2]">
                      <div>{v.videoSpec}</div>
                      {v.platform && (
                        <div className="mt-0.5 text-[11px] text-[#7c8796]">{v.platform}</div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-[#b4becb] whitespace-nowrap">{v.language}</td>
                    <td className="py-3.5 pr-4 text-[#94a0b0] whitespace-nowrap">{v.subtitles}</td>
                    <td className="max-w-[260px] py-3.5 pr-4 text-[#e6ebf2]">{v.voiceStudio}</td>
                    <td className="py-3.5 pr-4 text-right font-mono text-[#e6ebf2] tabular-nums whitespace-nowrap">
                      {v.sizeLabel}
                    </td>
                    <td className="py-3.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownloadClick(v)}
                        title={t.detail.download}
                        className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                          isDownloaded || justAddedId === v.id
                            ? 'bg-[#22c55e]/20 text-[#4ade80]'
                            : 'text-[#e6ebf2] hover:bg-[#0088ff] hover:text-white'
                        }`}
                      >
                        {isDownloaded || justAddedId === v.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Touch Cards for Variants (Android) */}
        <div className="space-y-3 md:hidden">
          {item.variants.map((v) => {
            const tier = qualityTierLabel(v.qualityTier);
            const isDownloaded = downloadedVariantIds.has(v.id);
            return (
              <div
                key={v.id}
                className="rounded-xl border border-[#2f3642] bg-[#252b33] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <span>{v.qualityLabel}</span>
                      <span aria-hidden="true" className="text-[#5e6877]">·</span>
                      <span className={tier.cls}>{tier.text}</span>
                      <span aria-hidden="true" className="text-[#5e6877]">·</span>
                      <span className="font-mono tabular-nums">{v.sizeLabel}</span>
                    </div>
                    <div className="mt-1 text-xs text-[#9aa5b5]">{v.videoSpec}</div>
                    <div className="mt-1 text-xs text-[#d1d8e3]">{v.voiceStudio}</div>
                    <div className="mt-1.5 font-mono text-[11px] text-[#838e9e] tabular-nums">
                      {v.language} · Суб: {v.subtitles} · Сиды {v.seeds}/{v.peers}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onPlay(item, v)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0088ff] text-xs font-semibold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Смотреть</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadClick(v)}
                    className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border text-xs font-semibold ${
                      isDownloaded || justAddedId === v.id
                        ? 'border-[#22c55e]/60 bg-[#22c55e]/15 text-[#4ade80]'
                        : 'border-[#3a4350] bg-[#2c333d] text-white'
                    }`}
                  >
                    {isDownloaded || justAddedId === v.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>{t.detail.inDownloads}</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        <span>{t.detail.download}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Recommendations (matching Screenshot 6) */}
      {relatedItems.length > 0 && (
        <section className="border-t border-[#2e3540] pt-7">
          <h2 className="mb-5 text-center font-display text-xl font-bold text-white">
            {t.detail.related}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {relatedItems.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelated(rel)}
                className="group text-left"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-md bg-[#181c21] ring-1 ring-white/5 transition-transform group-hover:ring-[#0088ff]/60">
                  <PosterArtwork
                    title={rel.title}
                    originalTitle={rel.originalTitle}
                    year={rel.year}
                    posterUrl={rel.posterUrl}
                    theme={rel.posterTheme}
                  />
                </div>
                <div className="mt-2 truncate text-sm font-medium text-[#e6ebf2] group-hover:text-[#0088ff]">
                  {rel.title}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
