import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Film,
  FileDown,
  Gamepad2,
  Pause,
  Play,
  Plus,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import {
  exportDownloadToDevice,
  formatETA,
  formatSizeMB,
  formatSpeed,
} from '../hooks/useAppState';
import { TRANSLATIONS } from '../i18n/translations';
import { AppLanguage, DownloadTask, MediaCategory } from '../types';
import { PosterArtwork } from './PosterArtwork';

interface DownloadsViewProps {
  downloads: DownloadTask[];
  language: AppLanguage;
  totalDownloadSpeedKBps: number;
  totalUploadSpeedKBps: number;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onRemove: (id: string) => void;
  onPlayTask: (task: DownloadTask) => void;
  onAddCustom: (url: string, name?: string, category?: MediaCategory) => void;
  onGoToCatalog: () => void;
}

export const DownloadsView: React.FC<DownloadsViewProps> = ({
  downloads,
  language,
  totalDownloadSpeedKBps,
  totalUploadSpeedKBps,
  onPause,
  onResume,
  onRemove,
  onPlayTask,
  onAddCustom,
  onGoToCatalog,
}) => {
  const t = TRANSLATIONS[language];
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MediaCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCat, setCustomCat] = useState<MediaCategory>('movies');

  const filtered = useMemo(() => {
    return downloads.filter((d) => {
      if (statusFilter === 'active' && d.status === 'completed') return false;
      if (statusFilter === 'completed' && d.status !== 'completed') return false;
      if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
      return true;
    });
  }, [downloads, statusFilter, categoryFilter]);

  const selectedTask = useMemo(
    () => downloads.find((d) => d.id === selectedId) ?? filtered[0] ?? null,
    [downloads, selectedId, filtered]
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    onAddCustom(customUrl, customName, customCat);
    setCustomUrl('');
    setCustomName('');
    setShowAddModal(false);
  };

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-4">
        {/* Top Filter Bar & Live Speeds matching Screenshot 7 */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e3540] pb-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#262c34] p-1">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-[#191d22] text-white'
                  : 'text-[#9aa5b5] hover:text-white'
              }`}
            >
              {t.downloads.all}
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === 'active'
                  ? 'bg-[#191d22] text-white'
                  : 'text-[#9aa5b5] hover:text-white'
              }`}
            >
              {t.downloads.active}
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('completed')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-[#191d22] text-white'
                  : 'text-[#9aa5b5] hover:text-white'
              }`}
            >
              {t.downloads.completed}
            </button>

            <div className="mx-1 h-4 w-px bg-[#363e4a]" />

            <button
              type="button"
              title={t.nav.movies}
              onClick={() =>
                setCategoryFilter((c) => (c === 'movies' ? 'all' : 'movies'))
              }
              className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md transition-colors ${
                categoryFilter === 'movies'
                  ? 'bg-[#0088ff] text-white'
                  : 'text-[#8e99a8] hover:text-white'
              }`}
            >
              <Film className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={t.nav.series}
              onClick={() =>
                setCategoryFilter((c) => (c === 'series' ? 'all' : 'series'))
              }
              className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md transition-colors ${
                categoryFilter === 'series'
                  ? 'bg-[#0088ff] text-white'
                  : 'text-[#8e99a8] hover:text-white'
              }`}
            >
              <Tv className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={t.nav.games}
              onClick={() =>
                setCategoryFilter((c) => (c === 'games' ? 'all' : 'games'))
              }
              className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md transition-colors ${
                categoryFilter === 'games'
                  ? 'bg-[#0088ff] text-white'
                  : 'text-[#8e99a8] hover:text-white'
              }`}
            >
              <Gamepad2 className="h-4 w-4" />
            </button>
          </div>

          {/* Live Transfer Speed Readout */}
          <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#e6ebf2]">
              <ArrowDown className="h-3.5 w-3.5 text-[#f5b81c]" />
              <span>{formatSpeed(totalDownloadSpeedKBps, language)}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#9aa5b5]">
              <ArrowUp className="h-3.5 w-3.5 text-[#4ade80]" />
              <span>{formatSpeed(totalUploadSpeedKBps, language)}</span>
            </span>
          </div>
        </div>

        {/* Downloads List */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#2d343e] bg-[#242a32] px-6 py-16 text-center">
            <Download className="mb-3 h-10 w-10 text-[#5c6777]" />
            <h3 className="font-display text-base font-semibold text-white">
              {t.downloads.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#8a95a5]">
              {t.downloads.emptyDesc}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onGoToCatalog}
                className="min-h-[44px] rounded-lg bg-[#0088ff] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1a96ff]"
              >
                {t.downloads.goToCatalog}
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="min-h-[44px] rounded-lg border border-[#3a4350] bg-[#2b323c] px-4 py-2.5 text-sm font-medium text-[#e6ebf2] transition-colors hover:bg-[#353d49]"
              >
                {t.downloads.add}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#2a313a] rounded-lg border border-[#2d343e] bg-[#232931]">
            {filtered.map((task) => {
              const pct = Math.min(100, Math.round((task.downloadedMB / task.totalMB) * 100));
              const isSelected = selectedTask?.id === task.id;
              const remaining = Math.max(0, task.totalMB - task.downloadedMB);
              const statusText =
                task.status === 'downloading'
                  ? `${formatSpeed(task.speedKBps, language)} · ${formatETA(remaining, task.speedKBps)}`
                  : task.status === 'completed'
                  ? t.downloads.statusCompleted
                  : task.status === 'queued'
                  ? t.downloads.statusQueued
                  : t.downloads.statusPaused;

              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedId(task.id)}
                  className={`flex cursor-pointer flex-col gap-3 p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    isSelected ? 'bg-[#2b333e]' : 'hover:bg-[#272e37]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-[#181c21]">
                      <PosterArtwork
                        title={task.title}
                        posterUrl={task.posterUrl}
                        theme={task.posterTheme}
                        compact
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {task.title}
                        </span>
                        {task.episodeLabel && (
                          <span className="shrink-0 font-mono text-xs text-[#4daeff]">
                            {task.episodeLabel}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[#8a95a5]">
                        {task.variantLabel} · {task.voiceStudio}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & Metrics */}
                  <div className="flex items-center gap-4 sm:w-[340px]">
                    <div className="flex-1">
                      <div className="h-2.5 w-full overflow-hidden rounded bg-[#181c21]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            task.status === 'completed'
                              ? 'bg-[#22c55e]'
                              : task.status === 'paused'
                              ? 'bg-[#64748b]'
                              : 'bg-[#0088ff]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums">
                        <span className="text-[#cbd4df]">
                          {formatSizeMB(task.downloadedMB, language)} {t.downloads.of}{' '}
                          {formatSizeMB(task.totalMB, language)} ({pct}%)
                        </span>
                        <span
                          className={
                            task.status === 'completed'
                              ? 'text-[#4ade80]'
                              : task.status === 'downloading'
                              ? 'text-[#f5b81c]'
                              : 'text-[#8a95a5]'
                          }
                        >
                          {statusText}
                        </span>
                      </div>
                    </div>

                    {/* Quick row action buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      {task.status === 'downloading' || task.status === 'queued' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPause(task.id);
                          }}
                          title={t.downloads.pause}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#b4becb] hover:bg-[#353e4a] hover:text-white"
                        >
                          <Pause className="h-4 w-4" />
                        </button>
                      ) : task.status === 'paused' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onResume(task.id);
                          }}
                          title={t.downloads.resume}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#b4becb] hover:bg-[#353e4a] hover:text-white"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          exportDownloadToDevice(task);
                        }}
                        title={t.downloads.saveFile}
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#b4becb] hover:bg-[#353e4a] hover:text-white"
                      >
                        <FileDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Action Toolbar matching Screenshot 7 */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[#2e3540] pt-4 sm:gap-4">
        <button
          type="button"
          disabled={!selectedTask || selectedTask.status !== 'paused'}
          onClick={() => selectedTask && onResume(selectedTask.id)}
          className="min-h-[40px] rounded-md px-3 py-2 text-xs font-medium text-[#cbd4df] transition-colors hover:bg-[#2a313b] hover:text-white disabled:opacity-40 disabled:pointer-events-none"
        >
          {t.downloads.resume}
        </button>

        <button
          type="button"
          disabled={
            !selectedTask ||
            (selectedTask.status !== 'downloading' && selectedTask.status !== 'queued')
          }
          onClick={() => selectedTask && onPause(selectedTask.id)}
          className="min-h-[40px] rounded-md px-3 py-2 text-xs font-medium text-[#cbd4df] transition-colors hover:bg-[#2a313b] hover:text-white disabled:opacity-40 disabled:pointer-events-none"
        >
          {t.downloads.pause}
        </button>

        <button
          type="button"
          disabled={!selectedTask || selectedTask.category === 'games'}
          onClick={() => selectedTask && onPlayTask(selectedTask)}
          className="min-h-[40px] rounded-md px-3 py-2 text-xs font-medium text-[#cbd4df] transition-colors hover:bg-[#2a313b] hover:text-white disabled:opacity-40 disabled:pointer-events-none"
        >
          {t.downloads.play}
        </button>

        <button
          type="button"
          disabled={!selectedTask}
          onClick={() => selectedTask && exportDownloadToDevice(selectedTask)}
          className="min-h-[40px] rounded-md px-3 py-2 text-xs font-medium text-[#cbd4df] transition-colors hover:bg-[#2a313b] hover:text-white disabled:opacity-40 disabled:pointer-events-none"
        >
          {t.downloads.saveFile}
        </button>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2b333d] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#353f4b]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.downloads.add}</span>
        </button>

        <button
          type="button"
          disabled={!selectedTask}
          onClick={() => selectedTask && onRemove(selectedTask.id)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[#f87171] transition-colors hover:bg-[#ef4444]/15 disabled:opacity-40 disabled:pointer-events-none"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>{t.downloads.remove}</span>
        </button>
      </div>

      {/* Add Magnet / URL Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-[#323a46] bg-[#1e2329] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                {t.downloads.addModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#8a95a5] hover:bg-[#2a313b] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder={t.downloads.addModalPlaceholder}
                  className="w-full rounded-lg border border-[#363e4a] bg-[#15191e] px-3.5 py-2.5 text-sm text-white placeholder-[#687382] focus:border-[#0088ff] focus:outline-none"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t.downloads.addModalNamePlaceholder}
                  className="w-full rounded-lg border border-[#363e4a] bg-[#15191e] px-3.5 py-2.5 text-sm text-white placeholder-[#687382] focus:border-[#0088ff] focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                {(['movies', 'series', 'games'] as MediaCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCustomCat(cat)}
                    className={`min-h-[40px] flex-1 rounded-lg text-xs font-medium transition-colors ${
                      customCat === cat
                        ? 'bg-[#0088ff] text-white'
                        : 'bg-[#262c34] text-[#9aa5b5] hover:text-white'
                    }`}
                  >
                    {t.nav[cat]}
                  </button>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] rounded-lg px-4 py-2 text-sm text-[#9aa5b5] hover:text-white"
                >
                  {t.downloads.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-[#0088ff] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a96ff]"
                >
                  {t.downloads.addModalSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
