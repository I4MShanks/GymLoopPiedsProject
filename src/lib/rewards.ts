import { RewardTier } from '../types/gymloop';

/** Goal weeks needed to earn back a lost streak: 20% of the longest streak, no freezes. */
export const weeksToRestore = (longestStreak: number) => Math.max(1, Math.ceil(longestStreak * 0.2));

/** A season is personal: it starts the day the member joins. */
export const SEASON_WEEKS = 52;

/** Works out each reward's target and status from the member's weekly goal and streak. */
export const buildRewardTrack = (tiers: RewardTier[], weeklyGoal: 3 | 4, streakWeeks: number): RewardTier[] =>
  tiers.map((tier) => {
    if (!tier.weeksByGoal) return tier;
    const targetWeeks = tier.weeksByGoal[weeklyGoal];
    return {
      ...tier,
      targetWeeks,
      unlocked: streakWeeks >= targetWeeks,
      requirementLabel: `${targetWeeks} weeks`,
    };
  });
