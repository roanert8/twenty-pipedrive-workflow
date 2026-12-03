import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { loadConnectedAccountId } from 'src/front-components/utils/load-connected-account-id.util';

const MEETING_MS = 60 * 60 * 1000;

// Meeting in Google Agenda van de gebruiker, zonder genodigden: er gaat nooit iets naar de klant.
// Geeft de foutmelding terug in plaats van te gooien; de taak zelf staat dan al.
export const createMeetingEvent = async (title: string, startsAt: string): Promise<string | null> => {
  try {
    const { createCalendarEvent } = await new MetadataApiClient().mutation({
      createCalendarEvent: {
        __args: {
          input: {
            connectedAccountId: await loadConnectedAccountId(),
            title,
            startsAt,
            endsAt: new Date(new Date(startsAt).getTime() + MEETING_MS).toISOString(),
            timeZone: 'Europe/Amsterdam',
            sendInvitations: false,
          },
        },
        success: true,
        error: true,
      },
    });
    return createCalendarEvent.success ? null : (createCalendarEvent.error ?? 'Onbekende fout');
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};
