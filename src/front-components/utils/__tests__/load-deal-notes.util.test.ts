import { describe, expect, it, vi } from 'vitest';

import { loadDealNotes } from 'src/front-components/utils/load-deal-notes.util';
import type { twentyRest } from 'src/utils/twenty-rest.util';

const target = (id: string) => ({
  note: { id, title: 'Briefing', createdAt: '2026-11-01T10:00:00Z', bodyV2: { markdown: 'b' } },
});

describe('loadDealNotes', () => {
  it('voegt de notities van deal en omgezette lead samen, zonder dubbele', async () => {
    const list = vi.fn(async (path: string, query: { filter: string }) => {
      if (path === 'leads') return [{ id: 'l' }];
      return query.filter.startsWith('targetLeadId') ? [target('n'), target('m')] : [target('n')];
    });
    const rest = { list } as unknown as ReturnType<typeof twentyRest>;
    const notes = await loadDealNotes(rest, 'd');
    expect(notes.map((note) => note.id)).toEqual(['n', 'm']);
  });
});
