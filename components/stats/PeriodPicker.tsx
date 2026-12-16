'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useI18n } from '@/components/i18n/LocaleProvider';

type Props = {
  targetPath?: string;
  currentPeriod: string;
  currentFrom: string | null;
  currentTo: string | null;
  currentMonth: string | null;
  monthOptions: Array<{ value: string; label: string }>;
  monthParam?: string;
  persistentParams?: Record<string, string | null | undefined>;
};

export default function PeriodPicker({
  targetPath = '/stats',
  currentPeriod,
  currentFrom,
  currentTo,
  currentMonth,
  monthOptions,
  monthParam = 'm',
  persistentParams,
}: Props) {
  const { locale } = useI18n();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [requested, setRequested] = useState<{ href: string; period: string; month: string } | null>(null);
  const pending = isPending ? requested : null;
  const [customFrom, setCustomFrom] = useState(currentPeriod === 'custom' ? currentFrom ?? '' : '');
  const [customTo, setCustomTo] = useState(currentPeriod === 'custom' ? currentTo ?? '' : '');

  const text =
    locale === 'de'
      ? {
          month: 'Monat',
          quarter: 'Quartal',
          year: 'Jahr',
          all: 'Alles',
          monthLabel: 'Monat:',
          select: 'auswaehlen',
          period: 'Zeitraum:',
          apply: 'Anwenden',
          applied: 'Aktiv',
          loading: 'Zeitraum wird geladen …',
        }
      : {
          month: 'Месяц',
          quarter: 'Квартал',
          year: 'Год',
          all: 'Все',
          monthLabel: 'Месяц:',
          select: 'выбрать',
          period: 'Период:',
          apply: 'Применить',
          applied: 'Активно',
          loading: 'Загружаем выбранный период…',
        };

  const presets = [
    { key: 'month', label: text.month },
    { key: 'quarter', label: text.quarter },
    { key: 'year', label: text.year },
    { key: 'all', label: text.all },
  ];

  function buildBaseParams() {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(persistentParams ?? {})) {
      if (value) {
        params.set(key, value);
      }
    }

    return params;
  }

  function pushParams(params: URLSearchParams) {
    const query = params.toString();
    const href = `${targetPath}${query ? `?${query}` : ''}`;
    if (pending?.href === href || (!pending && href === window.location.pathname + window.location.search)) {
      return;
    }
    const period = params.get('period') ?? 'month';
    setRequested({ href, period, month: period === 'month' ? params.get(monthParam) ?? '' : '' });
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  function goPreset(key: string) {
    const params = buildBaseParams();
    params.set('period', key);
    params.delete('from');
    params.delete('to');
    params.delete(monthParam);
    pushParams(params);
  }

  function goMonth(value: string) {
    const params = buildBaseParams();
    params.set('period', 'month');
    params.delete('from');
    params.delete('to');
    params.delete(monthParam);

    if (value) {
      params.set(monthParam, value);
    }

    pushParams(params);
  }

  function applyCustom() {
    if (!customFrom || !customTo) return;

    const params = buildBaseParams();
    params.set('period', 'custom');
    params.set('from', customFrom);
    params.set('to', customTo);
    if (monthParam !== 'from') {
      params.delete(monthParam);
    }

    pushParams(params);
  }

  const isCustomActive = currentPeriod === 'custom';
  const isSpecificMonth = currentPeriod === 'month' && currentMonth;

  return (
    <div className="mb-6 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const active =
            preset.key === currentPeriod &&
            !isCustomActive &&
            !(preset.key === 'month' && isSpecificMonth);

          const waiting = pending?.period === preset.key && !pending.month;

          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => goPreset(preset.key)}
              aria-pressed={active}
              className={`min-h-11 touch-manipulation rounded-full px-3 py-1.5 text-sm font-medium transition sm:min-h-0 ${
                waiting
                  ? 'bg-blue-100 text-blue-800 ring-2 ring-blue-500 dark:bg-blue-950 dark:text-blue-200'
                  : active
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <label className="whitespace-nowrap text-sm text-neutral-600 dark:text-neutral-400">{text.monthLabel}</label>
        <select
          value={pending ? pending.month : currentMonth ?? ''}
          onChange={(e) => goMonth(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:flex-none dark:border-neutral-700 dark:bg-neutral-800"
        >
          <option value="">{`- ${text.select} -`}</option>
          {monthOptions.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="whitespace-nowrap text-sm text-neutral-600 dark:text-neutral-400">{text.period}</label>
        <input
          type="date"
          value={customFrom}
          onChange={(e) => setCustomFrom(e.target.value)}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
        />
        <span className="text-neutral-400 dark:text-neutral-500">-</span>
        <input
          type="date"
          value={customTo}
          onChange={(e) => setCustomTo(e.target.value)}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
        />
        <button
          type="button"
          onClick={applyCustom}
          disabled={!customFrom || !customTo}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            isCustomActive
              ? 'bg-blue-600 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 disabled:opacity-50 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
          }`}
        >
          {isCustomActive ? text.applied : text.apply}
        </button>
      </div>

      <p role="status" className="min-h-4 text-xs text-blue-700 dark:text-blue-300">
        {pending ? text.loading : ''}
      </p>
    </div>
  );
}
