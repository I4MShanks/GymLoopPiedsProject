import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Pause, Play, RotateCcw } from 'lucide-react';
import { useSay } from '../../lib/theme';
import { AnimatedNumber, Reveal, Ring } from './fx';

/* ---------------- Season track: goal weeks for each reward ---------------- */
const SEASON = [
  { v: 6, l: 'Keychain' },
  { v: 16, l: 'Protein' },
  { v: 30, l: 'T-shirt' },
  { v: 40, l: 'Hoodie' },
  { v: 52, l: 'End' },
];

export const SeasonTrack: React.FC = () => (
  <div className="flex items-center gap-2 sm:gap-3">
    {SEASON.map((s, i) => (
      <React.Fragment key={s.l}>
        <div className="text-center">
          <div className="relative w-14 sm:w-16 h-14 sm:h-16 rounded-xl bg-base border border-primary/40 flex items-center justify-center overflow-hidden">
            <motion.span
              className="font-hud text-xl sm:text-2xl text-t-primary tabular-nums"
              initial={{ y: -24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 400, damping: 28, delay: 0.3 + i * 0.2 }}
            >
              {String(s.v).padStart(2, '0')}
            </motion.span>
          </div>
          <div className="font-pixel text-[9px] text-ink-4 mt-1.5">{s.l}</div>
        </div>
        {i < SEASON.length - 1 && <span className="font-hud text-xl text-t-primary blink -mt-5">›</span>}
      </React.Fragment>
    ))}
  </div>
);

