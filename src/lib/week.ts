/* Everything about "this week" lives here, so the streak calendar, the 2/4 count and the day
   labels always agree. The prototype has no real check-ins yet: it pretends the member came on
   Monday and Wednesday, but only once those days have passed. */
const DEMO_DAYS = [0, 2]; // Monday = 0

export const todayIndex = () => (new Date().getDay() + 6) % 7;

export const todayName = () => new Date().toLocaleDateString('en-US', { weekday: 'long' });

/** Time until the weekly points reset (next Monday, midnight): "5D 10H", or "9H" on the last day. */
export const untilReset = () => {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7 - todayIndex());
  const hours = Math.max(1, Math.floor((monday.getTime() - now.getTime()) / 3600000));
  return hours < 24 ? `${hours}H` : `${Math.floor(hours / 24)}D ${hours % 24}H`;
};

/** Check-ins the demo member already has this week, before checking in today. */
export const demoWeekCount = () => DEMO_DAYS.filter((d) => d < todayIndex()).length;

/** The demo member's last visit. On a Monday that is last week's Saturday (-2). */
export const demoLastVisit = () => {
  const today = todayIndex();
  const daysAgo = today - (DEMO_DAYS.filter((d) => d < today).pop() ?? -2);
  return daysAgo === 1 ? 'Yesterday' : `${daysAgo} days ago`;
};

/** Which days (Monday first) to light up for `count` check-ins. Never a day that has not happened yet. */
export const weekTicks = (count: number, checkedInToday: boolean): boolean[] => {
  const today = todayIndex();
  const past = [0, 2, 4, 5, 1, 3].filter((d) => d < today);
  const lit = (checkedInToday ? [today, ...past] : past).slice(0, count);
  return Array.from({ length: 7 }, (_, d) => lit.includes(d));
};
