import { loadDealMailThreads } from 'src/utils/load-deal-mail-threads.util';
import { noteMoment } from 'src/utils/note-moment.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type HistoryItem = {
  id: string;
  kind: 'NOTE' | 'TASK' | 'MAIL' | 'STAGE';
  at: string;
  title: string;
  detail: string | null;
  recordId: string | null;
};

const STAGE_LABELS: Record<string, string> = {
  NEW: 'Inbound',
  SCREENING: 'Suspect',
  MEETING: 'Meeting',
  PROPOSAL: 'Aanbod',
  CUSTOMER: 'Klant',
};

type Deal = { id: string; pointOfContactId: string | null; companyId: string | null };
type NoteTarget = {
  note: { id: string; title: string; createdAt: string; datum?: string | null; bodyV2: { markdown: string | null } | null } | null;
};
type TaskTarget = {
  task: { id: string; title: string; status: string; updatedAt: string } | null;
};
type Timeline = {
  id: string;
  happensAt: string;
  properties: { diff?: { stage?: { before: string; after: string } } } | null;
};
type Message = { id: string; subject: string | null; receivedAt: string | null };

const stageLabel = (value: string) => STAGE_LABELS[value] ?? value;

const loadMailItems = async (
  rest: ReturnType<typeof twentyRest>,
  deal: Deal,
): Promise<HistoryItem[]> => {
  const threads = (await loadDealMailThreads(rest, [deal])).get(deal.id) ?? new Set<string>();
  if (threads.size === 0) return [];
  const ids = [...threads].slice(0, 80).map((id) => `"${id}"`).join(',');
  const messages = await rest.list<Message>('messages', {
    filter: `messageThreadId[in]:[${ids}]`,
    depth: 0,
  });
  return messages
    .filter((message) => message.receivedAt !== null)
    .map((message) => ({
      id: `mail-${message.id}`,
      kind: 'MAIL' as const,
      at: message.receivedAt as string,
      title: message.subject?.trim() || '(geen onderwerp)',
      detail: null,
      recordId: null,
    }));
};

// Alleen wat er voor de verkoper toe doet: notities, afgeronde taken, mails en fasewissels.
export const loadDealHistory = async (dealId: string): Promise<HistoryItem[]> => {
  const rest = twentyRest();
  const filter = `targetOpportunityId[eq]:"${dealId}"`;
  const [deal, noteTargets, taskTargets, timeline] = await Promise.all([
    rest.getOne<Deal>(`opportunities/${dealId}`, { depth: 0 }),
    rest.list<NoteTarget>('noteTargets', { filter, depth: 1 }),
    rest.list<TaskTarget>('taskTargets', { filter, depth: 1 }),
    rest.list<Timeline>('timelineActivities', { filter, depth: 0 }),
  ]);

  const notes = noteTargets.flatMap<HistoryItem>(({ note }) =>
    note
      ? [{
          id: `note-${note.id}`,
          kind: 'NOTE',
          at: noteMoment(note),
          title: note.title || 'Notitie',
          detail: note.bodyV2?.markdown ?? null,
          recordId: note.id,
        }]
      : [],
  );
  const tasks = taskTargets.flatMap<HistoryItem>(({ task }) =>
    task && task.status === 'DONE'
      ? [{
          id: `task-${task.id}`,
          kind: 'TASK',
          at: task.updatedAt,
          title: task.title,
          detail: null,
          recordId: task.id,
        }]
      : [],
  );
  const stages = timeline.flatMap<HistoryItem>((item) => {
    const stage = item.properties?.diff?.stage;
    return stage
      ? [{
          id: `stage-${item.id}`,
          kind: 'STAGE',
          at: item.happensAt,
          title: `Fase: ${stageLabel(stage.before)} naar ${stageLabel(stage.after)}`,
          detail: null,
          recordId: null,
        }]
      : [];
  });
  const mails = await loadMailItems(rest, deal);

  return [...notes, ...tasks, ...stages, ...mails].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
};
