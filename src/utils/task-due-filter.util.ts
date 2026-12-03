import { amsterdamDay } from 'src/utils/amsterdam-day.util';

export type TaskDueFilter = 'LATE' | 'TODAY' | 'TOMORROW' | 'THIS_WEEK' | 'UPCOMING' | 'ALL';

const addDays = (day: string, days: number): string => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

// Deze week loopt van vandaag tot en met zondag; Komende is alles daarna en taken zonder datum.
export const matchesTaskDueFilter = (
  filter: TaskDueFilter,
  dueAt: string | null,
  now: Date,
): boolean => {
  if (filter === 'ALL') return true;
  const today = amsterdamDay(now);
  const sunday = addDays(today, (7 - new Date(`${today}T12:00:00Z`).getUTCDay()) % 7);
  if (dueAt === null) return filter === 'UPCOMING';
  const day = amsterdamDay(dueAt);
  switch (filter) {
    case 'LATE':
      return day < today;
    case 'TODAY':
      return day === today;
    case 'TOMORROW':
      return day === addDays(today, 1);
    case 'THIS_WEEK':
      return day >= today && day <= sunday;
    case 'UPCOMING':
      return day > sunday;
  }
};
