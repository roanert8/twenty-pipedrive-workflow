import { beforeEach, describe, expect, it, vi } from 'vitest';

const rest = vi.hoisted(() => ({ list: vi.fn(), getOne: vi.fn() }));
vi.mock('src/utils/twenty-rest.util', () => ({ twentyRest: () => rest }));

import {
  buildDealTimeline,
  setNotePinned,
  splitDealTasks,
  taskTimelineKind,
} from 'src/front-components/utils/build-deal-timeline.util';
import { clampNoteText } from 'src/front-components/utils/clamp-note-text.util';
import { groupTimelineByDay } from 'src/front-components/utils/group-timeline-by-day.util';
import { loadDealTimeline } from 'src/front-components/utils/load-deal-timeline.util';
import type { DealTask } from 'src/types/deal-task';
import type { TimelineEntry, TimelineNote } from 'src/types/deal-timeline';

const note = (id: string, createdAt: string, extra: Partial<TimelineNote> = {}): TimelineNote => ({
  id,
  title: `Notitie ${id}`,
  createdAt,
  body: null,
  vastgepind: false,
  ...extra,
});

const task = (id: string, extra: Partial<DealTask> = {}): DealTask => ({
  id,
  title: 'Taak',
  status: 'DONE',
  dueAt: null,
  assigneeId: null,
  activiteitType: 'TAAK',
  updatedAt: '2026-11-05T10:00:00Z',
  ...extra,
});

const call = (id: string, updatedAt: string) =>
  task(id, { title: 'Bellen: Jan', activiteitType: 'BELLEN', updatedAt });

const build = (input: Partial<Parameters<typeof buildDealTimeline>[0]>) =>
  buildDealTimeline({ notes: [], doneTasks: [], mails: [], ...input });

describe('buildDealTimeline', () => {
  it('zet alles op één lijn, nieuwste eerst', () => {
    const { history } = build({
      notes: [note('n', '2026-11-03T10:00:00Z')],
      doneTasks: [task('t', { updatedAt: '2026-11-04T10:00:00Z' })],
      mails: [{ id: 'm', subject: null, receivedAt: '2026-11-05T10:00:00Z', text: 'Hoi' }],
    });
    expect(history.map((entry) => entry.id)).toEqual(['mail-m', 'task-t', 'note-n']);
    expect(history[0]).toMatchObject({ kind: 'EMAIL', title: '(geen onderwerp)', detail: 'Hoi' });
  });

  it('toont de body van de taak als notitie bij de actie', () => {
    const { history } = build({
      doneTasks: [
        task('m', { title: 'Meeting: x', activiteitType: 'MEETING', bodyV2: { markdown: ' Verslag ' } }),
      ],
    });
    expect(history[0]).toMatchObject({ kind: 'MEETING', detail: 'Verslag', noteId: null });
  });

  it('hangt een belresultaat aan het belmoment als er precies één past', () => {
    const { history } = build({
      notes: [note('r', '2026-11-05T10:00:03Z', { title: 'Gebeld: Bereikt' })],
      doneTasks: [call('c', '2026-11-05T10:00:00Z')],
    });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ id: 'task-c', kind: 'CALL', detail: 'Bereikt', noteId: 'r' });
  });

  it('laat een belresultaat los als het te laat is of niet eenduidig', () => {
    const late = build({
      notes: [note('r', '2026-11-05T10:05:00Z', { title: 'Gebeld: Bereikt' })],
      doneTasks: [call('c', '2026-11-05T10:00:00Z')],
    });
    expect(late.history.map((entry) => entry.id)).toEqual(['note-r', 'task-c']);
    const unclear = build({
      notes: [note('r', '2026-11-05T10:00:03Z', { title: 'Gebeld: Bereikt' })],
      doneTasks: [call('c', '2026-11-05T10:00:00Z'), call('d', '2026-11-05T10:00:01Z')],
    });
    expect(unclear.history).toHaveLength(3);
  });

  it('haalt vastgepinde notities uit de lijst en zet ze apart, nieuwste eerst', () => {
    const { pinned, history } = build({
      notes: [
        note('a', '2026-11-01T10:00:00Z', { vastgepind: true }),
        note('b', '2026-11-02T10:00:00Z', { vastgepind: true }),
        note('c', '2026-11-03T10:00:00Z'),
      ],
    });
    expect(pinned.map((entry) => entry.id)).toEqual(['note-b', 'note-a']);
    expect(pinned.every((entry) => entry.pinned)).toBe(true);
    expect(history.map((entry) => entry.id)).toEqual(['note-c']);
  });

  it('houdt het belresultaat zichtbaar bij het belmoment als het is vastgepind', () => {
    const { pinned, history } = build({
      notes: [note('r', '2026-11-05T10:00:03Z', { title: 'Gebeld: Bereikt', vastgepind: true })],
      doneTasks: [call('c', '2026-11-05T10:00:00Z')],
    });
    expect(pinned.map((entry) => entry.id)).toEqual(['note-r']);
    expect(history[0]).toMatchObject({ id: 'task-c', pinned: true, detail: 'Bereikt' });
  });

  it('wisselt de pin van één notitie', () => {
    const notes = [note('a', '2026-11-01T10:00:00Z'), note('b', '2026-11-01T10:00:00Z')];
    expect(setNotePinned(notes, 'a', true).map((item) => item.vastgepind)).toEqual([true, false]);
  });
});

