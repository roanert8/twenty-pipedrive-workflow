import type { PlanTarget } from 'src/types/plan-target';
import { twentyRest } from 'src/utils/twenty-rest.util';

// Notitie met eigen datum (terugwerkend of later), gekoppeld aan de deal of lead.
// Mislukt het koppelen, dan wordt de losse notitie opgeruimd.
export const createNote = async (note: {
  target: PlanTarget;
  title: string;
  body: string;
  datum: string;
}): Promise<string> => {
  const rest = twentyRest();
  const body = note.body.trim();
  const created = await rest.create<{ id: string }>('notes', {
    title: note.title,
    datum: note.datum,
    bodyV2: { blocknote: null, markdown: body.replace(/\n+/g, '\n\n') },
  });
  try {
    await rest.create('noteTargets', {
      noteId: created.id,
      ...(note.target.kind === 'deal' ? { targetOpportunityId: note.target.id } : { targetLeadId: note.target.id }),
    });
  } catch (linkError) {
    await rest.softDelete(`notes/${created.id}`).catch(() => undefined);
    throw linkError;
  }
  return created.id;
};
