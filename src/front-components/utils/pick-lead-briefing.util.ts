import type { LeadNote } from 'src/types/lead-overview';
import { noteMoment } from 'src/utils/note-moment.util';

const isBriefing = (note: LeadNote) => (note.title ?? '').trimStart().startsWith('Briefing');

const time = (note: LeadNote) => new Date(noteMoment(note)).getTime() || 0;

// De nieuwste briefing apart; overige notities zonder oudere briefings (die staan in de tijdlijn).
export const pickLeadBriefing = <T extends LeadNote>(
  notes: T[],
): { briefing: T | null; otherNotes: T[] } => {
  const newestFirst = [...notes].sort((a, b) => time(b) - time(a));
  const briefing = newestFirst.find(isBriefing) ?? null;
  return { briefing, otherNotes: newestFirst.filter((note) => !isBriefing(note)) };
};
