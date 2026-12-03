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
vi.mock('twenty-client-sdk/metadata', () => ({ MetadataApiClient: vi.fn() }));

import { addDealNote } from 'src/front-components/utils/add-deal-note.util';
import { planNextStep } from 'src/front-components/utils/plan-next-step.util';
import { saveCallResult } from 'src/front-components/utils/save-call-result.util';
import type { DealTask } from 'src/types/deal-task';

const task: DealTask = {
  id: 't',
  title: 'Bellen: x',
  status: 'TODO',
  dueAt: null,
  assigneeId: null,
  activiteitType: null,
};
const step = {
  dealId: 'd',
  type: 'BELLEN',
  typeLabel: 'Bellen',
  subject: 'x',
  day: '2026-11-11',
  time: '10:00',
  assigneeId: null,
};

beforeEach(() => {
  vi.resetAllMocks();
  rest.create.mockResolvedValue({ id: 'nieuw' });
  rest.update.mockResolvedValue(undefined);
  rest.softDelete.mockResolvedValue(undefined);
});

const failSecondCreate = () => {
  rest.create.mockResolvedValueOnce({ id: 'nieuw' }).mockRejectedValueOnce(new Error('koppelen mislukt'));
};

describe('planNextStep', () => {
  it('ruimt de taak op als koppelen mislukt', async () => {
    failSecondCreate();
    await expect(planNextStep(step)).rejects.toThrow('koppelen mislukt');
    expect(rest.softDelete).toHaveBeenCalledWith('tasks/nieuw');
  });

  it('meldt het als opruimen ook mislukt', async () => {
    failSecondCreate();
    rest.softDelete.mockRejectedValue(new Error('nee'));
    await expect(planNextStep(step)).rejects.toThrow(/losse taak handmatig/);
  });
});

describe('addDealNote', () => {
  it('ruimt de notitie op als koppelen mislukt', async () => {
    failSecondCreate();
    await expect(addDealNote('d', 'Gebeld: Bereikt')).rejects.toThrow('koppelen mislukt');
    expect(rest.softDelete).toHaveBeenCalledWith('notes/nieuw');
  });
});

describe('saveCallResult', () => {
  it('rondt eerst de taak af en maakt dan de notitie', async () => {
    await saveCallResult('d', 'Bereikt', task);
    expect(rest.update.mock.invocationCallOrder[0]).toBeLessThan(rest.create.mock.invocationCallOrder[0]);
  });

  it('zet de taak terug als de notitie mislukt', async () => {
    rest.create.mockRejectedValue(new Error('kapot'));
    await expect(saveCallResult('d', 'Bereikt', task)).rejects.toThrow('kapot');
    expect(rest.update).toHaveBeenLastCalledWith('tasks/t', { status: 'TODO' });
  });

  it('maakt bij een mislukte taak geen notitie', async () => {
    rest.update.mockRejectedValueOnce(new Error('kapot'));
    await expect(saveCallResult('d', 'Bereikt', task)).rejects.toThrow('kapot');
    expect(rest.create).not.toHaveBeenCalled();
  });
});
