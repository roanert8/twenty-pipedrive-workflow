import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { loadConnectedAccountId } from 'src/front-components/utils/load-connected-account-id.util';
import { plainTextToHtml } from 'src/utils/plain-text-to-html.util';

export const sendDealEmail = async (to: string, subject: string, body: string): Promise<void> => {
  const connectedAccountId = await loadConnectedAccountId();
  const { sendEmail } = await new MetadataApiClient().mutation({
    sendEmail: {
      __args: { input: { connectedAccountId, to, subject, body: plainTextToHtml(body) } },
      success: true,
      error: true,
    },
  });
  if (!sendEmail.success) throw new Error(sendEmail.error ?? 'Versturen mislukt');
};
