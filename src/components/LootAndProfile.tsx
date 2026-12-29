import React, { useState } from 'react';
import { Award, Check, Copy, Gift, Lock, Share2, Sparkles } from 'lucide-react';
import { RewardTier } from '../types/gymloop';
import { SEASON_WEEKS, weeksToRestore } from '../lib/rewards';
import { useSay } from '../lib/theme';

interface LootAndProfileProps {
  initialSection: 'loot' | 'profile';
  memberName: string;
  level: number;
  titleBadge: string;
  weeklyGoal: number;
  streakWeeks: number;
  totalCheckIns: number;
  bestStreak: number;
  rewards: RewardTier[];
  onClaimReward: (id: string) => void;
}

export const LootAndProfile: React.FC<LootAndProfileProps> = ({
  initialSection,
  memberName,
  level,
  titleBadge,
  weeklyGoal,
  streakWeeks,
  totalCheckIns,
  bestStreak,
  rewards,
  onClaimReward,
}) => {
  const say = useSay();
  const [activeTab, setActiveTab] = useState<'loot' | 'profile'>(initialSection);
  const [selectedRewardId, setSelectedRewardId] = useState<string>((rewards[1] ?? rewards[0]).id);
  const nextRewardId = rewards.find((r) => !r.unlocked && !r.isTopMonthly)?.id;
  const [referralCopied, setReferralCopied] = useState(false);

  React.useEffect(() => {
    setActiveTab(initialSection);
  }, [initialSection]);

  const handleCopyReferral = () => {
    const referralCode = 'GYMLOOP-PARTH';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Join me at Iron Den on GymLoop! Code: ${referralCode}`).catch(() => {});
    }
    setReferralCopied(true);
    window.setTimeout(() => setReferralCopied(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] text-t-coin tracking-wider block mb-2">
            Your season · Week {Math.min(SEASON_WEEKS, streakWeeks + 1)}/{SEASON_WEEKS}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-ink tracking-tight">
            {activeTab === 'loot' ? 'Reward track 🎁' : say('Player card & inventory', 'Your profile')}
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-surface border border-line/12">
          <button
            type="button"
            onClick={() => setActiveTab('loot')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'loot' ? 'bg-accent text-white' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {say('Reward Track', 'Reward track')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-primary text-onbright' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {say('Profile & Loot', 'Profile')}
          </button>
        </div>
      </div>

      {/* Desktop displays both side-by-side or emphasizes selected tab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 07 · Reward Track */}
        <div
          className={`lg:col-span-7 rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 sticker-card ${
            activeTab === 'profile' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl text-ink">{say('Battle-pass merch path', 'Your merch path')}</h2>
            <span className="text-xs text-ink-4">Can&apos;t be bought. Only earned.</span>
          </div>

          <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-4 before:bottom-4 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-primary before:via-accent before:to-grape/30">
            {rewards.map((item) => {
              const progressPct = item.isTopMonthly
                ? 0
                : Math.min(100, Math.round((streakWeeks / item.targetWeeks) * 100));
              const isSelected = selectedRewardId === item.id;
              const isActiveTrack = item.id === nextRewardId;

              return (
                <div
                  key={item.id}
                  className={`card-reward w-full rounded-2xl p-4 border transition-all relative ${
                    item.unlocked
                      ? 'bg-tint border-primary/70'
                      : isActiveTrack || isSelected
                        ? 'bg-raised border-accent shadow-[0_0_20px_color-mix(in_oklab,var(--c-accent)_18%,transparent)]'
                        : 'bg-base border-line/10 hover:border-line/25'
                  }`}
                >
                  {/* Timeline Node */}
                  <span
                    className={`absolute -left-[22px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-void ${
                      item.unlocked
                        ? 'bg-primary'
                        : isActiveTrack
                          ? 'bg-accent'
                          : 'bg-ink-5'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setSelectedRewardId(item.id)}
                    className="w-full text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-void border border-line/10 flex items-center justify-center text-2xl shrink-0">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[1rem] font-bold text-ink truncate">{item.name}</p>
                        <p className="text-xs text-ink-3 tabular-nums">
                          {item.unlocked
                            ? `${item.targetWeeks} weeks`
                            : item.isTopMonthly
                              ? item.requirementLabel
                              : `${item.targetWeeks} weeks · ${Math.max(
                                  0,
                                  item.targetWeeks - streakWeeks
                                )} to go`}
                        </p>
                      </div>
                    </div>

                    {item.unlocked ? (
                      <span className="font-pixel text-[10px] bg-primary text-onbright px-2.5 py-1.5 rounded-lg font-bold shrink-0">
                        {item.claimed ? say('Unlocked', 'Earned') : 'Claim'}
                      </span>
                    ) : isActiveTrack ? (
                      <span className="font-pixel text-[10px] bg-accent text-white px-2.5 py-1.5 rounded-lg font-bold tabular-nums shrink-0">
                        {progressPct}%
                      </span>
                    ) : (
                      <Lock className="w-4 h-4 text-ink-5 shrink-0" />
                    )}
                  </button>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-line/10 flex items-center justify-between gap-3 text-xs text-ink-3">
                      <span>{item.description}</span>
                      {item.unlocked && !item.claimed && (
                        <button
                          type="button"
                          onClick={() => onClaimReward(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-primary text-onbright font-bold shrink-0 cursor-pointer"
                        >
                          Claim now
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Earn It Back Rule */}
          <div className="card-rule mt-6 rounded-2xl bg-coin/8 border border-coin/45 p-4 text-xs sm:text-sm text-ink-2 leading-relaxed">
            <strong className="text-t-coin">Missed a week?</strong> No freezes. Hit your goal for{' '}
            {weeksToRestore(bestStreak)} weeks (20% of your longest streak) to earn it back. Your streak
            follows you to any GymLoop gym.
          </div>
        </div>

        {/* Right: 09 · Profile & Inventory */}
        <div
          className={`lg:col-span-5 rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 sticker-card ${
            activeTab === 'loot' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent via-grape to-primary p-[3px] mb-3 sticker-pink">
              <div className="w-full h-full rounded-[21px] bg-surface flex items-center justify-center text-4xl">
                😎
              </div>
            </div>
            <h2 className="font-display text-2xl text-ink">{memberName}</h2>
            <p className="font-pixel text-[10px] text-t-sky tracking-widest mt-1 mb-3">
              {say(`LVL ${level} · ${titleBadge}`, `Iron Den · ${weeklyGoal} days a week`)}
            </p>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-coin text-onbright text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{say('Founding Member', 'Founding member')}</span>
            </span>
          </div>

          {/* 3-stat row */}
          <div className="grid grid-cols-3 gap-2.5 mb-6">
            <div className="rounded-2xl bg-void border border-line/10 p-3 text-center">
              <div className="font-display text-2xl text-t-sky tabular-nums">{streakWeeks}</div>
              <div className="font-pixel text-[9px] text-ink-4 mt-0.5">Streak</div>
            </div>
            <div className="rounded-2xl bg-void border border-line/10 p-3 text-center">
              <div className="font-display text-2xl text-t-accent tabular-nums">
                {totalCheckIns}
              </div>
              <div className="font-pixel text-[9px] text-ink-4 mt-0.5">Check-ins</div>
            </div>
            <div className="rounded-2xl bg-void border border-line/10 p-3 text-center">
              <div className="font-display text-2xl text-t-primary tabular-nums">{bestStreak}</div>
              <div className="font-pixel text-[9px] text-ink-4 mt-0.5">Best</div>
            </div>
          </div>

          {/* Inventory 4-slot grid */}
          <div className="mb-6">
            <h3 className="font-pixel text-[10px] text-ink-4 tracking-wider mb-3">
              {say('Inventory', 'Your merch')}
            </h3>
            <div className="grid grid-cols-4 gap-2.5">
              {rewards.map((item) => (
                <div
                  key={item.id}
                  title={item.name}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-center border transition-all ${
                    item.unlocked
                      ? 'bg-tint border-primary shadow-[0_0_16px_color-mix(in_oklab,var(--c-primary)_20%,transparent)]'
                      : 'bg-void border-line/10 opacity-45'
                  }`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-[10px] font-medium text-ink-3 mt-1 truncate max-w-[90%] first-letter:uppercase">
                    {item.name.split(' ').pop()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="mb-6">
            <h3 className="font-pixel text-[10px] text-ink-4 tracking-wider mb-3">
              Badges
            </h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-void border border-line/12 text-xs font-medium text-ink-2">
                <Award className="w-3.5 h-3.5 text-t-coin" />
                <span>Early bird</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-void border border-line/12 text-xs font-medium text-ink-2">
                <span>🤝</span>
                <span>Brought a friend</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-void border border-line/12 text-xs font-medium text-ink-2">
                <span>🦵</span>
                <span>Leg day loyal</span>
              </span>
            </div>
          </div>

          {/* Invite Referral Button */}
          <button
            type="button"
            onClick={handleCopyReferral}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-void hover:bg-raised border border-sky/50 text-xs font-bold text-t-sky flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-t-accent" />
              <span>Bring a friend to Iron Den</span>
            </span>
            {referralCopied ? (
              <span className="inline-flex items-center gap-1 text-t-primary">
                <Check className="w-3.5 h-3.5" /> Copied
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-ink-3">
                <Copy className="w-3.5 h-3.5" />
                <Share2 className="w-3.5 h-3.5" />
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
