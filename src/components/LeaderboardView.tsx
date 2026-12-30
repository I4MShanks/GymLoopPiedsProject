import React, { useState } from 'react';
import { Crown, Plus, Swords } from 'lucide-react';
import { GymChallenge, LeaderboardMember, LeaderboardScope } from '../types/gymloop';
import { useSay } from '../lib/theme';
import { untilReset } from '../lib/week';

interface LeaderboardViewProps {
  members: LeaderboardMember[];
  challenges: GymChallenge[];
  onContributeChallenge: (challengeId: string, amount: number) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  members,
  challenges,
  onContributeChallenge,
}) => {
  const say = useSay();
  const [scope, setScope] = useState<LeaderboardScope>('This week');

  const filtered = members
    .filter((m) => (scope === 'Friends' ? m.isFriend || m.isYou : true))
    .slice()
    .sort((a, b) =>
      scope === '3 months' ? b.quarterPoints - a.quarterPoints : b.points - a.points
    );

  const top3 = filtered.slice(0, 3);
  const rest = filtered.slice(3);

  const first = top3[0];
  const second = top3[1];
  const third = top3[2];

  const getScore = (m: LeaderboardMember) => (scope === '3 months' ? m.quarterPoints : m.points);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Scope Filter */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] text-t-sky tracking-wider block mb-2">
            {say('RESETS IN', 'Resets in')} {untilReset()}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-ink tracking-tight">
            Iron Den leaderboard 🏆
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-surface border border-line/12">
          {(['This week', '3 months', 'Friends'] as LeaderboardScope[]).map((tab) => {
            const active = scope === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setScope(tab)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-onbright'
                    : 'text-ink-3 hover:text-ink'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Podium & Ranked List */}
        <div className="card-board lg:col-span-7 rounded-3xl bg-surface border border-line/12 p-6 sm:p-7 sticker-card">
          {/* Podium */}
          <div className="grid grid-cols-3 gap-3 items-end pt-4 pb-6 mb-5 border-b border-line/10">
            {/* #2 */}
            {second ? (
              <div className="flex flex-col items-center">
                <div className="text-3xl mb-1">{second.avatarEmoji}</div>
                <span className="text-xs font-semibold text-ink mb-2 truncate max-w-full">
                  {second.name}
                </span>
                <div className="w-full h-24 rounded-t-2xl bg-grape flex flex-col items-center justify-center p-2">
                  <span className="font-display text-2xl text-white tabular-nums">2</span>
                  <span className="font-mono text-[11px] text-white tabular-nums">
                    {getScore(second)} {say('pts', 'points')}
                  </span>
                </div>
              </div>
            ) : (
              <div />
            )}

            {/* #1 */}
            {first ? (
              <div className="flex flex-col items-center">
                <Crown className="w-6 h-6 text-t-coin fill-coin mb-1" />
                <div className="text-4xl mb-1">{first.avatarEmoji}</div>
                <span className="text-xs font-bold text-t-coin mb-2 truncate max-w-full">
                  {first.name}
                </span>
                <div className="w-full h-32 rounded-t-2xl bg-coin text-onbright flex flex-col items-center justify-center p-2 shadow-[0_0_24px_color-mix(in_oklab,var(--c-coin)_30%,transparent)]">
                  <span className="font-display text-3xl tabular-nums">1</span>
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {getScore(first)} {say('pts', 'points')}
                  </span>
                </div>
              </div>
            ) : (
              <div />
            )}

            {/* #3 */}
            {third ? (
              <div className="flex flex-col items-center">
                <div className="text-3xl mb-1">{third.avatarEmoji}</div>
                <span className="text-xs font-semibold text-ink mb-2 truncate max-w-full">
                  {third.name}
                </span>
                <div className="w-full h-20 rounded-t-2xl bg-accent flex flex-col items-center justify-center p-2">
                  <span className="font-display text-2xl text-white tabular-nums">3</span>
                  <span className="font-mono text-[11px] text-white tabular-nums">
                    {getScore(third)} {say('pts', 'points')}
                  </span>
                </div>
              </div>
            ) : (
              <div />
            )}
          </div>

          {/* Ranked Rows */}
          <div className="space-y-2.5">
            {rest.map((member, index) => {
              const rank = index + 4;
              return (
                <div
                  key={member.id}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl flex items-center justify-between gap-3 border ${
                    member.isYou
                      ? 'bg-primary/12 border-primary shadow-[0_0_18px_color-mix(in_oklab,var(--c-primary)_16%,transparent)]'
                      : 'bg-base border-line/8'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-display text-sm text-ink-4 w-5 tabular-nums">
                      {rank}
                    </span>
                    <span className="text-xl shrink-0">{member.avatarEmoji}</span>
                    <span
                      className={`text-sm font-bold truncate ${
                        member.isYou ? 'text-t-primary' : 'text-ink'
                      }`}
                    >
                      {member.name}
                    </span>
                    <span className="text-[11px] text-ink-4 hidden sm:inline tabular-nums">
                      · {member.streakWeeks}{say('w', '-week')} streak
                    </span>
                  </div>

                  <span
                    className={`font-display text-[1rem] tabular-nums ${
                      member.isYou ? 'text-t-primary' : 'text-ink'
                    }`}
                  >
                    {getScore(member)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Gym Challenges */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-surface border border-line/12 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Swords className="w-5 h-5 text-t-accent" />
              <h2 className="font-display text-lg text-ink">{say('Gym Challenges', 'Gym challenges')}</h2>
            </div>

            <div className="space-y-4">
              {challenges
                .filter((c) => c.active)
                .map((challenge) => {
                  const pct = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
                  const stepAmount = challenge.unit === 'squats' ? 25 : 1;
                  return (
                    <div
                      key={challenge.id}
                      className="rounded-2xl bg-void border border-accent/45 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-ink">{challenge.title}</p>
                          <p className="text-xs text-ink-4 mt-0.5">
                            {challenge.windowLabel} · +{challenge.xpBonus} {say('PTS reward', 'points')}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-bold text-t-accent tabular-nums">
                          {challenge.current}/{challenge.target}
                        </span>
                      </div>

                      <div className="h-2.5 rounded-full bg-surface overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent to-coin transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onContributeChallenge(challenge.id, stepAmount)}
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-accent hover:bg-accent-hi text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>
                          {say('Log +', 'Add ')}{stepAmount} {challenge.unit}
                        </span>
                      </button>
                    </div>
                  );
                })}
            </div>

            <p className="text-xs text-ink-4 mt-4 leading-relaxed">
              Every 3 months, the top 3 {say('unlock the exclusive', 'earn the')} <strong className="text-t-sky">Limited cap 🧢</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
