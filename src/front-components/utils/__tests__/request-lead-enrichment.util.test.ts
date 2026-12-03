import { beforeEach, describe, expect, it, vi } from 'vitest';

const rest = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock('src/utils/twenty-rest.util', () => ({ twentyRest: () => rest }));

import { enrichmentNotice } from 'src/front-components/utils/enrichment-notice.util';
import { requestLeadEnrichment } from 'src/front-components/utils/request-lead-enrichment.util';

const lead = (id: string, nietBenaderen: boolean | null = false) => ({ id, nietBenaderen });

beforeEach(() => {
  vi.resetAllMocks();
  rest.update.mockResolvedValue(undefined);
});

describe('requestLeadEnrichment', () => {
  it('start geen tweede verrijking maar volgt de lopende', async () => {
    const counts = await requestLeadEnrichment([
      { id: 'a', nietBenaderen: false, verrijkingsstatus: 'BEZIG', verrijktOp: 't1' },
      { id: 'b', nietBenaderen: false, verrijkenGevraagd: true },
    ]);
    expect(rest.update).not.toHaveBeenCalled();
    expect(counts.watched).toEqual([
      { id: 'a', startVerrijktOp: 't1' },
      { id: 'b', startVerrijktOp: null },
    ]);
  });

  it('zet de vlag op elke lead en telt ze', async () => {
    const counts = await requestLeadEnrichment([lead('a'), lead('b', null)]);
    expect(rest.update).toHaveBeenCalledTimes(2);
    expect(rest.update).toHaveBeenCalledWith('leads/a', { verrijkenGevraagd: true });
    expect(rest.update).toHaveBeenCalledWith('leads/b', { verrijkenGevraagd: true });
    expect(counts).toMatchObject({ requested: 2, skipped: 0, failed: 0 });
  });

  it('slaat leads met nietBenaderen over zonder schrijfactie', async () => {
    const counts = await requestLeadEnrichment([lead('a', true), lead('b')]);
    expect(rest.update).toHaveBeenCalledTimes(1);
    expect(rest.update).toHaveBeenCalledWith('leads/b', { verrijkenGevraagd: true });
    expect(counts).toMatchObject({ requested: 1, skipped: 1, failed: 0 });
  });

  it('telt een fout en gaat door met de volgende lead', async () => {
    rest.update.mockRejectedValueOnce(new Error('nee'));
    const counts = await requestLeadEnrichment([lead('a'), lead('b'), lead('c', true)]);
    expect(rest.update).toHaveBeenCalledTimes(2);
    expect(counts).toMatchObject({ requested: 1, skipped: 1, failed: 1 });
  });

  it('meldt de voortgang per lead', async () => {
    const progress: number[] = [];
    await requestLeadEnrichment([lead('a'), lead('b', true)], async (value) => {
      progress.push(value);
    });
    expect(progress).toEqual([0.5, 1]);
  });
});

describe('enrichmentNotice', () => {
  it('noemt aangevraagd en overgeslagen', () => {
    expect(enrichmentNotice({ requested: 3, skipped: 1, failed: 0 })).toEqual({
      message: '3 leads aangevraagd, 1 overgeslagen (niet benaderen)',
      variant: 'success',
    });
  });

  it('gebruikt enkelvoud bij één lead', () => {
    expect(enrichmentNotice({ requested: 1, skipped: 0, failed: 0 }).message).toBe(
      '1 lead aangevraagd, 0 overgeslagen (niet benaderen)',
    );
  });

  it('is rood zodra iets mislukt', () => {
    expect(enrichmentNotice({ requested: 1, skipped: 2, failed: 3 })).toEqual({
      message: '1 lead aangevraagd, 2 overgeslagen (niet benaderen), 3 mislukt. Probeer het opnieuw.',
      variant: 'error',
    });
  });

  it('is geen succes als alles is overgeslagen', () => {
    expect(enrichmentNotice({ requested: 0, skipped: 2, failed: 0 }).variant).toBe('info');
  });

  it('meldt een lege selectie', () => {
    expect(enrichmentNotice({ requested: 0, skipped: 0, failed: 0 })).toEqual({
      message: 'Geen leads geselecteerd',
      variant: 'info',
    });
  });
});
