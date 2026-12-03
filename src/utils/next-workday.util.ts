import { amsterdamDay } from 'src/utils/amsterdam-day.util';

const DAY_MS = 86_400_000;

// De eerstvolgende werkdag na vandaag, als 'YYYY-MM-DD'.
export const nextWorkday = (now = new Date()): string => {
  let cursor = new Date(now.getTime() + DAY_MS);
  while ([0, 6].includes(new Date(`${amsterdamDay(cursor)}T12:00:00Z`).getUTCDay())) {
    cursor = new Date(cursor.getTime() + DAY_MS);
  }
  return amsterdamDay(cursor);
};
