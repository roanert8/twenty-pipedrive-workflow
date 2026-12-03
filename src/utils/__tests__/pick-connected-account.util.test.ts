import { describe, expect, it } from 'vitest';

import { pickConnectedAccount } from 'src/utils/pick-connected-account.util';

const account = (id: string, overrides = {}) => ({
  id,
  handle: `${id}@voorbeeld.nl`,
  userWorkspaceId: 'ik',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('pickConnectedAccount', () => {
  it('kiest nooit het gedeelde account van een ander', () => {
    const accounts = [account('ander', { userWorkspaceId: 'iemand' }), account('mijn')];
    expect(pickConnectedAccount(accounts, 'ik', 'x@y.example.nl')).toBe('mijn');
  });

  it('laat het eigen e-mailadres voorgaan', () => {
    const accounts = [account('a'), account('b', { handle: 'IK@bedrijf.example.nl' })];
    expect(pickConnectedAccount(accounts, 'ik', 'ik@bedrijf.example.nl')).toBe('b');
  });

  it('kiest anders het oudste, ongeacht de volgorde', () => {
    const accounts = [
      account('nieuw', { createdAt: '2026-06-01T00:00:00.000Z' }),
      account('oud', { createdAt: '2025-01-01T00:00:00.000Z' }),
    ];
    expect(pickConnectedAccount(accounts, 'ik', 'x@y.example.nl')).toBe('oud');
    expect(pickConnectedAccount([...accounts].reverse(), 'ik', 'x@y.example.nl')).toBe('oud');
  });

  it('slaat gearchiveerde en mislukte accounts over', () => {
    const accounts = [
      account('weg', { archivedAt: '2026-02-01' }),
      account('mis', { authFailedAt: '2026-02-01' }),
      account('goed'),
    ];
    expect(pickConnectedAccount(accounts, 'ik', 'x@y.example.nl')).toBe('goed');
  });

  it('geeft een duidelijke fout zonder geschikt account', () => {
    expect(() => pickConnectedAccount([], 'ik', 'x@y.example.nl')).toThrow(/geen eigen gekoppeld account/);
    expect(() =>
      pickConnectedAccount([account('ander', { userWorkspaceId: 'iemand' })], 'ik', 'x@y.example.nl'),
    ).toThrow(/geen eigen gekoppeld account/);
    expect(() =>
      pickConnectedAccount([account('mis', { authFailedAt: '2026-02-01' })], 'ik', 'x@y.example.nl'),
    ).toThrow(/niet meer gekoppeld/);
  });
});
