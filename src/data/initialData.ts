import {
  BroadcastAnnouncement,
  DropOffMember,
  GymChallenge,
  GymMemberRecord,
  HourlyCrowdPoint,
  LeaderboardMember,
  RewardTier,
  WorkoutExercise,
} from '../types/gymloop';

export const INITIAL_EXERCISES: WorkoutExercise[] = [
  {
    id: 'ex-1',
    name: 'Bench press',
    setsReps: '4 × 8',
    weight: '40 kg',
    completed: true,
  },
  {
    id: 'ex-2',
    name: 'Incline DB press',
    setsReps: '3 × 10',
    weight: '14 kg',
    completed: true,
  },
  {
    id: 'ex-3',
    name: 'Shoulder press',
    setsReps: '3 × 10',
    weight: '12 kg',
    completed: false,
    isCurrent: true,
  },
  {
    id: 'ex-4',
    name: 'Cable flys',
    setsReps: '3 × 12',
    completed: false,
  },
  {
    id: 'ex-5',
    name: 'Tricep pushdown',
    setsReps: '3 × 12',
    completed: false,
  },
];

export const INITIAL_HOURLY_CROWD: HourlyCrowdPoint[] = [
  { hourLabel: '6 AM', shortLabel: '6a', count: 50, tier: 'packed' },
  { hourLabel: '7 AM', shortLabel: '7a', count: 56, tier: 'packed' },
  { hourLabel: '8 AM', shortLabel: '8a', count: 52, tier: 'packed' },
  { hourLabel: '9 AM', shortLabel: '9a', count: 33, tier: 'moderate' },
  { hourLabel: '10 AM', shortLabel: '10a', count: 17, tier: 'chill' },
  { hourLabel: '11 AM', shortLabel: '11a', count: 14, tier: 'chill' },
  { hourLabel: '12 PM', shortLabel: '12p', count: 12, tier: 'chill' },
  { hourLabel: '1 PM', shortLabel: '1p', count: 16, tier: 'chill' },
  { hourLabel: '2 PM', shortLabel: 'NOW', count: 23, isNow: true, tier: 'chill' },
  { hourLabel: '3 PM', shortLabel: '3p', count: 20, tier: 'chill' },
  { hourLabel: '4 PM', shortLabel: '4p', count: 28, tier: 'chill' },
  { hourLabel: '5 PM', shortLabel: '5p', count: 41, tier: 'moderate' },
  { hourLabel: '6 PM', shortLabel: '6p', count: 60, tier: 'packed' },
  { hourLabel: '7 PM', shortLabel: '7p', count: 58, tier: 'packed' },
  { hourLabel: '8 PM', shortLabel: '8p', count: 53, tier: 'packed' },
  { hourLabel: '9 PM', shortLabel: '9p', count: 35, tier: 'moderate' },
];

export const INITIAL_LEADERBOARD: LeaderboardMember[] = [
  { id: 'lb-1', name: 'Kabir', avatarEmoji: '🦁', points: 465, quarterPoints: 5390, streakWeeks: 19, isFriend: true },
  { id: 'lb-2', name: 'Riya', avatarEmoji: '🦊', points: 420, quarterPoints: 5010, streakWeeks: 16, isFriend: true },
  { id: 'lb-3', name: 'Aman', avatarEmoji: '🐼', points: 385, quarterPoints: 4580, streakWeeks: 14, isFriend: false },
  { id: 'lb-4', name: 'You', avatarEmoji: '😎', points: 340, quarterPoints: 4180, streakWeeks: 12, isYou: true, isFriend: true },
  { id: 'lb-5', name: 'Sneha', avatarEmoji: '🐯', points: 315, quarterPoints: 3905, streakWeeks: 11, isFriend: true },
  { id: 'lb-6', name: 'Dev', avatarEmoji: '🐸', points: 290, quarterPoints: 3340, streakWeeks: 9, isFriend: false },
  { id: 'lb-7', name: 'Aarav', avatarEmoji: '⚡', points: 265, quarterPoints: 2960, streakWeeks: 8, isFriend: false },
];

