import { useCallback, useEffect, useRef, useState } from 'react';
import { defineFrontComponent, PageLayoutType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { enqueueSnackbar, useSelectedRecordIds } from 'twenty-sdk/front-component';
import { IconPin, IconPinnedOff } from 'twenty-ui/icon';
import { Button, Checkbox } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { DEAL_FOCUS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { AppContextMenu } from 'src/front-components/components/app-context-menu';
import { CollapsibleSection } from 'src/front-components/components/collapsible-section';
import { DueDateEditor } from 'src/front-components/components/due-date-editor';
import { IconAction } from 'src/front-components/components/icon-action';
import { PlanStepBox, type StepDraft } from 'src/front-components/components/plan-step-box';
import { SkeletonRows } from 'src/front-components/components/skeleton-rows';
import { StageBar } from 'src/front-components/components/stage-bar';
import { TimelineRow } from 'src/front-components/components/timeline-row';
import {
  buildDealTimeline,
  setNotePinned,
  taskNote,
  taskTimelineKind,
} from 'src/front-components/utils/build-deal-timeline.util';
import { createNote } from 'src/front-components/utils/create-note.util';
import { groupTimelineByDay } from 'src/front-components/utils/group-timeline-by-day.util';
import { jsonCache } from 'src/front-components/utils/json-cache.util';
import { loadDealMails } from 'src/front-components/utils/load-deal-mails.util';
import {
  type DealTimelineData,
  loadDealTimeline,
} from 'src/front-components/utils/load-deal-timeline.util';
import { openRecordInSidePanel } from 'src/front-components/utils/open-record-in-side-panel.util';
import { pickLeadBriefing } from 'src/front-components/utils/pick-lead-briefing.util';
import { planTask } from 'src/front-components/utils/plan-task.util';
import { useSectionState } from 'src/front-components/utils/use-section-state.util';
import type { ContextMenuItem } from 'src/types/context-menu-item';
import type { DealTask } from 'src/types/deal-task';
import type { TimelineEntry } from 'src/types/deal-timeline';
import { formatDueDay } from 'src/utils/format-due-day.util';
import { formatNlDate } from 'src/utils/format-nl-date.util';
import { nextDueAt } from 'src/utils/next-due-at.util';
import { shiftDue } from 'src/utils/shift-due.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

const REFRESH_MS = 30_000;
const PAGE_SIZE = 15;

type PlanPrompt = { key: number; type: string | null; title?: string };

const DealFocus = () => {
  const theme = useTheme();
  const dealId = useSelectedRecordIds()[0];
  // Laatste stand uit de cache staat er direct; daarna wordt vers geladen (stale-while-revalidate).
  const [data, setData] = useState<DealTimelineData | null>(() =>
    dealId ? jsonCache.read<DealTimelineData>(`focus:${dealId}`) : null,
  );
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const sections = useSectionState('deal-focus');
  // Welk rechtermuisklikmenu open is: een regel, een segmentkop of de achtergrond.
  const [menu, setMenu] = useState<string | null>(null);
  const [editingDue, setEditingDue] = useState<string | null>(null);
  const [editingNoteDate, setEditingNoteDate] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  // De planbox opent opnieuw met een voorstel (nieuwe key = nieuwe box).
  const [planPrompt, setPlanPrompt] = useState<PlanPrompt>({ key: 0, type: null });
  // Een lading die al liep tijdens een wijziging mag die wijziging niet terugdraaien.
  const generation = useRef(0);

  const load = useCallback(async () => {
    if (!dealId) return;
    const started = generation.current;
    try {
      const core = await loadDealTimeline(dealId);
      if (started !== generation.current) return;
      // Taken en notities eerst; de mails van de vorige keer blijven staan tot de nieuwe er zijn.
      setData((current) => ({ ...core, mails: current?.deal.id === dealId ? current.mails : [] }));
      setError(false);
      const mails = await loadDealMails(core.deal);
      if (started !== generation.current) return;
      setData({ ...core, mails });
      jsonCache.write(`focus:${dealId}`, { ...core, mails });
    } catch {
      if (started === generation.current) setError(true);
    }
  }, [dealId]);

  // volgendeTaak (dealkaart) meteen bijwerken na plannen, afvinken, verwijderen of een nieuwe datum;
  // n8n doet hetzelfde elk kwartier. Alleen schrijven als het verschilt.
  const lastWrittenDue = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!dealId || !data || wantedDue === syncedDue || lastWrittenDue.current === wantedDue) return;
    lastWrittenDue.current = wantedDue;
    twentyRest()
      .update(`opportunities/${dealId}`, { volgendeTaak: wantedDue })
      .catch(() => {
        lastWrittenDue.current = undefined;
      });
  });

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  // Optimistisch bijwerken, op de achtergrond opslaan; bij een fout melding en verse lading.
  const optimistic = async (
    change: (current: DealTimelineData) => DealTimelineData,
    save: () => Promise<unknown>,
    messages: { ok?: string; fail: string },
  ) => {
    generation.current += 1;
    setData((current) => (current ? change(current) : current));
    try {
      await save();
      if (messages.ok) await enqueueSnackbar({ message: messages.ok, variant: 'success' });
    } catch {
      await enqueueSnackbar({ message: messages.fail, variant: 'error' });
    } finally {
      generation.current += 1;
    }
    await load();
  };

  const complete = (task: DealTask) => {
    setPlanPrompt((current) => ({ key: current.key + 1, type: 'BELLEN' }));
    return optimistic(
      (current) => ({ ...current, openTasks: current.openTasks.filter((item) => item.id !== task.id) }),
      () => twentyRest().update(`tasks/${task.id}`, { status: 'DONE' }),
      { fail: 'Afvinken is niet gelukt' },
    );
  };

  const reopen = (taskId: string) =>
    optimistic(
      (current) => {
        const task = current.doneTasks.find((item) => item.id === taskId);
        return task
          ? {
              ...current,
              doneTasks: current.doneTasks.filter((item) => item.id !== taskId),
              openTasks: [...current.openTasks, { ...task, status: 'TODO' }],
            }
          : current;
      },
      () => twentyRest().update(`tasks/${taskId}`, { status: 'TODO' }),
      { ok: 'Taak heropend', fail: 'Heropenen is niet gelukt' },
    );

  const saveDue = (task: DealTask, dueAt: string) => {
    setEditingDue(null);
    return optimistic(
      (current) => ({
        ...current,
        openTasks: current.openTasks.map((item) => (item.id === task.id ? { ...item, dueAt } : item)),
      }),
      () => twentyRest().update(`tasks/${task.id}`, { dueAt }),
      { ok: 'Datum gewijzigd', fail: 'Datum wijzigen is niet gelukt' },
    );
  };

  const saveNoteDate = (noteId: string, datum: string) => {
    setEditingNoteDate(null);
    return optimistic(
      (current) => ({
        ...current,
        notes: current.notes.map((item) => (item.id === noteId ? { ...item, datum } : item)),
      }),
      () => twentyRest().update(`notes/${noteId}`, { datum }),
      { ok: 'Datum van de notitie gewijzigd', fail: 'Datum wijzigen is niet gelukt' },
    );
  };

  const togglePin = (noteId: string, pinned: boolean) =>
    optimistic(
      (current) => ({ ...current, notes: setNotePinned(current.notes, noteId, pinned) }),
      () => twentyRest().update(`notes/${noteId}`, { vastgepind: pinned }),
      { fail: pinned ? 'Vastpinnen is niet gelukt' : 'Losmaken is niet gelukt' },
    );

  // Zachte verwijdering: het record staat daarna in de prullenbak van Twenty.
  const removeRecord = (record: NonNullable<TimelineEntry['record']>) => {
    const isNote = record.objectNameSingular === 'note';
    const id = record.objectRecordId;
    return optimistic(
      (current) => ({
        ...current,
        notes: current.notes.filter((item) => item.id !== id),
        openTasks: current.openTasks.filter((item) => item.id !== id),
        doneTasks: current.doneTasks.filter((item) => item.id !== id),
      }),
      () => twentyRest().softDelete(`${isNote ? 'notes' : 'tasks'}/${id}`),
      { ok: isNote ? 'Notitie verwijderd' : 'Taak verwijderd', fail: 'Verwijderen is niet gelukt' },
    );
  };

  // Optimistisch: een taak staat meteen onder Gepland, een notitie meteen op haar datum in de tijdlijn.
  const planStep = (draft: StepDraft) => {
    if (!dealId) return;
    const tempId = `nieuw-${Date.now()}`;
    if (draft.type === 'NOTITIE') {
      return optimistic(
        (current) => ({
          ...current,
          notes: [
            {
              id: tempId,
              title: draft.title,
              createdAt: new Date().toISOString(),
              datum: draft.dueAt,
              body: draft.note.trim() || null,
              vastgepind: false,
            },
            ...current.notes,
          ],
        }),
        () =>
          createNote({ target: { kind: 'deal', id: dealId }, title: draft.title, body: draft.note, datum: draft.dueAt }),
        { ok: 'Notitie opgeslagen', fail: 'Notitie opslaan is niet gelukt' },
      );
    }
    return optimistic(
      (current) => ({
        ...current,
        openTasks: [
          ...current.openTasks,
          {
            id: tempId,
            title: draft.title,
            status: 'TODO',
            dueAt: draft.dueAt,
            assigneeId: null,
            activiteitType: draft.type,
            bodyV2: draft.note.trim() ? { markdown: draft.note.trim() } : null,
          },
        ].sort((a, b) => (a.dueAt ?? '9').localeCompare(b.dueAt ?? '9')),
      }),
      async () => {
        const { calendarError } = await planTask({
          target: { kind: 'deal', id: dealId },
          type: draft.type,
          title: draft.title,
          note: draft.note,
          dueAt: draft.dueAt,
          assigneeId: data?.deal.ownerId ?? null,
        });
        if (calendarError !== null) {
          await enqueueSnackbar({
            message: 'Ingepland, maar niet in de agenda gezet',
            variant: 'warning',
            detailedMessage: calendarError,
          });
        }
      },
      { fail: 'Inplannen is niet gelukt' },
    );
  };

  const prompt = (type: string, title?: string) =>
    setPlanPrompt((current) => ({ key: current.key + 1, type, title }));

  const toggleExpanded = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const deal = data?.deal ?? null;
  const person = deal?.pointOfContact;
  const fullName = person ? `${person.name.firstName} ${person.name.lastName}`.trim() : '';
  const subject = fullName || deal?.name || 'deal';
  const openTasks = data?.openTasks ?? [];
  const syncedDue = data?.deal.volgendeTaak ?? null;
  const wantedDue = data ? nextDueAt(openTasks) : null;
  const { otherNotes } = pickLeadBriefing(data?.notes ?? []);
  const { pinned, history } = buildDealTimeline({
    notes: otherNotes,
    doneTasks: data?.doneTasks ?? [],
    mails: data?.mails ?? [],
  });
  const days = groupTimelineByDay(history.slice(0, visible));

  const muted = { color: theme.font.color.secondary };
  const listStyle = { display: 'flex', flexDirection: 'column' as const, gap: theme.spacing[2] };
  const blockStyle = { display: 'flex', flexDirection: 'column' as const, gap: theme.spacing[2] };

  // Korte menu's: hooguit vier of vijf regels, de belangrijkste bovenaan, Verwijderen gescheiden onderaan.
  const planItems = (): ContextMenuItem[] => [
    { label: 'Notitie toevoegen', onSelect: () => prompt('NOTITIE') },
    { label: 'Taak plannen', onSelect: () => prompt('TAAK') },
  ];

  const entryItems = (entry: TimelineEntry): ContextMenuItem[] => {
    const record = entry.record;
    if (entry.kind === 'EMAIL') {
      const mail = data?.mails.find((item) => `mail-${item.id}` === entry.id);
      const threadId = mail?.threadId;
      return [
        { label: 'Taak plannen n.a.v. deze mail', onSelect: () => prompt('TAAK', `Opvolgen: ${entry.title}`) },
        ...(threadId
          ? [{ label: 'Openen', onSelect: () => openRecordInSidePanel({ objectNameSingular: 'messageThread', objectRecordId: threadId }) }]
          : []),
      ];
    }
    if (entry.kind === 'NOTE' && entry.noteId) {
      const noteId = entry.noteId;
      return [
        { label: entry.pinned ? 'Losmaken' : 'Vastpinnen', onSelect: () => togglePin(noteId, !entry.pinned) },
        { label: 'Datum wijzigen…', onSelect: () => setEditingNoteDate(noteId) },
        ...(record ? [{ label: 'Verwijderen', onSelect: () => removeRecord(record), isDanger: true, isSeparated: true }] : []),
      ];
    }
    // Afgeronde taak of belmoment: alleen heropenen of verwijderen is zinvol.
    if (!record) return [];
    return [
      { label: 'Heropenen', onSelect: () => reopen(record.objectRecordId) },
      { label: 'Verwijderen', onSelect: () => removeRecord(record), isDanger: true, isSeparated: true },
    ];
  };

  const taskItems = (task: DealTask): ContextMenuItem[] => {
    const record = { objectNameSingular: 'task', objectRecordId: task.id };
    const remove = { label: 'Verwijderen', onSelect: () => removeRecord(record), isDanger: true, isSeparated: true };
    if (taskTimelineKind(task) === 'MEETING') {
      return [{ label: 'Verplaatsen…', onSelect: () => setEditingDue(task.id) }, remove];
    }
    return [
      { label: 'Afvinken', onSelect: () => complete(task) },
      { label: 'Morgen', onSelect: () => saveDue(task, shiftDue('morgen', task.dueAt)) },
      { label: 'Volgende week', onSelect: () => saveDue(task, shiftDue('volgende-week', task.dueAt)) },
      { label: 'Datum wijzigen…', onSelect: () => setEditingDue(task.id) },
      remove,
    ];
  };

  // Zonder zinvolle opties geen menu (het browsermenu blijft dan ook weg).
  const menuFor = (key: string, items: () => ContextMenuItem[]) => {
    if (menu !== key) return undefined;
    const list = items();
    return list.length > 0 ? <AppContextMenu items={list} onClose={() => setMenu(null)} /> : undefined;
  };

  const pinAction = (entry: TimelineEntry) => {
    const noteId = entry.noteId;
    if (!noteId) return undefined;
    return (
      <IconAction
        label={entry.pinned ? 'Losmaken' : 'Vastpinnen'}
        icon={entry.pinned ? <IconPinnedOff size={16} /> : <IconPin size={16} />}
        onClick={() => togglePin(noteId, !entry.pinned)}
      />
    );
  };

  const renderEntry = (entry: TimelineEntry, isCompact = false) => {
    const isNote = entry.kind === 'NOTE' && entry.noteId !== null;
    const noteId = entry.noteId;
    const key = `row:${entry.id}`;
    return (
      <TimelineRow
        key={entry.id}
        kind={entry.kind}
        title={entry.title}
        detail={entry.detail}
        isCompact={isCompact}
        isExpanded={expanded.has(entry.id)}
        onToggleExpand={() => toggleExpanded(entry.id)}
        meta={isNote ? formatNlDate(entry.at) : undefined}
        onMetaClick={isNote && noteId ? () => setEditingNoteDate(noteId) : undefined}
        metaEditor={
          isNote && noteId && editingNoteDate === noteId ? (
            <DueDateEditor
              dueAt={entry.at}
              onSave={(datum) => saveNoteDate(noteId, datum)}
              onCancel={() => setEditingNoteDate(null)}
            />
          ) : undefined
        }
        onOpenMenu={() => setMenu(key)}
        menu={menuFor(key, () => entryItems(entry))}
        actions={pinAction(entry)}
      />
    );
  };

  const tones = {
    pinned: theme.color.orange2,
    planned: theme.color.blue2,
    history: theme.color.gray2,
  };

  return (
    <div
      data-app-contextmenu=""
      // Het menu sluit bij een klik of scroll ergens anders in het widget.
      onClick={() => setMenu(null)}
      onWheel={() => setMenu(null)}
      // Rechtermuisklik op de lege ruimte: nieuwe notitie of stap.
      onContextMenu={(event) => {
        event.preventDefault();
        setMenu('bg');
      }}
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[4],
        padding: theme.spacing[3],
        position: 'relative',
        width: '100%',
      }}
    >
      {menuFor('bg', () => planItems())}
      {dealId && <StageBar dealId={dealId} />}

      <PlanStepBox
        key={planPrompt.key}
        subject={subject}
        initialType={planPrompt.type}
        initialTitle={planPrompt.title}
        onPlan={planStep}
      />

      {error && <Text style={muted}>De tijdlijn kon niet worden geladen.</Text>}

      {pinned.length > 0 && (
        <CollapsibleSection
          title="Vastgepind"
          summary={sections.isOpen('vastgepind') ? undefined : pinned.length}
          isOpen={sections.isOpen('vastgepind')}
          onToggle={() => sections.toggle('vastgepind')}
          tone={tones.pinned}
          onOpenMenu={() => setMenu('head:vastgepind')}
          menu={menuFor('head:vastgepind', planItems)}
        >
          <div style={listStyle}>{pinned.map((entry) => renderEntry(entry, true))}</div>
        </CollapsibleSection>
      )}

      <CollapsibleSection
        title="Gepland"
        summary={sections.isOpen('gepland') ? undefined : openTasks.length}
        isOpen={sections.isOpen('gepland')}
        onToggle={() => sections.toggle('gepland')}
        tone={tones.planned}
        onOpenMenu={() => setMenu('head:gepland')}
        menu={menuFor('head:gepland', planItems)}
      >
        {data !== null && openTasks.length === 0 && <Text style={muted}>Geen open taken.</Text>}
        {data === null && !error && <SkeletonRows count={1} />}
        <div style={listStyle}>
          {openTasks.map((task) => {
            const due = formatDueDay(task.dueAt);
            const id = `open-${task.id}`;
            const key = `task:${task.id}`;
            return (
              <TimelineRow
                key={id}
                kind={taskTimelineKind(task)}
                title={task.title}
                detail={taskNote(task)}
                onOpenMenu={() => setMenu(key)}
                menu={menuFor(key, () => taskItems(task))}
                onMetaClick={() => setEditingDue(task.id)}
                metaEditor={
                  editingDue === task.id ? (
                    <DueDateEditor
                      dueAt={task.dueAt}
                      onSave={(dueAt) => saveDue(task, dueAt)}
                      onCancel={() => setEditingDue(null)}
                    />
                  ) : undefined
                }
                meta={due.label}
                isMetaLate={due.isLate}
                isExpanded={expanded.has(id)}
                onToggleExpand={() => toggleExpanded(id)}
                actions={
                  <Checkbox
                    aria-label={`${task.title} afvinken`}
                    title={`${task.title} afvinken`}
                    checked={false}
                    onCheckedChange={() => complete(task)}
                  />
                }
              />
            );
          })}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        title="Geschiedenis"
        summary={sections.isOpen('geschiedenis') ? undefined : history.length}
        isOpen={sections.isOpen('geschiedenis')}
        onToggle={() => sections.toggle('geschiedenis')}
        tone={tones.history}
        onOpenMenu={() => setMenu('head:geschiedenis')}
        menu={menuFor('head:geschiedenis', planItems)}
      >
        {data === null && !error && <SkeletonRows count={2} />}
        {data !== null && history.length === 0 && (
          <Text style={muted}>Nog geen geschiedenis.</Text>
        )}
        {days.map((day) => (
          <div key={day.key} style={blockStyle}>
            <Text style={{ ...muted, fontSize: theme.font.size.sm }}>{day.label}</Text>
            <div style={listStyle}>{day.entries.map((entry) => renderEntry(entry))}</div>
          </div>
        ))}
        {history.length > visible && (
          <div>
            <Button
              size="sm"
              variant="ghost"
              color="neutral"
              onClick={() => setVisible((current) => current + PAGE_SIZE)}
            >
              Meer tonen
            </Button>
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: DEAL_FOCUS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-focus',
  description: 'Fasebalk, planbox en één tijdlijn met vastgepinde notities, gepland en geschiedenis.',
  component: DealFocus,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [STANDARD_OBJECT.opportunity.universalIdentifier],
  },
});
