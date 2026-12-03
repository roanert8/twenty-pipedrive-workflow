import type { DealTask } from 'src/types/deal-task';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type Activity = DealTask & {
  dealId: string | null;
  dealName: string | null;
  projectId: string | null;
  projectName: string | null;
  contactName: string | null;
  phone: string | null;
};

type Phones = { primaryPhoneNumber: string | null; primaryPhoneCallingCode: string | null } | null;
type Name = { firstName: string; lastName: string } | null;
type Person = { id: string; name: Name; phones: Phones };
type Target = {
  taskId: string;
  targetOpportunity: { id: string; name: string; pointOfContactId: string | null } | null;
  targetPerson: Person | null;
  targetProject: { id: string; name: string } | null;
};

const formatPhone = (phones: Phones) =>
  phones?.primaryPhoneNumber
    ? `${phones.primaryPhoneCallingCode ?? ''}${phones.primaryPhoneNumber}`
    : null;

const formatName = (name: Name) =>
  name ? `${name.firstName} ${name.lastName}`.trim() || null : null;

const byDueDate = (a: DealTask, b: DealTask) => {
  if (a.dueAt === b.dueAt) return 0;
  if (a.dueAt === null) return 1;
  if (b.dueAt === null) return -1;
  return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
};

const DONE_WINDOW_DAYS = 30;
const TARGET_CHUNK = 80;

const byMostRecentlyUpdated = (a: DealTask, b: DealTask) =>
  new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime();

// Open taken op oudste vervaldatum, afgeronde taken met de nieuwste bovenaan.
export const loadActivities = async (): Promise<{ open: Activity[]; done: Activity[] }> => {
  const rest = twentyRest();
  const doneSince = new Date(Date.now() - DONE_WINDOW_DAYS * 86_400_000).toISOString();
  const [openTasks, doneTasks] = await Promise.all([
    rest.list<DealTask>('tasks', { filter: 'status[neq]:DONE', depth: 0 }),
    rest.list<DealTask>('tasks', {
      filter: `status[eq]:DONE,updatedAt[gte]:"${doneSince}"`,
      depth: 0,
    }),
  ]);
  const tasks = [...openTasks, ...doneTasks];
  const taskIds = tasks.map((task) => task.id);
  const targetChunks = await Promise.all(
    Array.from({ length: Math.ceil(taskIds.length / TARGET_CHUNK) }, (_, index) =>
      rest.list<Target>('taskTargets', {
        filter: `taskId[in]:[${taskIds
          .slice(index * TARGET_CHUNK, (index + 1) * TARGET_CHUNK)
          .map((id) => `"${id}"`)
          .join(',')}]`,
        depth: 1,
      }),
    ),
  );
  const targets = targetChunks.flat();

  const contactIds = [
    ...new Set(targets.flatMap((target) => target.targetOpportunity?.pointOfContactId ?? [])),
  ];
  const people = contactIds.length
    ? await rest.list<Person>('people', {
        filter: `id[in]:[${contactIds.map((id) => `"${id}"`).join(',')}]`,
        depth: 0,
      })
    : [];
  const personById = new Map(people.map((person) => [person.id, person]));

  const activities: Activity[] = tasks
    .map((task) => {
      const taskTargets = targets.filter((target) => target.taskId === task.id);
      const deal = taskTargets.find((target) => target.targetOpportunity)?.targetOpportunity ?? null;
      const project = taskTargets.find((target) => target.targetProject)?.targetProject ?? null;
      const person =
        (deal?.pointOfContactId && personById.get(deal.pointOfContactId)) ||
        taskTargets.find((target) => target.targetPerson)?.targetPerson ||
        null;
      return {
        ...task,
        dealId: deal?.id ?? null,
        dealName: deal?.name ?? null,
        projectId: project?.id ?? null,
        projectName: project?.name ?? null,
        contactName: formatName(person ? person.name : null),
        phone: formatPhone(person ? person.phones : null),
      };
    });
  return {
    open: activities.filter((item) => item.status !== 'DONE').sort(byDueDate),
    done: activities.filter((item) => item.status === 'DONE').sort(byMostRecentlyUpdated),
  };
};
