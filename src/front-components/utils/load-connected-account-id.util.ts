import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { pickConnectedAccount } from 'src/utils/pick-connected-account.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

// Het eigen gekoppelde account van de ingelogde gebruiker verstuurt mails en maakt agenda-items.
export const loadConnectedAccountId = async (): Promise<string> => {
  const { myConnectedAccounts, currentUser } = await new MetadataApiClient().query({
    myConnectedAccounts: {
      id: true,
      handle: true,
      userWorkspaceId: true,
      createdAt: true,
      archivedAt: true,
      authFailedAt: true,
    },
    currentUser: { email: true, currentUserWorkspace: { id: true } },
  });
  const userWorkspaceId = currentUser?.currentUserWorkspace?.id;
  if (!userWorkspaceId) {
    throw new UserFacingError('De ingelogde gebruiker kon niet worden bepaald. Vernieuw de pagina.');
  }
  return pickConnectedAccount(myConnectedAccounts ?? [], userWorkspaceId, currentUser.email ?? '');
};
