import { amsterdamDay } from 'src/utils/amsterdam-day.util';
import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';

const DAY_MS = 86_400_000;

// Snelle datumacties uit het menu. Morgen: morgen op dezelfde kloktijd (zonder datum 09:00).
// Volgende week: zeven dagen later dan nu gepland (zonder datum: over een week, 09:00).
export const shiftDue = (kind: 'morgen' | 'volgende-week', dueAt: string | null, now = new Date()): string => {
  const current = dueAt ? new Date(dueAt) : null;
  if (kind === 'volgende-week') {
    return current
      ? new Date(current.getTime() + 7 * DAY_MS).toISOString()
      : amsterdamNineAm(amsterdamDay(new Date(now.getTime() + 7 * DAY_MS)));
  }
  const tomorrow = amsterdamDay(new Date(now.getTime() + DAY_MS));
  const nine = new Date(amsterdamNineAm(tomorrow)).getTime();
  if (!current) return new Date(nine).toISOString();
  // Kloktijd van de huidige afspraak behouden: verschil met 09:00 op die eigen dag.
  const offset = current.getTime() - new Date(amsterdamNineAm(amsterdamDay(current))).getTime();
  return new Date(nine + offset).toISOString();
};
