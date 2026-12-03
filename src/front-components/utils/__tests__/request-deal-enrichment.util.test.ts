import { beforeEach, describe, expect, it, vi } from 'vitest';

const rest = vi.hoisted(() => ({ list: vi.fn(), getOne: vi.fn(), create: vi.fn(), update: vi.fn() }));
vi.mock('src/utils/twenty-rest.util', () => ({ twentyRest: () => rest }));

import { dealEnrichmentNotice } from 'src/front-components/utils/deal-enrichment-notice.util';
import { requestDealEnrichment } from 'src/front-components/utils/request-deal-enrichment.util';

beforeEach(() => {
  vi.resetAllMocks();
  rest.update.mockResolvedValue(undefined);
  rest.create.mockResolvedValue({ id: 'nieuw' });
});

describe('requestDealEnrichment', () => {
  it('volgt een lopende verrijking zonder de vlag opnieuw te zetten', async () => {
    rest.list.mockResolvedValue([{ id: 'lead-1', nietBenaderen: false, verrijkingsstatus: 'BEZIG' }]);
    const counts = await requestDealEnrichment(['deal-1']);
    expect(rest.update).not.toHaveBeenCalled();
    expect(counts.watched).toEqual([{ id: 'lead-1', startVerrijktOp: null }]);
  });

  it('volgt de nieuw gemaakte lead', async () => {
    rest.list.mockResolvedValue([]);
    rest.getOne.mockResolvedValue({ id: 'd', name: 'X', company: null, pointOfContact: null });
    const counts = await requestDealEnrichment(['d']);
    expect(counts.watched).toEqual([{ id: 'nieuw', startVerrijktOp: null }]);
  });

  it('zet de vlag op de gekoppelde lead', async () => {
    rest.list.mockResolvedValue([{ id: 'lead-1', nietBenaderen: false }]);
    const counts = await requestDealEnrichment(['deal-1']);
    expect(rest.list).toHaveBeenCalledWith('leads', { filter: 'dealId[eq]:deal-1', depth: 0 });
    expect(rest.update).toHaveBeenCalledWith('leads/lead-1', { verrijkenGevraagd: true });
    expect(rest.create).not.toHaveBeenCalled();
    expect(counts).toMatchObject({ started: 1, created: 0, skipped: 0, failed: 0 });
  });

  it('maakt zonder lead eerst een gekoppelde lead met de vlag', async () => {
    rest.list.mockResolvedValue([]);
    rest.getOne.mockResolvedValue({
      id: 'deal-2',
      name: 'Voorbeeld Koffers',
      company: { name: 'Voorbeeld Koffers', domainName: { primaryLinkUrl: 'koffers.example.nl' } },
      pointOfContact: null,
    });
    const counts = await requestDealEnrichment(['deal-2']);
    expect(rest.getOne).toHaveBeenCalledWith('opportunities/deal-2', { depth: 1 });
    expect(rest.create).toHaveBeenCalledWith(
      'leads',
      expect.objectContaining({
        bedrijfsnaam: 'Voorbeeld Koffers',
        bedrijfsdomein: 'koffers.example.nl',
        leadstatus: 'OMGEZET',
        dealId: 'deal-2',
        verrijkenGevraagd: true,
      }),
    );
    expect(counts).toMatchObject({ started: 1, created: 1, skipped: 0, failed: 0 });
  });

  it('slaat niet-benaderen over, telt fouten en meldt voortgang', async () => {
    rest.list
      .mockResolvedValueOnce([{ id: 'a', nietBenaderen: true }])
      .mockRejectedValueOnce(new Error('nee'));
    const progress: number[] = [];
    const counts = await requestDealEnrichment(['x', 'y'], async (value) => {
      progress.push(value);
    });
    expect(rest.update).not.toHaveBeenCalled();
    expect(counts).toMatchObject({ started: 0, created: 0, skipped: 1, failed: 1 });
    expect(progress).toEqual([0.5, 1]);
  });
});

describe('dealEnrichmentNotice', () => {
  it('meldt het aantal gestarte deals', () => {
    expect(dealEnrichmentNotice({ started: 3, created: 1, skipped: 0, failed: 0 })).toEqual({
      message: 'Verrijking gestart voor 3 deals',
      variant: 'success',
    });
    expect(dealEnrichmentNotice({ started: 1, created: 0, skipped: 0, failed: 0 }).message).toBe(
      'Verrijking gestart voor 1 deal',
    );
  });

  it('is rood bij een fout en meldt een lege selectie', () => {
    expect(dealEnrichmentNotice({ started: 0, created: 0, skipped: 0, failed: 2 }).variant).toBe('error');
    expect(dealEnrichmentNotice({ started: 0, created: 0, skipped: 0, failed: 0 }).message).toBe(
      'Geen deals geselecteerd',
    );
  });
});
