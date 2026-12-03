import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';
import { nextWorkday } from 'src/utils/next-workday.util';

// Standaardmoment voor een nieuwe stap: de volgende werkdag, 09:00 (meeting 10:00) Nederlandse tijd.
export const defaultStepMoment = (type: string, now = new Date()): string => {
  const nine = new Date(amsterdamNineAm(nextWorkday(now)));
  return new Date(nine.getTime() + (type === 'MEETING' ? 3_600_000 : 0)).toISOString();
};
