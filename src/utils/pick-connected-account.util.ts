import { UserFacingError } from 'src/utils/user-facing-error.util';

export type ConnectedAccountCandidate = {
  id: string;
  handle: string;
  userWorkspaceId: string;
  createdAt: string;
  archivedAt?: string | null;
  authFailedAt?: string | null;
};

const RECONNECT_HINT = 'Koppel het opnieuw via Instellingen > Accounts.';

// Kiest het account van de ingelogde gebruiker. Gedeelde accounts van anderen tellen
// niet mee; bij meer eigen accounts gaat het account op eigen e-mailadres voor,
// daarna het oudste, zodat de keuze altijd hetzelfde uitvalt.
export const pickConnectedAccount = (
  accounts: ConnectedAccountCandidate[],
  userWorkspaceId: string,
  email: string,
): string => {
  const own = accounts.filter(
    (account) => account.userWorkspaceId === userWorkspaceId && !account.archivedAt,
  );
  if (own.length === 0) {
    throw new UserFacingError(`Je hebt nog geen eigen gekoppeld account. ${RECONNECT_HINT}`);
  }

  const usable = own.filter((account) => !account.authFailedAt);
  if (usable.length === 0) {
    throw new UserFacingError(`Je account ${own[0].handle} is niet meer gekoppeld. ${RECONNECT_HINT}`);
  }

  const isOwnAddress = (account: ConnectedAccountCandidate) =>
    Number(account.handle.toLowerCase() === email.toLowerCase());

  const [chosen] = [...usable].sort(
    (a, b) =>
      isOwnAddress(b) - isOwnAddress(a) ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
  return chosen.id;
};
