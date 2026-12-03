import type { DealInfo } from 'src/front-components/utils/load-deal-timeline.util';
import type { TimelineMail } from 'src/types/deal-timeline';
import { twentyRest } from 'src/utils/twenty-rest.util';

type ThreadTarget = { messageThreadId: string };
type Message = {
  id: string;
  subject: string | null;
  receivedAt: string | null;
  text: string | null;
  messageThreadId?: string | null;
};

const MAX_THREADS = 80;

// Mailthreads op de deal, de contactpersoon of het bedrijf. De server filtert, zodat niet
// alle threadkoppelingen van de werkruimte binnenkomen.
const threadFilter = (deal: Pick<DealInfo, 'id' | 'pointOfContactId' | 'companyId'>) => {
  const parts = [`targetOpportunityId[eq]:"${deal.id}"`];
  if (deal.pointOfContactId) parts.push(`targetPersonId[eq]:"${deal.pointOfContactId}"`);
  if (deal.companyId) parts.push(`targetCompanyId[eq]:"${deal.companyId}"`);
  return `or(${parts.join(',')})`;
};

export const loadDealMails = async (
  deal: Pick<DealInfo, 'id' | 'pointOfContactId' | 'companyId'>,
): Promise<TimelineMail[]> => {
  const rest = twentyRest();
  const targets = await rest.list<ThreadTarget>('messageThreadTargets', {
    filter: threadFilter(deal),
    depth: 0,
  });
  const threads = new Set(targets.map((target) => target.messageThreadId));
  if (threads.size === 0) return [];
  const ids = [...threads].slice(0, MAX_THREADS).map((id) => `"${id}"`).join(',');
  const messages = await rest.list<Message>('messages', {
    filter: `messageThreadId[in]:[${ids}]`,
    depth: 0,
  });
  // Afzender per bericht (voor "Kopieer afzender" in het menu); mislukt dit, dan zonder afzender.
  const messageIds = messages.slice(0, 200).map((message) => `"${message.id}"`).join(',');
  const senders = new Map<string, string>();
  if (messageIds) {
    const participants = await rest
      .list<{ messageId: string; role: string; handle: string | null }>('messageParticipants', {
        filter: `and(messageId[in]:[${messageIds}],role[eq]:FROM)`,
        depth: 0,
      })
      .catch(() => []);
    for (const participant of participants) {
      if (participant.handle) senders.set(participant.messageId, participant.handle);
    }
  }
  return messages.flatMap((message) =>
    message.receivedAt
      ? [
          {
            id: message.id,
            subject: message.subject,
            receivedAt: message.receivedAt,
            text: message.text,
            from: senders.get(message.id) ?? null,
            threadId: message.messageThreadId ?? null,
          },
        ]
      : [],
  );
};

