import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { loadConnectedAccountId } from 'src/front-components/utils/load-connected-account-id.util';
import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';
import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

type NextStep = {
  dealId: string;
  type: string;
  typeLabel: string;
  subject: string;
  day: string;
  time: string;
  assigneeId: string | null;
};

const MEETING_MS = 60 * 60 * 1000;

const atAmsterdamTime = (day: string, time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const nineAm = new Date(amsterdamNineAm(day)).getTime();
  return new Date(nineAm + ((hours - 9) * 60 + minutes) * 60_000).toISOString();
};

// Maakt de taak en koppelt hem aan de deal. Een meeting komt ook in Google Agenda,
// zonder genodigden: er gaat dus nooit iets naar de klant.
export const planNextStep = async (step: NextStep): Promise<{ calendarError: string | null }> => {
  const rest = twentyRest();
  const isMeeting = step.type === 'MEETING';
  const dueAt = isMeeting ? atAmsterdamTime(step.day, step.time) : amsterdamNineAm(step.day);
  const title = `${step.typeLabel}: ${step.subject}`;
  const task = await rest.create<{ id: string }>('tasks', {
    title,
    status: 'TODO',
    dueAt,
    activiteitType: step.type,
    assigneeId: step.assigneeId,
  });
  try {
    await rest.create('taskTargets', { taskId: task.id, targetOpportunityId: step.dealId });
  } catch (linkError) {
    // Geen losse taak laten staan: een nieuwe poging maakt er anders een tweede.
    try {
      await rest.softDelete(`tasks/${task.id}`);
    } catch {
      throw new UserFacingError(
        'De taak is niet aan de deal gekoppeld en kon niet worden opgeruimd. Verwijder de losse taak handmatig.',
      );
    }
    throw linkError;
  }

  if (!isMeeting) return { calendarError: null };
  try {
    const { createCalendarEvent } = await new MetadataApiClient().mutation({
      createCalendarEvent: {
        __args: {
          input: {
            connectedAccountId: await loadConnectedAccountId(),
            title,
            startsAt: dueAt,
            endsAt: new Date(new Date(dueAt).getTime() + MEETING_MS).toISOString(),
            timeZone: 'Europe/Amsterdam',
            sendInvitations: false,
          },
        },
        success: true,
        error: true,
      },
    });
    return { calendarError: createCalendarEvent.success ? null : (createCalendarEvent.error ?? 'Onbekende fout') };
  } catch (error) {
    return { calendarError: error instanceof Error ? error.message : String(error) };
  }
};
