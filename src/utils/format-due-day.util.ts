import { amsterdamDay } from 'src/utils/amsterdam-day.util';

const LABEL_FORMAT = new Intl.DateTimeFormat('nl-NL', {
  timeZone: 'Europe/Amsterdam',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

export const formatDueDay = (
  dueAt: string | null,
  now = new Date(),
): { label: string; isLate: boolean; isToday: boolean } => {
  if (dueAt === null) return { label: 'Geen datum', isLate: false, isToday: false };
  const day = amsterdamDay(dueAt);
  const today = amsterdamDay(now);
  if (day === today) return { label: 'Vandaag', isLate: false, isToday: true };
  return { label: LABEL_FORMAT.format(new Date(dueAt)), isLate: day < today, isToday: false };
};
