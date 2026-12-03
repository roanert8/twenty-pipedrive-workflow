import { beforeEach, describe, expect, it, vi } from 'vitest';

const rest = vi.hoisted(() => ({
  list: vi.fn(),
  getOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
  restore: vi.fn(),
}));
vi.mock('src/utils/twenty-rest.util', () => ({ twentyRest: () => rest }));

import { markDealWon } from 'src/front-components/utils/mark-deal-won.util';

const DEAL = '11111111-1111-4111-8111-111111111111';
const deal = { id: DEAL, name: 'TEST', uitkomst: 'OPEN', companyId: null, pointOfContactId: null };

describe('markDealWon', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    rest.getOne.mockResolvedValue(deal);
    rest.list.mockResolvedValue([]);
    rest.create.mockResolvedValue({ id: 'nieuw' });
    rest.update.mockResolvedValue(undefined);
  });

  it('maakt het project en zet daarna pas de uitkomst', async () => {
    await expect(markDealWon(DEAL)).resolves.toEqual({ projectOutcome: 'created' });
    expect(rest.update).toHaveBeenCalledWith(`opportunities/${DEAL}`, { uitkomst: 'GEWONNEN' });
    expect(rest.create.mock.invocationCallOrder[0]).toBeLessThan(rest.update.mock.invocationCallOrder[0]);
  });

  it('laat de uitkomst staan als het project mislukt', async () => {
    rest.create.mockRejectedValue(new Error('kapot'));
    await expect(markDealWon(DEAL)).rejects.toThrow('kapot');
    expect(rest.update).not.toHaveBeenCalled();
  });

  it('herstelt een project uit de prullenbak en maakt er geen tweede', async () => {
    rest.create.mockRejectedValue(new Error('duplicate'));
    rest.list.mockImplementation(async (_: string, query: { filter: string }) =>
      query.filter.includes('deletedAt[is]:NOT_NULL') ? [{ id: 'oud' }] : [],
    );
    await expect(markDealWon(DEAL)).resolves.toEqual({ projectOutcome: 'restored' });
    expect(rest.restore).toHaveBeenCalledTimes(1);
    expect(rest.create).toHaveBeenCalledTimes(1);
    expect(rest.update).toHaveBeenCalledWith(`opportunities/${DEAL}`, { uitkomst: 'GEWONNEN' });
  });

  it('meldt een conflict als het id bezet is door een los project', async () => {
    rest.create.mockRejectedValue(new Error('duplicate'));
    rest.list.mockImplementation(async (_: string, query: { filter: string }) =>
      query.filter.startsWith('id[eq]') ? [{ id: 'los' }] : [],
    );
    await expect(markDealWon(DEAL)).rejects.toThrow(/niet aan deze deal gekoppeld/);
    expect(rest.update).not.toHaveBeenCalled();
  });

  it('doet niets dubbel als het project er al is', async () => {
    rest.list.mockResolvedValue([{ id: 'bestaand' }]);
    await expect(markDealWon(DEAL)).resolves.toEqual({ projectOutcome: 'existing' });
    expect(rest.create).not.toHaveBeenCalled();
  });

  it('meldt het als de uitkomst daarna niet lukt', async () => {
    rest.update.mockRejectedValue(new Error('kapot'));
    await expect(markDealWon(DEAL)).rejects.toThrow(/nog niet op Gewonnen/);
  });
});
