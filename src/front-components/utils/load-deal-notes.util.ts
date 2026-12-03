import type { TimelineNote } from 'src/types/deal-timeline';
import type { twentyRest } from 'src/utils/twenty-rest.util';

type Rest = ReturnType<typeof twentyRest>;
type NoteTarget = {
  note: {
    id: string;
    title: string | null;
    createdAt: string;
    bodyV2: { markdown: string | null } | null;
    vastgepind?: boolean | null;
    datum?: string | null;
  } | null;
};

// De verrijking staat op de lead. Na het omzetten leest de deal die notities mee,
// dus ook een briefing die later nog wordt gemaakt.
const loadLeadNoteTargets = async (rest: Rest, dealId: string): Promise<NoteTarget[]> => {
  const leads = await rest.list<{ id: string }>('leads', {
    filter: `dealId[eq]:"${dealId}"`,
    depth: 0,
  });
  if (leads.length === 0) return [];
  const ids = leads.map((lead) => `"${lead.id}"`).join(',');
  return rest.list<NoteTarget>('noteTargets', { filter: `targetLeadId[in]:[${ids}]`, depth: 1 });
};

export const loadDealNotes = async (rest: Rest, dealId: string): Promise<TimelineNote[]> => {
  const [dealTargets, leadTargets] = await Promise.all([
    rest.list<NoteTarget>('noteTargets', { filter: `targetOpportunityId[eq]:"${dealId}"`, depth: 1 }),
    loadLeadNoteTargets(rest, dealId),
  ]);
  const notes = new Map<string, TimelineNote>();
  for (const { note } of [...dealTargets, ...leadTargets]) {
    if (!note) continue;
    notes.set(note.id, {
      id: note.id,
      title: note.title,
      createdAt: note.createdAt,
      datum: note.datum ?? null,
      body: note.bodyV2?.markdown ?? null,
      vastgepind: note.vastgepind ?? false,
    });
  }
  return [...notes.values()];
};
