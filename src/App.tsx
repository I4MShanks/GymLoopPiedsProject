import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator, Camera, Gift, Home, Menu, Trophy, Users, Volume2, VolumeX, X } from 'lucide-react';
import { useHashRoute } from './lib/router';
import { PlainTheme, ThemeId, ThemeOption, useSay, useTheme } from './lib/theme';
import { buildRewardTrack } from './lib/rewards';
import { demoLastVisit, demoWeekCount, todayIndex } from './lib/week';
import { HomeLanding } from './components/landing/HomeLanding';
import { MembersLanding } from './components/landing/MembersLanding';
import { OwnersLanding } from './components/landing/OwnersLanding';
import { Calculators } from './components/Calculators';
import { DailyQuests, LeagueCard, MascotNudge, PowerUps, StreakCalendar, XpGoal } from './components/gamify';

/* 8-bit blip using the Web Audio API (no sound files needed) */
let audioCtx: AudioContext | null = null;
const blip = (freq = 660, dur = 0.06) => {
  try {
    audioCtx = audioCtx ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(freq, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq * 1.6, audioCtx.currentTime + dur);
    g.gain.setValueAtTime(0.05, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch {
    /* audio not available */
  }
};

/* stepped "8-bit" easing for page entrances */
const stepped = (t: number) => Math.round(t * 6) / 6;
import {
  INITIAL_BROADCASTS,
  INITIAL_CHALLENGES,
  INITIAL_DROP_OFF_ALERTS,
  INITIAL_EXERCISES,
  INITIAL_HOURLY_CROWD,
  INITIAL_LEADERBOARD,
  INITIAL_MEMBER_ROSTER,
  INITIAL_REWARD_TRACK,
} from './data/initialData';
import {
  AppMode,
  BroadcastAnnouncement,
  CheckInHistoryItem,
  DropOffMember,
  FocusGoal,
  GymChallenge,
  GymMemberRecord,
  LeaderboardMember,
  MemberTab,
  OnboardingStep,
  RewardTier,
  WorkoutExercise,
} from './types/gymloop';
import { MemberOnboarding } from './components/MemberOnboarding';
import { MemberHome } from './components/MemberHome';
import { WorkoutQuest } from './components/WorkoutQuest';
import { LiveCrowd } from './components/LiveCrowd';
import { QrCheckIn } from './components/QrCheckIn';
import { LeaderboardView } from './components/LeaderboardView';
import { LootAndProfile } from './components/LootAndProfile';
import { OwnerDashboard } from './components/OwnerDashboard';
import { ThemePicker } from './components/ThemePicker';

const MOBILE_BOTTOM_TABS: { id: MemberTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { id: 'crowd', label: 'Crowd', icon: <Users className="w-5 h-5" /> },
  { id: 'checkin', label: 'Check-in', icon: <Camera className="w-5 h-5" /> },
  { id: 'board', label: 'Board', icon: <Trophy className="w-5 h-5" /> },
  { id: 'loot', label: 'Loot', icon: <Gift className="w-5 h-5" /> },
];

export default function App() {
  const [theme, setTheme] = useTheme();
  return (
    <PlainTheme.Provider value={theme.plain}>
      <GymLoop theme={theme} setTheme={setTheme} />
    </PlainTheme.Provider>
  );
}

function GymLoop({ theme, setTheme }: { theme: ThemeOption; setTheme: (id: ThemeId) => void }) {
  const say = useSay();
  // Routing (each page has its own URL)
  const [path, go] = useHashRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [xpToday, setXpToday] = useState(40);
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('gymloop-sound') === 'on';
    } catch {
      return false;
    }
  });
  const soundRef = React.useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
    try {
      localStorage.setItem('gymloop-sound', soundOn ? 'on' : 'off');
    } catch {
      /* ignore */
    }
  }, [soundOn]);
  useEffect(() => {
    if (soundRef.current) blip(440, 0.09);
  }, [path]);

  // Tap feedback: neon ring burst + tiny haptic on phones
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('button, a, [role="button"]');
      if (!el) return;
      const b = document.createElement('span');
      b.className = 'tap-burst';
      b.style.left = `${e.clientX}px`;
      b.style.top = `${e.clientY}px`;
      document.body.appendChild(b);
      window.setTimeout(() => b.remove(), 600);
      if (e.pointerType === 'touch') navigator.vibrate?.(8);
      if (soundRef.current) blip(720 + Math.random() * 120);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  const segs = path.split('/').filter(Boolean);
  const page = segs[0] ?? 'home';
  const appMode: AppMode = page === 'app' ? 'member' : page === 'boss' ? 'owner' : 'onboarding';
  const VALID_TABS: MemberTab[] = ['home', 'workout', 'crowd', 'checkin', 'board', 'loot', 'profile'];
  const memberTab: MemberTab = VALID_TABS.includes(segs[1] as MemberTab) ? (segs[1] as MemberTab) : 'home';
  const setMemberTab = (t: MemberTab) => go(`/app/${t}`);
  const setAppMode = (m: AppMode) => go(m === 'member' ? '/app/home' : m === 'owner' ? '/boss' : '/');
  const onboardingStep: OnboardingStep = 'goal';
  const setOnboardingStep = (st: OnboardingStep) => go(st === 'splash' ? '/members' : '/join');

  // Onboarding / Member Preferences
  const [weeklyGoal, setWeeklyGoal] = useState<3 | 4>(4);
  const [selectedDays, setSelectedDays] = useState<string[]>(['Mon', 'Wed', 'Fri', 'Sat']);
  const [focusGoal, setFocusGoal] = useState<FocusGoal>('Build muscle');

  // Live Shared Gym State (connects Member App & Owner Boss Mode)
  const [streakWeeks, setStreakWeeks] = useState<number>(12);
  const [thisWeekCount, setThisWeekCount] = useState<number>(demoWeekCount);
  const [totalCheckIns, setTotalCheckIns] = useState<number>(() => 48 + demoWeekCount()); // 12 weeks of 4, plus this week
  const [peopleInside, setPeopleInside] = useState<number>(23);
  const [capacity, setCapacity] = useState<number>(75);
  const [lastUpdatedSeconds, setLastUpdatedSeconds] = useState<number>(30);
  const [points, setPoints] = useState<number>(340);

  // Workout Quest State
  const [exercises, setExercises] = useState<WorkoutExercise[]>(INITIAL_EXERCISES);
  const [questXpClaimed, setQuestXpClaimed] = useState<boolean>(false);

  // Check-in History
  const [checkInHistory, setCheckInHistory] = useState<CheckInHistoryItem[]>([]);

  // Leaderboard & Challenges
  const [leaderboard, setLeaderboard] = useState<LeaderboardMember[]>(INITIAL_LEADERBOARD);
  const [challenges, setChallenges] = useState<GymChallenge[]>(INITIAL_CHALLENGES);

  // Rewards
  const [rewardTiers, setRewardTiers] = useState<RewardTier[]>(INITIAL_REWARD_TRACK);
  const rewards = useMemo(
    () => buildRewardTrack(rewardTiers, weeklyGoal, streakWeeks),
    [rewardTiers, weeklyGoal, streakWeeks]
  );
  const tshirtWeeks = rewards.find((r) => r.id === 'rw-2')?.targetWeeks ?? 20;

  // Owner Dashboard State
  const [dropOffAlerts, setDropOffAlerts] = useState<DropOffMember[]>(INITIAL_DROP_OFF_ALERTS);
  const [memberRoster, setMemberRoster] = useState<GymMemberRecord[]>(() =>
    INITIAL_MEMBER_ROSTER.map((m) =>
      m.name === 'Parth P.'
        ? { ...m, thisWeekCount: demoWeekCount(), lastVisit: demoLastVisit() }
        : { ...m, thisWeekCount: Math.min(m.thisWeekCount, todayIndex() + 1) } // no more check-ins than days so far
    )
  );
  const [broadcasts, setBroadcasts] = useState<BroadcastAnnouncement[]>(INITIAL_BROADCASTS);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  // Sync user's points with leaderboard
  const syncedLeaderboard = useMemo(() => {
    return leaderboard.map((m) =>
      m.isYou
        ? { ...m, points, monthPoints: m.monthPoints + (points - 340), streakWeeks }
        : m
    );
  }, [leaderboard, points, streakWeeks]);

  const userRank = useMemo(() => {
    const sorted = syncedLeaderboard.slice().sort((a, b) => b.points - a.points);
    const idx = sorted.findIndex((m) => m.isYou);
    return idx >= 0 ? idx + 1 : 4;
  }, [syncedLeaderboard]);

  const topScore = Math.max(...syncedLeaderboard.map((m) => m.points));

  // Days done this week never show above the goal (e.g. after switching from 4 days to 3)
  const weekDone = Math.min(thisWeekCount, weeklyGoal);

  // The owner's member table shows the same numbers as the member app
  const syncedRoster = useMemo(
    () => memberRoster.map((m) => (m.name === 'Parth P.' ? { ...m, points, streakWeeks, weeklyGoal, thisWeekCount: weekDone } : m)),
    [memberRoster, points, streakWeeks, weeklyGoal, weekDone]
  );

  const handleSetGoal = (goal: 3 | 4) => {
    setWeeklyGoal(goal);
    setSelectedDays((prev) => prev.slice(0, goal));
  };

  const handleToggleDay = (dayKey: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayKey) ? prev.filter((d) => d !== dayKey) : [...prev, dayKey].slice(-weeklyGoal)
    );
  };

  const handleCompleteOnboarding = () => {
    setAppMode('member');
    setMemberTab('home');
    showToast(say(`Quest locked: ${weeklyGoal} days/wk (${focusGoal})`, `Goal saved: ${weeklyGoal} days a week`));
  };

  const handleAwardPoints = (delta: number) => {
    setPoints((prev) => prev + delta);
    setXpToday((prev) => prev + delta);
  };

  const handleToggleExercise = (id: string) => {
    setExercises((prev) => {
      const updated = prev.map((ex) =>
        ex.id === id ? { ...ex, completed: !ex.completed, isCurrent: false } : ex
      );
      const firstIncompleteIdx = updated.findIndex((e) => !e.completed);
      return updated.map((ex, i) => ({
        ...ex,
        isCurrent: i === firstIncompleteIdx,
      }));
    });
  };

  const handleAddExercise = (name: string, setsReps: string, weight?: string) => {
    setExercises((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}`,
        name,
        setsReps,
        weight,
        completed: false,
      },
    ]);
    showToast(`Added "${name}" to Push day`);
  };

  const handleClaimQuestXp = () => {
    if (questXpClaimed) return;
    setQuestXpClaimed(true);
    handleAwardPoints(40);
    showToast(say('Push day complete! +40 PTS added', 'Workout done. +40 points'));
  };

  const handleSimulateDeskScan = (code: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    handleAwardPoints(50);
    setTotalCheckIns((prev) => prev + 1);
    setPeopleInside((prev) => Math.min(capacity, prev + 1));
    setThisWeekCount((prev) => {
      const next = prev + 1;
      if (next >= weeklyGoal && prev < weeklyGoal) {
        setStreakWeeks((s) => s + 1);
        return weeklyGoal;
      }
      return Math.min(weeklyGoal, next);
    });
    setCheckInHistory((prev) => [
      { id: `chk-${Date.now()}`, timestamp: `Today · ${nowTime}`, xpEarned: 50, code },
      ...prev,
    ]);
    setMemberRoster((prev) =>
      prev.map((m) =>
        m.name === 'Parth P.'
          ? {
              ...m,
              points: m.points + 50,
              thisWeekCount: Math.min(m.weeklyGoal, m.thisWeekCount + 1),
              status: 'Inside Now',
              lastVisit: 'Inside now',
            }
          : m
      )
    );
    showToast(say('Clocked in at Iron Den! +50 PTS', 'Checked in at Iron Den. +50 points'));
  };

  const handleRefreshCrowd = () => {
    setLastUpdatedSeconds(0);
    setPeopleInside((prev) => {
      const jitter = Math.random() > 0.5 ? 1 : -1;
      return Math.max(10, Math.min(capacity, prev + jitter));
    });
    showToast('Live headcount refreshed');
  };

  const handleContributeChallenge = (challengeId: string, amount: number) => {
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === challengeId ? { ...c, current: Math.min(c.target, c.current + amount) } : c
      )
    );
    handleAwardPoints(10);
    showToast(say(`+${amount} logged! +10 PTS toward challenge`, `+${amount} logged. You got 10 points`));
  };

  const handleClaimReward = (id: string) => {
    setRewardTiers((prev) => prev.map((r) => (r.id === id ? { ...r, claimed: true } : r)));
    showToast('Merch reward claimed at Iron Den desk!');
  };

  const handleNudgeMember = (id: string) => {
    setDropOffAlerts((prev) =>
      prev.map((m) => (m.id === id ? { ...m, nudged: true, lastNudgeAt: 'Just now' } : m))
    );
    const target = dropOffAlerts.find((d) => d.id === id);
    if (target) {
      showToast(say(`Nudge sent to ${target.name} ("Your streak misses you!")`, `Message sent to ${target.name}`));
    }
  };

  const handleCreateChallenge = (
    title: string,
    target: number,
    unit: string,
    xpBonus: number,
    windowLabel: string
  ) => {
    setChallenges((prev) => [
      {
        id: `ch-${Date.now()}`,
        title,
        target,
        current: 0,
        unit,
        xpBonus,
        windowLabel,
        active: true,
      },
      ...prev,
    ]);
    showToast(`Challenge "${title}" is now live in ${say('Member App', 'the member app')}`);
  };

  const handleToggleChallenge = (id: string) => {
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const handleSendBroadcast = (title: string, message: string, audience: string) => {
    setBroadcasts((prev) => [
      {
        id: `bc-${Date.now()}`,
        title,
        message,
        audience,
        sentAt: 'Just now',
      },
      ...prev,
    ]);
    showToast(say('Broadcast pushed to Member App', 'Message sent to the member app'));
  };

  return (
    <div className="min-h-screen bg-arcade-grid text-ink flex flex-col">
      <div className="boot" aria-hidden="true">
        <div className="font-hud text-2xl sm:text-3xl" style={{ color: '#FFD600', textShadow: '4px 4px 0 #FF2E2E' }}>
          GYMLOOP
        </div>
        <div className="boot-bar">
          <span />
        </div>
        <div className="font-pixel text-[11px] tracking-widest blink">INSERT COIN · LOADING</div>
      </div>
      <div key={path} className="route-wipe" aria-hidden="true" />
      {/* Top bar */}
      <header className="sticky top-0 z-40 h-16 bg-void/80 backdrop-blur-xl border-b border-line/10">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => go('/')}
            className={`font-hud ${say('text-sm sm:text-[1rem]', 'text-lg')} text-t-primary neon whitespace-nowrap shrink-0 cursor-pointer`}
          >
            {say('GYMLOOP', 'GymLoop')}
          </button>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-ink-3">
            {(appMode === 'member'
              ? [
                  { to: '/app/home', label: 'Home', on: memberTab === 'home' },
                  { to: '/app/workout', label: 'Workout', on: memberTab === 'workout' },
                  { to: '/app/crowd', label: 'Crowd', on: memberTab === 'crowd' },
                  { to: '/app/checkin', label: 'Check-in', on: memberTab === 'checkin' },
                  { to: '/app/board', label: 'Leaderboard', on: memberTab === 'board' },
                  { to: '/app/loot', label: say('Loot', 'Rewards'), on: memberTab === 'loot' || memberTab === 'profile' },
                  { to: '/calculators', label: 'Calculators', on: false },
                ]
              : [
                  { to: '/', label: 'Home', on: page === 'home' },
                  { to: '/members', label: 'For Members', on: page === 'members' || page === 'join' },
                  { to: '/owners', label: 'For Gym Owners', on: page === 'owners' || page === 'boss' },
                  { to: '/calculators', label: 'Calculators', on: page === 'calculators' },
                  { to: '/app/home', label: 'Demo App', on: false },
                ]
            ).map((l) => (
              <button
                key={l.to}
                type="button"
                onClick={() => go(l.to)}
                className={`relative px-3.5 py-2 rounded-full whitespace-nowrap cursor-pointer ${l.on ? 'text-onbright font-semibold' : 'hover:text-ink'}`}
              >
                {l.on && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
                <span className="relative">{l.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSoundOn((v) => !v);
                blip(880, 0.08);
              }}
              aria-label={soundOn ? 'Mute sounds' : say('Turn on arcade sounds', 'Turn on sounds')}
              className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer ${soundOn ? 'bg-primary text-onbright border-primary' : 'bg-surface text-ink-3 border-line/20'}`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <ThemePicker theme={theme} onChange={setTheme} />
            <button
              type="button"
              onClick={() => go(appMode === 'owner' ? '/app/home' : '/boss')}
              className={`hidden sm:inline-flex min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                appMode === 'owner' ? 'bg-accent hover:bg-accent-hi text-white' : 'bg-surface hover:bg-raised border border-coin/60 text-t-coin'
              }`}
            >
              {appMode === 'owner' ? say('Member App', 'Member app') : say('Boss Mode', 'Owner dashboard')}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-surface border border-line/15 flex items-center justify-center text-ink cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Arcade HUD strip */}
        <div className="hud-strip absolute left-0 right-0 top-16 h-7 bg-base/90 backdrop-blur border-b border-line/10 text-ink-3">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 whitespace-nowrap overflow-hidden">
            <span>
              <span className="text-t-accent blink">{say('1UP', 'Points')}</span> <span className="text-ink">{say(String(points).padStart(6, '0'), String(points))}</span>
            </span>
            <span className="hidden sm:inline">
              {say('HI-SCORE', 'Top this week')} <span className="text-t-coin">{say(String(topScore).padStart(6, '0'), String(topScore))}</span>
            </span>
            <span>
              {say('STREAK', 'Streak')} <span className="text-t-primary">{streakWeeks}{say('W', ' weeks')}</span>
            </span>
            <span className="flex items-center gap-1">
              {Array.from({ length: weeklyGoal }).map((_, i) => (
                <span key={i} className={`pixel-heart ${i < weekDone ? '' : 'opacity-25'}`} />
              ))}
            </span>
            <span className="hidden md:inline">
              {appMode === 'onboarding' ? (
                <span className="blink text-t-primary">{say('INSERT COIN', 'Welcome')}</span>
              ) : appMode === 'owner' ? (
                say('BOSS MODE', 'Owner view')
              ) : (
                say('PLAYER 1', 'Member view')
              )}
            </span>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`lg:hidden absolute top-[92px] left-0 right-0 z-10 ${say('bg-void/95', 'bg-void')} backdrop-blur-xl border-b border-line/10 px-4 py-3 flex flex-col gap-1`}
            >
              {[
                ['/', 'Home'],
                ['/members', 'For Members'],
                ['/owners', 'For Gym Owners'],
                ['/calculators', 'Calculators'],
                ['/app/home', say('Member App', 'Member app')],
                ['/boss', say('Boss Mode', 'Owner dashboard')],
              ].map(([to, label], i) => (
                <motion.button
                  key={to}
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => {
                    setMenuOpen(false);
                    go(to);
                  }}
                  className="text-left min-h-[46px] px-4 rounded-xl text-ink-2 hover:bg-surface font-medium cursor-pointer"
                >
                  {label}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Area */}
      <div
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 mt-7 ${
          appMode === 'member' ? 'pt-6 pb-24 lg:pb-10' : ['home', 'members', 'owners'].includes(page) ? 'pb-6' : 'py-6'
        }`}
      >
        <motion.div
          key={path}
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: stepped }}
        >
        {page === 'home' && <HomeLanding go={go} />}
        {page === 'members' && <MembersLanding go={go} />}
        {page === 'owners' && <OwnersLanding go={go} />}
        {page === 'calculators' && <Calculators active={segs[1]} go={go} />}
        {page === 'join' && (
          <MemberOnboarding
            step={onboardingStep}
            setStep={setOnboardingStep}
            weeklyGoal={weeklyGoal}
            setWeeklyGoal={handleSetGoal}
            selectedDays={selectedDays}
            onToggleDay={handleToggleDay}
            focusGoal={focusGoal}
            setFocusGoal={setFocusGoal}
            onComplete={handleCompleteOnboarding}
            onOpenOwnerMode={() => setAppMode('owner')}
          />
        )}
        {!['home', 'members', 'owners', 'calculators', 'join', 'app', 'boss'].includes(page) && (
          <div className="py-32 text-center">
            <p className="font-display text-6xl text-t-primary mb-4">404</p>
            <p className="text-ink-3 mb-6">{say("This level doesn't exist.", "This page doesn't exist.")}</p>
            <button type="button" onClick={() => go('/')} className="px-6 py-3 rounded-xl bg-primary text-onbright font-bold cursor-pointer">
              {say('Back to start', 'Go to the home page')}
            </button>
          </div>
        )}

        {appMode === 'member' && (
          <>
            {memberTab === 'home' && (
              <div className="mb-6">
                <MascotNudge name="Parth" streakWeeks={streakWeeks} thisWeek={weekDone} goal={weeklyGoal} tshirtWeeks={tshirtWeeks} />
              </div>
            )}
            {memberTab === 'home' && (
              <MemberHome
                memberName="Parth"
                streakWeeks={streakWeeks}
                thisWeekCount={weekDone}
                weeklyGoal={weeklyGoal}
                tshirtWeeks={tshirtWeeks}
                peopleInside={peopleInside}
                capacity={capacity}
                points={points}
                rank={userRank}
                exercises={exercises}
                latestBroadcast={broadcasts[0]}
                onNavigate={setMemberTab}
                onToggleExercise={handleToggleExercise}
              />
            )}
            {memberTab === 'home' && (
              <section className="mt-8">
                <p className="font-pixel text-[11px] text-t-primary tracking-widest mb-4">{say('▶ STAY CONSISTENT', 'Stay consistent')}</p>
                <div className="grid lg:grid-cols-3 gap-5">
                  <div className="space-y-5">
                    <XpGoal xpToday={xpToday} />
                    <StreakCalendar
                      streakWeeks={streakWeeks}
                      weekCount={weekDone}
                      goal={weeklyGoal}
                      checkedInToday={checkInHistory.length > 0}
                    />
                  </div>
                  <DailyQuests
                    onXp={(xp) => {
                      handleAwardPoints(xp);
                      showToast(say(`Chest opened! +${xp} PTS`, `Bonus added. +${xp} points`));
                    }}
                  />
                  <LeagueCard members={syncedLeaderboard} />
                </div>
                <div className="mt-5">
                  <PowerUps streakWeeks={streakWeeks} />
                </div>
              </section>
            )}

            {memberTab === 'workout' && (
              <WorkoutQuest
                exercises={exercises}
                questXpClaimed={questXpClaimed}
                onToggleExercise={handleToggleExercise}
                onAddExercise={handleAddExercise}
                onClaimQuestXp={handleClaimQuestXp}
                onBack={() => setMemberTab('home')}
              />
            )}

            {memberTab === 'crowd' && (
              <LiveCrowd
                peopleInside={peopleInside}
                capacity={capacity}
                hourlyCrowd={INITIAL_HOURLY_CROWD}
                lastUpdatedSeconds={lastUpdatedSeconds}
                onRefreshCrowd={handleRefreshCrowd}
              />
            )}

            {memberTab === 'checkin' && (
              <QrCheckIn
                thisWeekCount={weekDone}
                weeklyGoal={weeklyGoal}
                history={checkInHistory}
                onSimulateDeskScan={handleSimulateDeskScan}
              />
            )}

            {memberTab === 'board' && (
              <div className="mb-6 max-w-xl">
                <LeagueCard members={syncedLeaderboard} />
              </div>
            )}
            {memberTab === 'board' && (
              <LeaderboardView
                members={syncedLeaderboard}
                challenges={challenges}
                onContributeChallenge={handleContributeChallenge}
              />
            )}

            {(memberTab === 'loot' || memberTab === 'profile') && (
              <div className="mb-6">
                <PowerUps streakWeeks={streakWeeks} />
              </div>
            )}
            {(memberTab === 'loot' || memberTab === 'profile') && (
              <LootAndProfile
                initialSection={memberTab === 'profile' ? 'profile' : 'loot'}
                memberName="Parth P."
                level={14}
                titleBadge="GRINDER"
                weeklyGoal={weeklyGoal}
                streakWeeks={streakWeeks}
                totalCheckIns={totalCheckIns}
                bestStreak={streakWeeks}
                rewards={rewards}
                onClaimReward={handleClaimReward}
              />
            )}
          </>
        )}

        {appMode === 'owner' && (
          <OwnerDashboard
            peopleInside={peopleInside}
            capacity={capacity}
            onUpdateCapacity={setCapacity}
            hourlyCrowd={INITIAL_HOURLY_CROWD}
            dropOffAlerts={dropOffAlerts}
            onNudgeMember={handleNudgeMember}
            memberRoster={syncedRoster}
            challenges={challenges}
            onCreateChallenge={handleCreateChallenge}
            onToggleChallenge={handleToggleChallenge}
            rewards={rewards}
            broadcasts={broadcasts}
            onSendBroadcast={handleSendBroadcast}
          />
        )}
        </motion.div>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Bar (Member App) - obeys <=15% sticky height & >=44px touch targets */}
      {appMode === 'member' && (
        <nav
          aria-label="Member navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-base/95 backdrop-blur-md border-t border-line/10 grid grid-cols-5 items-center px-1"
        >
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const active =
              memberTab === tab.id ||
              (tab.id === 'loot' && memberTab === 'profile') ||
              (tab.id === 'home' && memberTab === 'workout');

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMemberTab(tab.id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-t-primary' : 'text-ink-4 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span layoutId="tab-glow" className="absolute -top-1.5 w-10 h-1 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <motion.span animate={{ y: active ? -2 : 0, scale: active ? 1.12 : 1 }}>{tab.icon}</motion.span>
                <span className="text-[10px] font-semibold tracking-tight">{tab.id === 'loot' ? say(tab.label, 'Rewards') : tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key={toastMsg}
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-2xl bg-surface border border-primary text-xs font-bold text-t-primary shadow-xl"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
