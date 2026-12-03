import type { LeadNote, LeadOverviewRecord } from 'src/types/lead-overview';
import { twentyRest } from 'src/utils/twenty-rest.util';

type NoteTarget = {
  note: {
    id: string;
    title: string | null;
    createdAt: string;
    datum?: string | null;
    bodyV2: { markdown: string | null } | null;
  } | null;
};

export const loadLeadOverview = async (
  leadId: string,
): Promise<{ lead: LeadOverviewRecord; notes: LeadNote[] }> => {
  const rest = twentyRest();
  const [lead, noteTargets] = await Promise.all([
    rest.getOne<LeadOverviewRecord>(`leads/${leadId}`, { depth: 1 }),
    rest.list<NoteTarget>('noteTargets', { filter: `targetLeadId[eq]:"${leadId}"`, depth: 1 }),
  ]);
  const notes = noteTargets.flatMap<LeadNote>(({ note }) =>
    note
      ? [{ id: note.id, title: note.title, createdAt: note.createdAt, datum: note.datum ?? null, body: note.bodyV2?.markdown ?? null }]
      : [],
  );
  return { lead, notes };
};
