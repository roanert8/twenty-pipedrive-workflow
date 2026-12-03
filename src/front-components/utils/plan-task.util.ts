import { createMeetingEvent } from 'src/front-components/utils/create-meeting-event.util';
import type { PlanTarget } from 'src/types/plan-target';
import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

export type PlannedTask = {
  target: PlanTarget;
  type: string;
  title: string;
  note: string;
  dueAt: string;
  assigneeId: string | null;
};

// Maakt de taak met soort, notitie en datum en koppelt hem aan de deal of lead.
// Een meeting komt ook in de agenda. Mislukt het koppelen, dan wordt de losse taak opgeruimd.
export const planTask = async (step: PlannedTask): Promise<{ taskId: string; calendarError: string | null }> => {
  const rest = twentyRest();
  const note = step.note.trim();
  const task = await rest.create<{ id: string }>('tasks', {
    title: step.title,
    status: 'TODO',
    dueAt: step.dueAt,
    activiteitType: step.type,
    assigneeId: step.assigneeId,
    ...(note ? { bodyV2: { markdown: note, blocknote: null } } : {}),
  });
  try {
    await rest.create('taskTargets', {
      taskId: task.id,
      ...(step.target.kind === 'deal' ? { targetOpportunityId: step.target.id } : { targetLeadId: step.target.id }),
    });
  } catch (linkError) {
    try {
      await rest.softDelete(`tasks/${task.id}`);
    } catch {
      throw new UserFacingError(
        'De taak is niet gekoppeld en kon niet worden opgeruimd. Verwijder de losse taak handmatig.',
      );
    }
    throw linkError;
  }
  const calendarError = step.type === 'MEETING' ? await createMeetingEvent(step.title, step.dueAt) : null;
  return { taskId: task.id, calendarError };
};
