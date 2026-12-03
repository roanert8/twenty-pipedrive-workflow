import type { DealTask } from 'src/types/deal-task';
import type {
  TimelineEntry,
  TimelineKind,
  TimelineMail,
  TimelineNote,
} from 'src/types/deal-timeline';
import { noteMoment } from 'src/utils/note-moment.util';
import { resolveTaskType } from 'src/utils/resolve-task-type.util';

const CALL_RESULT_PREFIX = /^Gebeld:\s*/;
// saveCallResult rondt eerst de beltaak af en maakt daarna meteen de notitie.
const CALL_NOTE_MS_BEFORE_TASK = 5_000;
const CALL_NOTE_MS_AFTER_TASK = 60_000;

const KIND_BY_TYPE: Record<ReturnType<typeof resolveTaskType>, TimelineKind> = {
  BELLEN: 'CALL',
  MEETING: 'MEETING',
  EMAIL: 'EMAIL',
  TAAK: 'TASK',
};

const time = (value: string) => new Date(value).getTime();

export const taskTimelineKind = (task: DealTask): TimelineKind =>
  KIND_BY_TYPE[resolveTaskType(task)];

export const taskNote = (task: DealTask): string | null =>
  task.bodyV2?.markdown?.trim() || null;

// Open taken eerstvolgende eerst, zonder datum achteraan; afgeronde apart.
export const splitDealTasks = (tasks: DealTask[]): { open: DealTask[]; done: DealTask[] } => ({
  open: tasks
    .filter((task) => task.status !== 'DONE')
    .sort((a, b) => {
      if (a.dueAt === b.dueAt) return 0;
      if (a.dueAt === null) return 1;
      if (b.dueAt === null) return -1;
      return time(a.dueAt) - time(b.dueAt);
    }),
  done: tasks.filter((task) => task.status === 'DONE'),
});

// Een belresultaat hoort alleen bij een belmoment als er precies één beltaak vlak ervoor
// is afgerond. Twijfel of later bewerkt: dan blijft het een gewone notitie.
const matchCallNotes = (notes: TimelineNote[], doneTasks: DealTask[]): Map<string, TimelineNote> => {
  const calls = doneTasks.filter((task) => task.updatedAt && taskTimelineKind(task) === 'CALL');
  const matched = new Map<string, TimelineNote>();
  const oldestFirst = notes
    .filter((note) => CALL_RESULT_PREFIX.test(note.title ?? ''))
    .sort((a, b) => time(a.createdAt) - time(b.createdAt));
  for (const note of oldestFirst) {
    const candidates = calls.filter((task) => {
      const distance = time(note.createdAt) - time(task.updatedAt as string);
      return distance >= -CALL_NOTE_MS_BEFORE_TASK && distance <= CALL_NOTE_MS_AFTER_TASK;
    });
    if (candidates.length === 1 && !matched.has(candidates[0].id)) {
      matched.set(candidates[0].id, note);
    }
  }
  return matched;
};

const noteEntry = (note: TimelineNote): TimelineEntry => ({
  id: `note-${note.id}`,
  kind: 'NOTE',
  at: noteMoment(note),
  title: note.title?.trim() || 'Notitie',
  detail: note.body?.trim() || null,
  record: { objectNameSingular: 'note', objectRecordId: note.id },
  noteId: note.id,
  pinned: Boolean(note.vastgepind),
});

const callResultText = (note: TimelineNote) =>
  [(note.title ?? '').replace(CALL_RESULT_PREFIX, '').trim(), note.body?.trim()]
    .filter(Boolean)
    .join('\n');

const taskEntry = (task: DealTask, callNote: TimelineNote | undefined): TimelineEntry => {
  const detail = [callNote ? callResultText(callNote) : null, taskNote(task)]
    .filter(Boolean)
    .join('\n');
  return {
    id: `task-${task.id}`,
    kind: taskTimelineKind(task),
    at: task.updatedAt as string,
    title: task.title,
    detail: detail || null,
    record: { objectNameSingular: 'task', objectRecordId: task.id },
    noteId: callNote?.id ?? null,
    pinned: Boolean(callNote?.vastgepind),
  };
};

const mailEntry = (mail: TimelineMail): TimelineEntry => ({
  id: `mail-${mail.id}`,
  kind: 'EMAIL',
  at: mail.receivedAt,
  title: mail.subject?.trim() || '(geen onderwerp)',
  detail: mail.text?.trim() || null,
  record: null,
  noteId: null,
  pinned: false,
});

const newestFirst = (a: TimelineEntry, b: TimelineEntry) =>
  time(b.at) - time(a.at) || a.id.localeCompare(b.id);

// Fasewissels komen hier bewust niet binnen: de tijdlijn kent alleen acties, mails en notities.
export const buildDealTimeline = (input: {
  notes: TimelineNote[];
  doneTasks: DealTask[];
  mails: TimelineMail[];
}): { pinned: TimelineEntry[]; history: TimelineEntry[] } => {
  const callNotes = matchCallNotes(input.notes, input.doneTasks);
  const attachedNoteIds = new Set([...callNotes.values()].map((note) => note.id));
  const tasks = input.doneTasks
    .filter((task) => task.updatedAt)
    .map((task) => taskEntry(task, callNotes.get(task.id)));
  const pinned = input.notes.filter((note) => note.vastgepind).map(noteEntry).sort(newestFirst);
  const looseNotes = input.notes
    .filter((note) => !note.vastgepind && !attachedNoteIds.has(note.id))
    .map(noteEntry);
  return {
    pinned,
    history: [...looseNotes, ...tasks, ...input.mails.map(mailEntry)].sort(newestFirst),
  };
};

export const setNotePinned = (
  notes: TimelineNote[],
  noteId: string,
  pinned: boolean,
): TimelineNote[] =>
  notes.map((note) => (note.id === noteId ? { ...note, vastgepind: pinned } : note));