/* ---------------- FAQ accordion ---------------- */
export const FAQ: React.FC = () => {
  const say = useSay();
  const [open, setOpen] = useState<number | null>(0);
  const faqs = [
    ['Is GymLoop free for members?', say('Yes. Gyms pay a monthly plan; members play free.', 'Yes. Gyms pay a monthly plan and members use it for free.')],
    ['How does the live crowd count work?', say('It counts check-ins at the desk, so it reflects people actually inside right now.', 'It is counted live from check-ins at the desk.')],
    ['What if I miss a week?', 'There are no freezes. Complete goal weeks equal to 20% of your longest streak to earn it back. For a 20-week streak, that is 4 weeks.'],
    [
      say('What are power-ups?', 'What are streak perks?'),
      say(
        'Rewards for keeping your streak: Crowd Radar at 15 weeks and Points Magnet at 20 weeks. Earning a streak back and using it at any GymLoop gym are always on.',
        'Extras for keeping your streak: an alert when your gym is quiet at 15 weeks, and 10% more points at 20 weeks.',
      ),
    ],
    ['Can I buy the merch?', 'Never. Keychains, T-shirts and hoodies are only earned by showing up. A 16-week streak also gets you a protein pack.'],
    ['Does it work with any gym?', 'Any independent gym can join. We set it up with posters and a desk standee, and no extra hardware is needed.'],
  ];
  return (
    <div className="space-y-3">
      {faqs.map(([q, a], i) => (
        <Reveal key={i} delay={i * 0.05}>
          <div className={`rounded-2xl border bg-surface transition-colors ${open === i ? 'border-primary/60' : 'border-line/12'}`}>
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full min-h-[56px] px-5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="font-semibold text-ink">{q}</span>
              <motion.span animate={{ rotate: open === i ? 180 : 0 }} className="text-t-primary shrink-0">
                <ChevronDown className="w-5 h-5" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-ink-3">{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

/* ---------------- Daily loot spin ---------------- */
const PRIZES = ['+10 PTS', '+25 PTS', '2× HOUR', '+50 PTS', '+15 PTS', 'BADGE', '+20 PTS', '+100 PTS'];
const PRIZES_PLAIN = ['+10 points', '+25 points', '2× hour', '+50 points', '+15 points', 'Badge', '+20 points', '+100 points'];
const PRIZES_WON = ['10 points', '25 points', 'a 2× points hour', '50 points', '15 points', 'a badge', '20 points', '100 points'];
const SEG = 360 / PRIZES.length;
const SPIN_KEY = 'gymloop-spin';

export const SpinWheel: React.FC = () => {
  const say = useSay();
  const prizes = say(PRIZES, PRIZES_PLAIN);
  const today = new Date().toDateString();
  const [saved, setSaved] = useState<{ day: string; prize: number } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(SPIN_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(saved?.day === today ? saved.prize : null);
  const usedToday = saved?.day === today;

  const spin = () => {
    if (spinning || usedToday) return;
    const idx = Math.floor(Math.random() * PRIZES.length);
    const target = 360 * 6 + (360 - idx * SEG - SEG / 2);
    setSpinning(true);
    setResult(null);
    setAngle((a) => a - (a % 360) + target);
    navigator.vibrate?.(15);
    window.setTimeout(() => {
      setSpinning(false);
      setResult(idx);
      const rec = { day: today, prize: idx };
      setSaved(rec);
      try {
        localStorage.setItem(SPIN_KEY, JSON.stringify(rec));
      } catch {
        /* ignore */
      }
      navigator.vibrate?.([30, 40, 30]);
    }, 3200);
  };

  const colors = ['var(--color-primary)', 'var(--color-accent)', 'var(--color-coin)', 'var(--color-raised)'];
  const textColors = ['var(--color-onbright)', '#FFFFFF', 'var(--color-onbright)', 'var(--color-ink)'];
  const labelStyle = (i: number): React.CSSProperties =>
    say({ color: '#FFFFFF', textShadow: '0 1px 2px rgba(0,0,0,0.6)' }, { color: textColors[i % 4] });
  const gradient = PRIZES.map((_, i) => `${colors[i % 4]} ${i * SEG}deg ${(i + 1) * SEG}deg`).join(', ');

  return (
    <div className="hud-corners rounded-3xl bg-surface border border-line/12 p-6 sm:p-8 sticker-card grid md:grid-cols-2 gap-8 items-center">
      <div className="relative mx-auto w-64 h-64 sm:w-72 sm:h-72">
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-x-[12px] border-x-transparent border-t-[22px] border-t-[var(--color-ink)] drop-shadow" />
        <motion.div
          className="w-full h-full rounded-full border-4 border-primary shadow-[0_0_40px_-8px_var(--color-primary)] relative"
          style={{ background: `conic-gradient(${gradient})` }}
          animate={{ rotate: angle }}
          transition={{ duration: 3.1, ease: [0.12, 0.8, 0.2, 1] }}
        >
          {prizes.map((p, i) => (
            <div
              key={p}
              className="absolute left-1/2 top-1/2 origin-left font-pixel text-[9px] sm:text-[10px] font-bold"
              style={{ transform: `rotate(${i * SEG + SEG / 2 - 90}deg) translateX(46px)`, ...labelStyle(i) }}
            >
              {p}
            </div>
          ))}
          <div className="absolute inset-[38%] rounded-full bg-void border-2 border-primary" />
        </motion.div>
      </div>
      <div className="text-center md:text-left">
        <p className="font-pixel text-xs text-t-primary tracking-widest mb-2">{say('Daily loot spin', 'Daily bonus spin')}</p>
        <h3 className="font-display text-3xl text-ink mb-3">One free spin a day</h3>
        <p className="text-sm text-ink-3 mb-6">Checked in today? Spin for bonus points, a 2× points hour or a {say('rare ', '')}badge.</p>
        <button
          type="button"
          onClick={spin}
          disabled={spinning || usedToday}
          className="shimmer min-h-[52px] px-8 rounded-2xl bg-primary hover:bg-primary-hi disabled:opacity-50 disabled:cursor-not-allowed text-onbright font-display text-lg sticker-green cursor-pointer"
        >
          {spinning ? say('SPINNING…', 'Spinning…') : usedToday ? say('COME BACK TOMORROW', 'Come back tomorrow') : say('SPIN', 'Spin')}
        </button>
        <AnimatePresence>
          {result !== null && prizes[result] && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className="mt-5 inline-block px-5 py-3 rounded-2xl bg-raised border border-primary font-hud text-xl text-t-primary neon"
            >
              {say(`YOU WON ${PRIZES[result]}`, `You won ${PRIZES_WON[result]}`)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ---------------- Achievements (flip cards) ---------------- */
const BADGES = [
  { e: '🌅', n: 'Early Bird', d: 'Check in before 7 AM five times.', got: true },
  { e: '🤝', n: 'Squad Up', d: 'Bring a friend who checks in.', got: true },
  { e: '🦵', n: 'Leg Day Loyal', d: 'Never skip legs for 4 weeks.', got: true },
  { e: '😌', n: 'Off-Peak Hero', d: 'Train in the quiet window 10 times.', got: false },
  { e: '🔥', n: 'On Fire', d: 'Hit your weekly goal 10 weeks straight.', got: true },
  { e: '💪', n: 'Comeback Kid', d: 'Earn back a lost streak.', got: false },
  { e: '💯', n: 'Centurion', d: 'Reach 100 total check-ins.', got: false },
  { e: '👑', n: 'Gym Royalty', d: 'Finish #1 on the 3-month board.', got: false },
];

export const Achievements: React.FC = () => {
  const say = useSay();
  const [flipped, setFlipped] = useState<number | null>(null);
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {BADGES.map((b, i) => (
        <Reveal key={b.n} delay={i * 0.04}>
          <button
            type="button"
            onClick={() => setFlipped(flipped === i ? null : i)}
            className="relative w-full h-40 cursor-pointer [perspective:900px]"
            aria-label={`${b.n}: ${b.d}`}
          >
            <motion.div
              className="absolute inset-0 [transform-style:preserve-3d]"
              animate={{ rotateY: flipped === i ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <div
                className={`absolute inset-0 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 [backface-visibility:hidden] ${
                  b.got ? 'bg-raised border-primary shadow-[0_0_24px_-8px_var(--color-primary)]' : 'bg-base border-line/12'
                }`}
              >
                <span className={`text-4xl ${b.got ? '' : 'grayscale opacity-40'}`}>{b.e}</span>
                <span className="text-sm font-bold text-ink">{b.n}</span>
                <span className={`font-pixel text-[9px] ${b.got ? 'text-t-primary' : 'text-ink-5'}`}>{b.got ? say('Unlocked', 'Earned') : say('Locked', 'Not yet')}</span>
              </div>
              <div className="absolute inset-0 rounded-2xl border-2 border-accent bg-surface p-4 flex items-center justify-center text-center text-sm text-ink-2 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                {b.d}
              </div>
            </motion.div>
          </button>
        </Reveal>
      ))}
    </div>
  );
};

/* ---------------- Crowd heatmap (owners) ---------------- */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM – 10 PM

const crowdAt = (d: number, h: number) => {
  const morning = Math.exp(-((h - 7) ** 2) / 4) * 0.67; // rush 6–9 AM
  const evening = Math.exp(-((h - 19) ** 2) / 4) * 0.72; // rush 6–9 PM
  const weekend = d >= 5 ? 0.7 : 1;
  const lateWeekend = d >= 5 ? Math.exp(-((h - 11) ** 2) / 4) * 0.6 : 0;
  return Math.min(1, (morning + evening) * weekend + lateWeekend + 0.08);
};

export const CrowdHeatmap: React.FC = () => {
  const say = useSay();
  const [tip, setTip] = useState<string | null>(null);
  const [jitter, setJitter] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setJitter((j) => j + 1), 2500);
    return () => window.clearInterval(t);
  }, []);
  const nowD = (new Date().getDay() + 6) % 7;
  const nowH = new Date().getHours();
  return (
    <div className="hud-corners rounded-3xl bg-surface border border-line/12 p-6 sm:p-8 sticker-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="font-pixel text-[11px] text-t-primary tracking-widest mb-1 flex items-center gap-2">
            <span className="live-dot" /> {say('Live crowd heatmap', 'Live crowd by hour')}
          </p>
          <h3 className="font-display text-2xl text-ink">When does your gym fill up?</h3>
        </div>
        <AnimatePresence mode="wait">
          <motion.span
            key={tip ?? 'hint'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="text-xs font-mono px-3 py-1.5 rounded-lg bg-base border border-line/12 text-ink-2"
          >
            {tip ?? 'Tap or hover a cell'}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="overflow-x-auto">
        <div className="sm:min-w-[560px]">
          {DAYS.map((d, di) => (
            <div key={d} className="flex items-center gap-[3px] sm:gap-1 mb-[3px] sm:mb-1">
              <span className="w-7 sm:w-10 shrink-0 text-[10px] font-pixel text-ink-4">{d}</span>
              {HOURS.map((h, hi) => {
                const base = crowdAt(di, h);
                const live = di === nowD && h === nowH;
                const v = Math.max(0.05, Math.min(1, base + (live ? Math.sin(jitter) * 0.08 : 0)));
                return (
                  <motion.button
                    key={h}
                    type="button"
                    initial={{ opacity: 0, scale: 0.4 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: (di * 17 + hi) * 0.004 }}
                    whileHover={{ scale: 1.3, zIndex: 2 }}
                    onPointerEnter={() => setTip(`${d} ${h % 12 || 12}${h < 12 ? 'AM' : 'PM'} · ~${Math.round(v * 75)} people`)}
                    onClick={() => setTip(`${d} ${h % 12 || 12}${h < 12 ? 'AM' : 'PM'} · ~${Math.round(v * 75)} people`)}
                    className={`flex-1 h-6 sm:h-7 rounded-sm sm:rounded-md cursor-pointer ${live ? 'ring-2 ring-[var(--color-ink)]' : ''}`}
                    style={{ background: `color-mix(in oklab, var(--color-primary) ${Math.min(100, Math.round(v * 125))}%, var(--color-base))` }}
                    aria-label={`${d} ${h}:00, about ${Math.round(v * 75)} people`}
                  />
                );
              })}
            </div>
          ))}
          <div className="flex gap-[3px] sm:gap-1 pl-[31px] sm:pl-11 mt-1">
            {HOURS.map((h) => (
              <span key={h} className="flex-1 w-0 flex justify-center text-[9px] font-pixel text-ink-5">
                {h % 3 === 0 ? `${h % 12 || 12}${h < 12 ? 'a' : 'p'}` : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="text-xs text-ink-4 mt-4">Demo data. In your dashboard this is built from real check-ins.</p>
    </div>
  );
};

/* ---------------- Rest timer (tool) ---------------- */
export const RestTimer: React.FC = () => {
  const [total, setTotal] = useState(90);
  const [left, setLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [rounds, setRounds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          setRounds((r) => r + 1);
          navigator.vibrate?.([200, 100, 200]);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running]);
  const pick = (s: number) => {
    setTotal(s);
    setLeft(s);
    setRunning(false);
  };
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="rounded-3xl bg-surface border border-line/12 p-6 sm:p-7">
        <span className="text-sm text-ink-3 block mb-3">Rest length</span>
        <div className="grid grid-cols-4 gap-2 mb-6">
          {[30, 60, 90, 120, 150, 180, 240, 300].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => pick(s)}
              className={`min-h-[44px] rounded-xl text-sm font-bold cursor-pointer ${
                total === s ? 'bg-primary text-onbright' : 'bg-base border border-line/12 text-ink-2 hover:border-primary/60'
              }`}
            >
              {s < 60 ? `${s}s` : `${s / 60}m`}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-4">Strength: 2–5 min · Hypertrophy: 60–90 s · Endurance: 30–60 s. Your phone vibrates when rest is over.</p>
      </div>
      <div className="rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 flex flex-col items-center">
        <Ring
          pct={(left / total) * 100}
          size={210}
          label={
            <div className="text-center">
              <div className={`font-hud text-5xl text-ink tabular-nums ${left === 0 ? 'blink text-t-primary' : ''}`}>
                {mm}:{ss}
              </div>
              <div className="font-pixel text-[10px] text-ink-4 mt-1">{left === 0 ? 'Go!' : running ? 'Resting' : 'Ready'}</div>
            </div>
          }
        />
        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={() => {
              if (left === 0) setLeft(total);
              setRunning((r) => !r);
            }}
            className="min-h-[50px] px-7 rounded-2xl bg-primary hover:bg-primary-hi text-onbright font-bold flex items-center gap-2 sticker-green cursor-pointer"
          >
            {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />} {running ? 'Pause' : left === 0 ? 'Next set' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => pick(total)}
            className="min-h-[50px] px-5 rounded-2xl bg-base border border-line/15 text-ink font-semibold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
        <p className="font-pixel text-[10px] text-ink-4 mt-5">Sets rested: {rounds}</p>
      </div>
    </div>
  );
};
