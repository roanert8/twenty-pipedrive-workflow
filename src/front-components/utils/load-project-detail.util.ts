import type { HistoryItem } from 'src/front-components/utils/load-deal-history.util';
import { noteMoment } from 'src/utils/note-moment.util';
import type { FieldOption } from 'src/front-components/utils/load-field-options.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type ProjectTask = { id: string; title: string; status: string; dueAt: string | null; updatedAt: string };

export type ProjectDetail = {
  id: string;
  name: string;
  status: string;
  gezondheid: string;
  streefdatum: string | null;
  volgendeStap: string | null;
  wachtOp: string | null;
  bedrijf: { id: string; name: string } | null;
  contactpersoon: { id: string; name: { firstName: string; lastName: string } } | null;
  deal: { id: string; name: string } | null;
};

type TaskTarget = { task: ProjectTask | null };
type NoteTarget = {
  note: { id: string; title: string; createdAt: string; datum?: string | null; bodyV2: { markdown: string | null } | null } | null;
};
type Timeline = {
  id: string;
  happensAt: string;
  properties: { diff?: { status?: { before: string; after: string } } } | null;
};

export const loadProjectDetail = async (
  projectId: string,
  stages: FieldOption[],
): Promise<{ project: ProjectDetail; tasks: ProjectTask[]; history: HistoryItem[] }> => {
  const rest = twentyRest();
  const filter = `targetProjectId[eq]:"${projectId}"`;
  const [project, taskTargets, noteTargets, timeline] = await Promise.all([
    rest.getOne<ProjectDetail>(`projects/${projectId}`, { depth: 1 }),
    rest.list<TaskTarget>('taskTargets', { filter, depth: 1 }),
    rest.list<NoteTarget>('noteTargets', { filter, depth: 1 }),
    rest.list<Timeline>('timelineActivities', { filter, depth: 0 }),
  ]);
  const stageLabel = (value: string) =>
    stages.find((option) => option.value === value)?.label ?? value;
  const tasks = taskTargets.flatMap(({ task }) => (task ? [task] : []));

  const history: HistoryItem[] = [
    ...noteTargets.flatMap<HistoryItem>(({ note }) =>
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
    ),
    ...tasks
      .filter((task) => task.status === 'DONE')
      .map<HistoryItem>((task) => ({
        id: `task-${task.id}`,
        kind: 'TASK',
        at: task.updatedAt,
        title: task.title,
        detail: null,
        recordId: task.id,
      })),
    ...timeline.flatMap<HistoryItem>((item) => {
      const change = item.properties?.diff?.status;
      return change
        ? [{
            id: `stage-${item.id}`,
            kind: 'STAGE',
            at: item.happensAt,
            title: `Fase: ${stageLabel(change.before)} naar ${stageLabel(change.after)}`,
            detail: null,
            recordId: null,
          }]
        : [];
    }),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return { project, tasks, history };
};
