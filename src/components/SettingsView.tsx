import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Laptop,
  Minus,
  Plus,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-react';
import { DEFAULT_SETTINGS } from '../hooks/useAppState';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { TRANSLATIONS } from '../i18n/translations';
import { AppLanguage, AppSettings, InterfaceScale } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

const AUDIO_OPTIONS = [
  { value: 'рус', label: 'Русский' },
  { value: 'анг', label: 'Английский' },
  { value: 'без перевода', label: 'Без перевода (Оригинал)' },
];

const SUB_OPTIONS = [
  { value: 'без субтитров', label: 'Без субтитров' },
  { value: 'рус', label: 'Русский' },
  { value: 'анг', label: 'Английский' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onChange }) => {
  const t = TRANSLATIONS[settings.language];
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showManualGuide, setShowManualGuide] = useState(false);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const addPriorityRule = () => {
    const nextRule = {
      id: `p-${Date.now()}`,
      audioLanguage: 'анг',
      subtitleLanguage: 'рус',
    };
    update('priorities', [...settings.priorities, nextRule]);
  };

  const updatePriorityRule = (
    id: string,
    field: 'audioLanguage' | 'subtitleLanguage',
    value: string
  ) => {
    update(
      'priorities',
      settings.priorities.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const removePriorityRule = (id: string) => {
    if (settings.priorities.length <= 1) return;
    update(
      'priorities',
      settings.priorities.filter((r) => r.id !== id)
    );
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowManualGuide((prev) => !prev);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-12">
      {/* General Settings */}
      <section className="space-y-6">
        <h2 className="border-b border-[#2e3540] pb-3 font-display text-xl font-bold text-white">
          {t.settings.generalTitle}
        </h2>

        <div className="space-y-5">
          {/* Language Segmented Control */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-32 shrink-0 text-sm text-[#cbd4df]">
              {t.settings.language}
            </span>
            <div className="inline-flex rounded-md bg-[#2a3038] p-1">
              {(
                [
                  { code: 'ru', label: 'Русский' },
                  { code: 'uk', label: 'Українська' },
                  { code: 'en', label: 'English' },
                ] as { code: AppLanguage; label: string }[]
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => update('language', lang.code)}
                  className={`min-h-[36px] rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    settings.language === lang.code
                      ? 'bg-[#191d22] text-[#0088ff]'
                      : 'text-[#cbd4df] hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scale Segmented Control */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-32 shrink-0 text-sm text-[#cbd4df]">
              {t.settings.scale}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-md bg-[#2a3038] p-1">
                {(['100', '110', '125'] as InterfaceScale[]).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => update('scale', sc)}
                    className={`min-h-[36px] rounded px-3.5 py-1.5 font-mono text-xs font-medium transition-colors tabular-nums ${
                      settings.scale === sc
                        ? 'bg-[#191d22] text-[#0088ff]'
                        : 'text-[#cbd4df] hover:text-white'
                    }`}
                  >
                    {sc}%
                  </button>
                ))}
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#cbd4df]">
                <input
                  type="checkbox"
                  checked={settings.scale === 'auto'}
                  onChange={(e) => update('scale', e.target.checked ? 'auto' : '100')}
                  className="h-4 w-4 accent-[#0088ff]"
                />
                <span>{t.settings.scaleAuto}</span>
              </label>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="space-y-3 pt-2">
            <CheckboxRow
              checked={settings.autoLaunchForDownloads}
              onChange={(v) => update('autoLaunchForDownloads', v)}
              label={t.settings.autoLaunch}
            />
            <CheckboxRow
              checked={settings.captureTorrentAndMagnet}
              onChange={(v) => update('captureTorrentAndMagnet', v)}
              label={t.settings.captureTorrent}
            />
            <CheckboxRow
              checked={settings.hideAdultContent}
              onChange={(v) => update('hideAdultContent', v)}
              label={t.settings.hideAdult}
            />
            <CheckboxRow
              checked={settings.shareViaDlna}
              onChange={(v) => update('shareViaDlna', v)}
              label={t.settings.dlnaShare}
            />
          </div>
        </div>
      </section>

      {/* Windows & Android Installation Section (PWA) */}
      <section className="rounded-xl border border-[#2f3742] bg-[#242a32] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 text-base font-semibold text-white">
              <Laptop className="h-5 w-5 text-[#0088ff]" />
              <Smartphone className="h-5 w-5 text-[#4ade80]" />
              <span>{t.settings.platformInstallTitle}</span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-[#94a0b0]">
              {t.settings.platformInstallDesc}
            </p>
          </div>

          {isInstalled ? (
            <div className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#22c55e]/40 bg-[#22c55e]/15 px-4 py-2.5 text-xs font-medium text-[#4ade80]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.settings.alreadyInstalled}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0088ff] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a96ff]"
            >
              <Download className="h-4 w-4" />
              <span>{t.settings.installButton}</span>
            </button>
          )}
        </div>

        {showManualGuide && !isInstalled && (
          <div className="mt-4 grid gap-3 border-t border-[#2f3742] pt-4 text-xs text-[#c2cbd6] sm:grid-cols-2">
            <div className="rounded-lg bg-[#1d2228] p-3.5">
              <div className="font-semibold text-white">Windows (Chrome / Edge)</div>
              <p className="mt-1 text-[#94a0b0]">
                Нажмите значок установки в правой части адресной строки браузера или откройте меню «⋮» → «Приложения» → «Установить этот сайт как приложение».
              </p>
            </div>
            <div className="rounded-lg bg-[#1d2228] p-3.5">
              <div className="font-semibold text-white">
                {isIOS ? 'iPhone / iPad (Safari)' : isAndroid ? 'Android (Chrome)' : 'Android / Мобильные'}
              </div>
              <p className="mt-1 text-[#94a0b0]">
                {isIOS
                  ? 'Нажмите кнопку «Поделиться» в панели Safari, затем выберите «На экран Домой».'
                  : 'Откройте меню браузера «⋮» в правом верхнем углу и выберите «Установить приложение» или «Добавить на гл. экран».'}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Audio & Subtitle Priority (matching Screenshot 8/9) */}
      <section className="space-y-5">
        <h2 className="border-b border-[#2e3540] pb-3 font-display text-xl font-bold text-white">
          {t.settings.priorityTitle}
        </h2>

        <div className="grid gap-6 md:grid-cols-[1fr_240px]">
          <div className="space-y-3">
            <div className="grid grid-cols-[24px_1fr_1fr_32px] gap-3 text-xs font-semibold text-[#cbd4df]">
              <span />
              <span>{t.settings.audioLabel}</span>
              <span>{t.settings.subsLabel}</span>
              <span />
            </div>

            {settings.priorities.map((rule, idx) => (
              <div
                key={rule.id}
                className="grid grid-cols-[24px_1fr_1fr_32px] items-center gap-3"
              >
                <span className="font-mono text-xs text-[#8a95a5] tabular-nums">
                  {idx + 1}.
                </span>

                <select
                  value={rule.audioLanguage}
                  onChange={(e) =>
                    updatePriorityRule(rule.id, 'audioLanguage', e.target.value)
                  }
                  className="min-h-[40px] rounded border border-[#353d49] bg-[#2a3038] px-3 text-xs text-white focus:border-[#0088ff] focus:outline-none"
                >
                  {AUDIO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <select
                  value={rule.subtitleLanguage}
                  onChange={(e) =>
                    updatePriorityRule(rule.id, 'subtitleLanguage', e.target.value)
                  }
                  className="min-h-[40px] rounded border border-[#353d49] bg-[#2a3038] px-3 text-xs text-white focus:border-[#0088ff] focus:outline-none"
                >
                  {SUB_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={settings.priorities.length <= 1}
                  onClick={() => removePriorityRule(rule.id)}
                  aria-label="Удалить правило"
                  className="flex h-9 w-8 items-center justify-center rounded text-[#9aa5b5] transition-colors hover:bg-[#2f3742] hover:text-white disabled:opacity-30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            <div className="pl-9 pt-1">
              <button
                type="button"
                onClick={addPriorityRule}
                className="min-h-[38px] rounded border border-[#353d49] bg-[#2a3038] px-4 py-1.5 text-xs font-medium text-[#e6ebf2] transition-colors hover:bg-[#353d49]"
              >
                {t.settings.addLanguage}
              </button>
            </div>

            <div className="pt-2">
              <CheckboxRow
                checked={settings.hideItemsWithoutPriority}
                onChange={(v) => update('hideItemsWithoutPriority', v)}
                label={t.settings.hideWithoutMatch}
              />
            </div>
          </div>

          <p className="text-xs italic leading-relaxed text-[#7c8796]">
            {t.settings.priorityHint}
          </p>
        </div>
      </section>

      {/* Downloads Settings (matching Screenshot 9) */}
      <section className="space-y-5">
        <h2 className="border-b border-[#2e3540] pb-3 font-display text-xl font-bold text-white">
          {t.settings.downloadsTitle}
        </h2>

        <div className="space-y-5">
          {/* Max concurrent */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#cbd4df]">
            <span>{t.settings.maxConcurrent}</span>
            <div className="inline-flex items-center overflow-hidden rounded border border-[#353d49] bg-[#2a3038]">
              <button
                type="button"
                onClick={() =>
                  update(
                    'maxConcurrentDownloads',
                    Math.max(1, settings.maxConcurrentDownloads - 1)
                  )
                }
                aria-label="Уменьшить"
                className="flex h-9 w-9 items-center justify-center text-[#cbd4df] hover:bg-[#353d49] hover:text-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-sm font-semibold text-white tabular-nums">
                {settings.maxConcurrentDownloads}
              </span>
              <button
                type="button"
                onClick={() =>
                  update(
                    'maxConcurrentDownloads',
                    Math.min(10, settings.maxConcurrentDownloads + 1)
                  )
                }
                aria-label="Увеличить"
                className="flex h-9 w-9 items-center justify-center text-[#cbd4df] hover:bg-[#353d49] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <span>{t.settings.torrentsWord}</span>
          </div>

          {/* Folder path */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-44 shrink-0 text-sm text-[#cbd4df]">
              {t.settings.downloadFolder}
            </span>
            <input
              type="text"
              value={settings.downloadFolder}
              onChange={(e) => update('downloadFolder', e.target.value)}
              className="min-h-[40px] max-w-md flex-1 rounded border border-[#353d49] bg-[#2a3038] px-3 font-mono text-xs text-white focus:border-[#0088ff] focus:outline-none"
            />
          </div>

          {/* Speed limits */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <span className="w-44 shrink-0 pt-2 text-sm text-[#cbd4df]">
              {t.settings.speedLimit}
            </span>
            <div className="flex flex-col gap-2.5 sm:w-64">
              <select
                value={settings.downloadSpeedLimitKBps}
                onChange={(e) =>
                  update('downloadSpeedLimitKBps', Number(e.target.value))
                }
                className="min-h-[40px] rounded border border-[#353d49] bg-[#2a3038] px-3 text-xs text-white focus:border-[#0088ff] focus:outline-none"
              >
                <option value={0}>{t.settings.downloadUnlimited}</option>
                <option value={1024}>1 МБ/с (8 Мбит/с)</option>
                <option value={2560}>2,5 МБ/с (20 Мбит/с)</option>
                <option value={5120}>5 МБ/с (40 Мбит/с)</option>
                <option value={12800}>12,5 МБ/с (100 Мбит/с)</option>
              </select>

              <select
                value={settings.uploadSpeedLimitKBps}
                onChange={(e) =>
                  update('uploadSpeedLimitKBps', Number(e.target.value))
                }
                className="min-h-[40px] rounded border border-[#353d49] bg-[#2a3038] px-3 text-xs text-white focus:border-[#0088ff] focus:outline-none"
              >
                <option value={0}>{t.settings.uploadUnlimited}</option>
                <option value={512}>512 КБ/с</option>
                <option value={2048}>2 МБ/с</option>
                <option value={5120}>5 МБ/с</option>
              </select>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_SETTINGS)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#353d49] bg-[#262c34] px-4 py-2 text-xs font-medium text-[#cbd4df] transition-colors hover:bg-[#2f3742] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.settings.resetDefaults}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

const CheckboxRow: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <label className="flex min-h-[32px] cursor-pointer items-center gap-3 text-sm text-[#cbd4df] hover:text-white">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 shrink-0 rounded accent-[#0088ff]"
    />
    <span>{label}</span>
  </label>
);
