import { splitDealTasks } from 'src/front-components/utils/build-deal-timeline.util';
import { loadDealNotes } from 'src/front-components/utils/load-deal-notes.util';
import type { DealTask } from 'src/types/deal-task';
import type { TimelineMail, TimelineNote } from 'src/types/deal-timeline';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type DealInfo = {
  id: string;
  name: string;
  ownerId: string | null;
  pointOfContactId: string | null;
  companyId: string | null;
  volgendeTaak?: string | null;
  company: { name: string } | null;
  pointOfContact: {
    name: { firstName: string; lastName: string };
    emails: { primaryEmail: string | null } | null;
    phones: { primaryPhoneNumber: string | null; primaryPhoneCallingCode: string | null } | null;
  } | null;
};

export type DealTimelineData = {
  deal: DealInfo;
  openTasks: DealTask[];
  doneTasks: DealTask[];
  notes: TimelineNote[];
  mails: TimelineMail[];
};

type TaskTarget = { task: DealTask | null };
// Deal, notities en taken parallel; de mails komen los daarna (loadDealMails), zodat de rest al staat.
export const loadDealTimeline = async (dealId: string): Promise<Omit<DealTimelineData, 'mails'>> => {
  const rest = twentyRest();
  const filter = `targetOpportunityId[eq]:"${dealId}"`;
  const [deal, notes, taskTargets] = await Promise.all([
    rest.getOne<DealInfo>(`opportunities/${dealId}`, { depth: 1 }),
    loadDealNotes(rest, dealId),
    rest.list<TaskTarget>('taskTargets', { filter, depth: 1 }),
  ]);
  const { open, done } = splitDealTasks(
    taskTargets.flatMap(({ task }) => (task ? [task] : [])),
  );
  return { deal, openTasks: open, doneTasks: done, notes };
};