describe('loadDealTimeline', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    rest.getOne.mockResolvedValue({ id: 'd', pointOfContactId: null, companyId: null });
    rest.list.mockResolvedValue([]);
  });

  it('haalt geen fasewissels op', async () => {
    await loadDealTimeline('d');
    const paths = rest.list.mock.calls.map(([path]) => path);
    expect(paths).toContain('noteTargets');
    expect(paths).toContain('taskTargets');
    expect(paths).not.toContain('timelineActivities');
  });

  it('leest vastgepind en splitst open en afgeronde taken', async () => {
    rest.list.mockImplementation(async (path: string) => {
      if (path === 'noteTargets') {
        return [
          {
            note: {
              id: 'n',
              title: 'x',
              createdAt: '2026-11-01T10:00:00Z',
              bodyV2: { markdown: 'y' },
              vastgepind: true,
            },
          },
          { note: null },
        ];
      }
      if (path === 'taskTargets') return [{ task: task('a') }, { task: task('b', { status: 'TODO' }) }];
      return [];
    });
    const data = await loadDealTimeline('d');
    expect(data.notes).toEqual([
      { id: 'n', title: 'x', createdAt: '2026-11-01T10:00:00Z', datum: null, body: 'y', vastgepind: true },
    ]);
    expect(data.doneTasks.map((item) => item.id)).toEqual(['a']);
    expect(data.openTasks.map((item) => item.id)).toEqual(['b']);
  });
});

describe('loadDealTimeline met omgezette lead', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    rest.getOne.mockResolvedValue({ id: 'd', pointOfContactId: null, companyId: null });
  });

  const target = (id: string) => ({
    note: { id, title: 'Briefing Jan', createdAt: '2026-11-01T10:00:00Z', bodyV2: { markdown: 'b' } },
  });

  it('leest de notities van de lead mee, zonder dubbele', async () => {
    rest.list.mockImplementation(async (path: string, query: { filter: string }) => {
      if (path === 'leads') return [{ id: 'l' }];
      if (path !== 'noteTargets') return [];
      return query.filter.startsWith('targetLeadId') ? [target('n'), target('m')] : [target('n')];
    });
    const data = await loadDealTimeline('d');
    expect(data.notes.map((item) => item.id)).toEqual(['n', 'm']);
    expect(rest.list).toHaveBeenCalledWith('leads', { filter: 'dealId[eq]:"d"', depth: 0 });
    expect(rest.list).toHaveBeenCalledWith('noteTargets', {
      filter: 'targetLeadId[in]:["l"]',
      depth: 1,
    });
  });

  it('vraagt geen leadnotities op als er geen lead aan de deal hangt', async () => {
    rest.list.mockResolvedValue([]);
    await loadDealTimeline('d');
    const filters = rest.list.mock.calls.map(([, query]) => query.filter);
    expect(filters.some((filter) => filter?.startsWith('targetLeadId'))).toBe(false);
  });
});

describe('splitDealTasks', () => {
  it('zet open taken op datum met taken zonder datum achteraan', () => {
    const { open, done } = splitDealTasks([
      task('geen', { status: 'TODO', dueAt: null }),
      task('later', { status: 'TODO', dueAt: '2026-11-08T09:00:00Z' }),
      task('klaar'),
      task('eerst', { status: 'IN_PROGRESS', dueAt: '2026-11-06T09:00:00Z' }),
    ]);
    expect(open.map((item) => item.id)).toEqual(['eerst', 'later', 'geen']);
    expect(done.map((item) => item.id)).toEqual(['klaar']);
  });

  it('herkent oudere taken zonder soort aan de titel', () => {
    expect(taskTimelineKind(task('x', { title: 'Bellen: Jan', activiteitType: null }))).toBe('CALL');
  });
});

describe('groupTimelineByDay', () => {
  const entry = (id: string, at: string) => ({ id, at }) as TimelineEntry;
  const now = new Date('2026-11-09T12:00:00Z');

  it('maakt koppen Vandaag, Gisteren en een datum en houdt de volgorde aan', () => {
    const days = groupTimelineByDay(
      [
        entry('a', '2026-11-09T08:00:00Z'),
        entry('b', '2026-11-09T07:00:00Z'),
        entry('c', '2026-11-08T10:00:00Z'),
        entry('d', '2026-11-01T10:00:00Z'),
      ],
      now,
    );
    expect(days.map((day) => day.label)).toEqual(['Vandaag', 'Gisteren', '1 nov 2026']);
    expect(days[0].entries.map((item) => item.id)).toEqual(['a', 'b']);
  });

  it('rekent de dag in Nederlandse tijd', () => {
    const days = groupTimelineByDay([entry('a', '2026-11-08T23:30:00Z')], now);
    expect(days[0].label).toBe('Vandaag');
  });
});

describe('clampNoteText', () => {
  it('laat korte tekst staan', () => {
    expect(clampNoteText('Eén regel')).toEqual({ preview: 'Eén regel', isLong: false });
  });

  it('kort af op drie regels', () => {
    expect(clampNoteText('a\nb\nc\nd')).toEqual({ preview: 'a\nb\nc…', isLong: true });
  });

  it('kort lange tekst af op een woordgrens', () => {
    const { preview, isLong } = clampNoteText(`${'woord '.repeat(60)}einde`);
    expect(isLong).toBe(true);
    expect(preview.length).toBeLessThanOrEqual(241);
    expect(preview.endsWith('woord…')).toBe(true);
  });

  it('haalt markdown weg in de voorvertoning', () => {
    expect(clampNoteText('## Kop\n- punt ([bron](https://a.nl))').preview).toBe('Kop\npunt (bron)');
  });
});