export const INITIAL_REWARD_TRACK: RewardTier[] = [
  {
    id: 'rw-1',
    name: 'Keychain',
    icon: '🔑',
    requirementLabel: '6 weeks',
    targetWeeks: 6,
    weeksByGoal: { 4: 6, 3: 8 },
    unlocked: true,
    claimed: true,
    description: 'Iron Den × GymLoop keychain. Never for sale.',
    color: 'green',
  },
  {
    id: 'rw-protein',
    name: 'Protein pack',
    icon: '🥤',
    requirementLabel: '16 weeks',
    targetWeeks: 16,
    weeksByGoal: { 4: 16, 3: 20 },
    unlocked: false,
    description: 'Two 30 g whey protein sachets, free for keeping your streak.',
    color: 'cyan',
  },
  {
    id: 'rw-2',
    name: 'T-shirt',
    icon: '👕',
    requirementLabel: '30 weeks',
    targetWeeks: 30,
    weeksByGoal: { 4: 30, 3: 38 },
    unlocked: false,
    description: 'Iron Den × GymLoop T-shirt with your gym’s name on it. Never for sale.',
    color: 'pink',
  },
  {
    id: 'rw-3',
    name: 'Season hoodie',
    icon: '🧥',
    requirementLabel: '40 weeks',
    targetWeeks: 40,
    weeksByGoal: { 4: 40, 3: 50 },
    unlocked: false,
    description: 'Iron Den × GymLoop hoodie for a full season of showing up. Never for sale.',
    color: 'grape',
  },
  {
    id: 'rw-4',
    name: 'Limited cap',
    icon: '🧢',
    requirementLabel: 'Top 3 every 3 months',
    targetWeeks: 99,
    unlocked: false,
    isTopThree: true,
    description: 'Iron Den × GymLoop cap, for the top 3 on your gym’s board every 3 months.',
    color: 'cyan',
  },
];

export const INITIAL_CHALLENGES: GymChallenge[] = [
  {
    id: 'ch-1',
    title: '1,000 squats this week',
    target: 1000,
    current: 612,
    unit: 'squats',
    xpBonus: 75,
    windowLabel: 'This week',
    active: true,
  },
  {
    id: 'ch-2',
    title: 'Off-peak 2x points',
    target: 120,
    current: 74,
    unit: 'check-ins',
    xpBonus: 100,
    windowLabel: '1–4 PM daily',
    active: false,
  },
];

export const INITIAL_DROP_OFF_ALERTS: DropOffMember[] = [
  {
    id: 'do-1',
    name: 'Rohan M.',
    daysAbsent: 14,
    detail: '14 days · lost 9-wk streak',
    nudged: false,
    streakLost: 9,
  },
  {
    id: 'do-2',
    name: 'Ishita K.',
    daysAbsent: 12,
    detail: '12 days · new member',
    nudged: false,
  },
  {
    id: 'do-3',
    name: 'Varun S.',
    daysAbsent: 11,
    detail: '11 days · was 1 week from T-shirt',
    nudged: false,
  },
  {
    id: 'do-4',
    name: 'Neha J.',
    daysAbsent: 10,
    detail: '10 days · 3-day goal',
    nudged: false,
  },
];

export const INITIAL_MEMBER_ROSTER: GymMemberRecord[] = [
  { id: 'm-1', name: 'Parth P.', level: 14, streakWeeks: 12, weeklyGoal: 4, thisWeekCount: 2, points: 340, status: 'On Streak', lastVisit: 'Today · 10:15 AM' },
  { id: 'm-2', name: 'Kabir S.', level: 18, streakWeeks: 19, weeklyGoal: 4, thisWeekCount: 4, points: 465, status: 'Inside Now', lastVisit: 'Inside now' },
  { id: 'm-3', name: 'Riya V.', level: 16, streakWeeks: 16, weeklyGoal: 4, thisWeekCount: 3, points: 420, status: 'Inside Now', lastVisit: 'Inside now' },
  { id: 'm-4', name: 'Aman T.', level: 15, streakWeeks: 14, weeklyGoal: 4, thisWeekCount: 3, points: 385, status: 'On Streak', lastVisit: 'Yesterday' },
  { id: 'm-5', name: 'Sneha R.', level: 12, streakWeeks: 11, weeklyGoal: 3, thisWeekCount: 2, points: 315, status: 'On Streak', lastVisit: '2 days ago' },
  { id: 'm-6', name: 'Rohan M.', level: 10, streakWeeks: 0, weeklyGoal: 4, thisWeekCount: 0, points: 0, status: 'At Risk', lastVisit: '14 days ago' },
  { id: 'm-7', name: 'Ishita K.', level: 3, streakWeeks: 0, weeklyGoal: 3, thisWeekCount: 0, points: 0, status: 'At Risk', lastVisit: '12 days ago' },
  { id: 'm-8', name: 'Varun S.', level: 17, streakWeeks: 0, weeklyGoal: 4, thisWeekCount: 0, points: 0, status: 'At Risk', lastVisit: '11 days ago' },
  { id: 'm-9', name: 'Neha J.', level: 7, streakWeeks: 0, weeklyGoal: 3, thisWeekCount: 0, points: 0, status: 'At Risk', lastVisit: '10 days ago' },
];

export const INITIAL_BROADCASTS: BroadcastAnnouncement[] = [
  {
    id: 'bc-1',
    title: 'Squat Challenge at 61%',
    message: 'Iron Den hit 612/1,000 community squats. Drop 25 reps today for +75 points.',
    sentAt: 'Today · 11:30 AM',
    audience: 'All 248 active members',
  },
];
