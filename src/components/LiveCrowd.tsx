import React, { useState } from 'react';
import { RefreshCw, Zap } from 'lucide-react';
import { HourlyCrowdPoint } from '../types/gymloop';
import { useSay } from '../lib/theme';

interface LiveCrowdProps {
  peopleInside: number;
  capacity: number;
  hourlyCrowd: HourlyCrowdPoint[];
  lastUpdatedSeconds: number;
  onRefreshCrowd: () => void;
}

/* Which hours of the chart (6 AM = 0) make up each part of the day. */
const DAY_PARTS = [
  { name: 'Morning rush', hours: '6–9 AM', from: 0, to: 3, color: 'var(--color-accent)', text: 'text-t-accent' },
  { name: 'Quiet hours', hours: '10 AM–4 PM', from: 4, to: 10, color: 'var(--color-primary)', text: 'text-t-primary' },
  { name: 'Evening rush', hours: '6–9 PM', from: 12, to: 15, color: 'var(--color-accent)', text: 'text-t-accent' },
  { name: 'Late', hours: 'after 9 PM', from: 15, to: 16, color: 'var(--color-coin)', text: 'text-t-coin' },
];

export const LiveCrowd: React.FC<LiveCrowdProps> = ({
  peopleInside,
  capacity,
  hourlyCrowd,
  lastUpdatedSeconds,
  onRefreshCrowd,
}) => {
  const say = useSay();
  const [selectedHour, setSelectedHour] = useState<HourlyCrowdPoint>(
    hourlyCrowd.find((h) => h.isNow) ?? hourlyCrowd[8]
  );

  const occupancyPct = Math.min(100, Math.round((peopleInside / capacity) * 100));
  const pctAt3 = Math.round(((hourlyCrowd.find((h) => h.hourLabel === '3 PM')?.count ?? 0) / capacity) * 100);
  const dayParts = DAY_PARTS.map((part) => {
    const hours = hourlyCrowd.slice(part.from, part.to);
    const avg = Math.round(hours.reduce((sum, h) => sum + h.count, 0) / hours.length);
    return { ...part, avg, pct: Math.min(100, Math.round((avg / capacity) * 100)) };
  });
  const maxHourly = Math.max(...hourlyCrowd.map((h) => h.count), capacity);

  const getBarColor = (point: HourlyCrowdPoint) => {
    if (point.isNow) return 'var(--color-primary)';
    if (point.tier === 'packed') return 'var(--color-accent)';
    if (point.tier === 'moderate') return 'var(--color-coin)';
    return 'var(--color-primary)';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] text-t-primary tracking-wider block mb-2">
            Live · Updated {lastUpdatedSeconds}s ago
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-ink tracking-tight text-balance">
            {say('How packed is it rn?', 'How busy is it right now?')}
          </h1>
        </div>

        <button
          type="button"
          onClick={onRefreshCrowd}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-surface hover:bg-raised border border-line/15 text-xs font-semibold text-ink-2 flex items-center gap-2 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-t-sky" />
          <span>{say('Refresh headcount', 'Refresh')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Headcount + Chill/Busy/Packed Meter + Parts of the Day */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-crowd rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 sticker-card text-center">
            <div className="font-display text-6xl sm:text-7xl text-t-primary tabular-nums leading-none mb-2">
              {peopleInside}
            </div>
            <p className="text-sm text-ink-3 tabular-nums mb-6">
              people inside · capacity {capacity} ({occupancyPct}%)
            </p>

            {/* Chill / Busy / Packed Gradient Spectrum */}
            <div className="relative h-3 rounded-full bg-void overflow-hidden mb-2.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary via-coin to-accent transition-all duration-300"
                style={{ width: `${Math.max(12, occupancyPct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between font-pixel text-[10px] tracking-wider text-ink-4">
              <span className={occupancyPct < 45 ? 'text-t-primary' : ''}>{say('Chill', 'Quiet')}</span>
              <span className={occupancyPct >= 45 && occupancyPct < 75 ? 'text-t-coin' : ''}>
                Busy
              </span>
              <span className={occupancyPct >= 75 ? 'text-t-accent' : ''}>Packed</span>
            </div>
          </div>

          {/* Pro Move Tip */}
          <div className="rounded-2xl bg-surface border border-coin/45 p-4 flex items-start gap-3">
            <Zap className="w-5 h-5 text-t-coin shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
              <strong className="text-t-coin">{say('Pro move', 'Tip')}:</strong> go at{' '}
              <strong className="text-ink">3 PM</strong>{say(' — ', '. ')}{say('the', 'The')} gym is usually{' '}
              <strong className="text-t-primary">{100 - pctAt3}% empty</strong>.
            </p>
          </div>

          {/* Parts of the Day */}
          <div className="rounded-3xl bg-surface border border-line/12 p-5 sm:p-6">
            <h2 className="font-pixel text-[10px] text-ink-4 tracking-wider mb-4">
              Today at a glance
            </h2>
            <div className="space-y-3">
              {dayParts.map((part) => (
                <div key={part.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {part.name} <span className="font-normal text-ink-4">{part.hours}</span>
                    </span>
                    <span className="text-ink-3 tabular-nums">
                      {part.avg} people · <span className={part.text}>{part.pct}% full</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-void overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${part.pct}%`, backgroundColor: part.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-4 mt-4">Counted live from check-ins at the desk.</p>
          </div>
        </div>

        {/* Right: Interactive Today By Hour Bar Chart */}
        <div className="lg:col-span-7 rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 sticker-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <span className="font-pixel text-[10px] text-ink-4 tracking-wider block mb-1">
                Today by hour
              </span>
              <p className="text-xs text-ink-3">
                Tap or hover any bar to see how busy it gets
              </p>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-void border border-line/10 text-right">
              <div className="font-pixel text-[10px] text-t-sky">{selectedHour.hourLabel}</div>
              <div className="text-xs font-semibold text-ink tabular-nums">
                {selectedHour.count} people · {Math.round((selectedHour.count / capacity) * 100)}% full
              </div>
            </div>
          </div>

          <div className="h-64 sm:h-72 flex items-end gap-1.5 sm:gap-2 pt-4 pb-2 px-1">
            {hourlyCrowd.map((point, i) => {
              const heightPct = Math.max(12, Math.round((point.count / maxHourly) * 100));
              const isSelected = selectedHour.hourLabel === point.hourLabel;
              const barColor = getBarColor(point);

              return (
                <button
                  key={point.hourLabel}
                  type="button"
                  onClick={() => setSelectedHour(point)}
                  onMouseEnter={() => setSelectedHour(point)}
                  aria-label={`${point.hourLabel}: ${point.count} people`}
                  className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-2 group cursor-pointer focus:outline-none"
                >
                  <span
                    className={`text-[10px] font-mono tabular-nums transition-opacity ${
                      isSelected ? 'opacity-100 text-ink font-bold' : 'opacity-0 group-hover:opacity-100 text-ink-3'
                    }`}
                  >
                    {point.count}
                  </span>
                  <div
                    className={`w-full rounded-t-xl transition-all duration-200 ${
                      point.isNow
                        ? 'ring-2 ring-ink shadow-[0_0_20px_color-mix(in_oklab,var(--c-primary)_45%,transparent)]'
                        : isSelected
                          ? 'opacity-100 ring-1 ring-line/60'
                          : 'opacity-70 group-hover:opacity-100'
                    }`}
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: barColor,
                    }}
                  />
                  <span
                    className={`font-mono text-[10px] tabular-nums whitespace-nowrap ${i % 2 && !point.isNow && !isSelected ? 'max-[399px]:invisible' : ''} ${
                      point.isNow
                        ? 'text-t-primary font-bold'
                        : isSelected
                          ? 'text-ink font-bold'
                          : 'text-ink-4'
                    }`}
                  >
                    {point.isNow ? say('NOW', 'Now') : point.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-line/8 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-4">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary" /> {say('Chill', 'Quiet')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-coin" /> {say('Moderate', 'Busy')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-accent" /> Rush hour
              </span>
            </div>
            <span>Iron Den Pilani · Avg Tuesday–Saturday trend</span>
          </div>
        </div>
      </div>
    </div>
  );
};
