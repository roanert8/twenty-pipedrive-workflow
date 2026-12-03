import { amsterdamDay } from 'src/utils/amsterdam-day.util';

// Aandacht nodig: een open taak is te laat, of de gezondheid is niet Op koers.
export const projectNeedsAttention = (
  gezondheid: string,
  openTaskDueDates: (string | null)[],
  now: Date,
): boolean => {
  if (gezondheid !== 'OP_KOERS') return true;
  const today = amsterdamDay(now);
  return openTaskDueDates.some((due) => due !== null && amsterdamDay(due) < today);
};
