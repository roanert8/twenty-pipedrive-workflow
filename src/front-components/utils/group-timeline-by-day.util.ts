import type { TimelineEntry } from 'src/types/deal-timeline';
import { amsterdamDay } from 'src/utils/amsterdam-day.util';
import { formatNlDate } from 'src/utils/format-nl-date.util';

export type TimelineDay = { key: string; label: string; entries: TimelineEntry[] };

const previousDay = (day: string): string => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
};

// Houdt de volgorde van de invoer aan; elke dag krijgt één kopje.
export const groupTimelineByDay = (entries: TimelineEntry[], now = new Date()): TimelineDay[] => {
  const today = amsterdamDay(now);
  const yesterday = previousDay(today);
  const days: TimelineDay[] = [];
  for (const entry of entries) {
    const key = amsterdamDay(entry.at);
    const last = days[days.length - 1];
    if (last?.key === key) {
      last.entries.push(entry);
    } else {
      const label =
        key === today ? 'Vandaag' : key === yesterday ? 'Gisteren' : formatNlDate(entry.at);
      days.push({ key, label, entries: [entry] });
    }
  }
  return days;
};
