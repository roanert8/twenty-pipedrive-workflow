import { useEffect, useState } from 'react';
import { defineFrontComponent, PageLayoutType } from 'twenty-sdk/define';
import { enqueueSnackbar, useSelectedRecordIds } from 'twenty-sdk/front-component';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import {
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  LEAD_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';
import { AppContextMenu } from 'src/front-components/components/app-context-menu';
import { CollapsibleSection } from 'src/front-components/components/collapsible-section';
import { DueDateEditor } from 'src/front-components/components/due-date-editor';
import { OverviewRows } from 'src/front-components/components/overview-rows';
import { PlanStepBox, type StepDraft } from 'src/front-components/components/plan-step-box';
import { SkeletonRows } from 'src/front-components/components/skeleton-rows';
import { TimelineRow } from 'src/front-components/components/timeline-row';
import { buildCompanyRows } from 'src/front-components/utils/build-lead-overview-rows.util';
import { createNote } from 'src/front-components/utils/create-note.util';
import { loadLeadOverview } from 'src/front-components/utils/load-lead-overview.util';
import { pickLeadBriefing } from 'src/front-components/utils/pick-lead-briefing.util';
import { planTask } from 'src/front-components/utils/plan-task.util';
import { resolveLeadCompany } from 'src/front-components/utils/resolve-lead-company.util';
import { useSectionState } from 'src/front-components/utils/use-section-state.util';
import type { ContextMenuItem } from 'src/types/context-menu-item';
import { formatNlDate } from 'src/utils/format-nl-date.util';
import { noteMoment } from 'src/utils/note-moment.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

// Let op: geen template-literals in JSX-attributen. De Twenty-CLI leest dit bestand als .ts om de export
// te vinden; met een template-literal in JSX mist hij die en bouwt hij dit onderdeel stilzwijgend niet mee.
const REFRESH_MS = 30_000;

type Overview = Awaited<ReturnType<typeof loadLeadOverview>>;
type PlanPrompt = { key: number; type: string | null; title?: string };

const LeadOverview = () => {
  const theme = useTheme();
  const leadId = useSelectedRecordIds()[0];
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const sections = useSectionState('lead-focus');
  const [menu, setMenu] = useState<string | null>(null);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [planPrompt, setPlanPrompt] = useState<PlanPrompt>({ key: 0, type: null });

  const prompt = (type: string, title?: string) =>
    setPlanPrompt((current) => ({ key: current.key + 1, type, title }));

  const refresh = () => setReload((current) => current + 1);

  // Optimistisch bijwerken; bij een fout een melding en de verse stand.
  const optimistic = async (change: (current: Overview) => Overview, save: () => Promise<unknown>, messages: { ok?: string; fail: string }) => {
    setOverview((current) => (current ? change(current) : current));
    try {
      await save();
      if (messages.ok) await enqueueSnackbar({ message: messages.ok, variant: 'success' });
    } catch {
      await enqueueSnackbar({ message: messages.fail, variant: 'error' });
    }
    refresh();
  };

  const planStep = (draft: StepDraft) => {
    if (!leadId) return;
    setPlanPrompt((current) => ({ key: current.key + 1, type: null }));
    if (draft.type === 'NOTITIE') {
      return optimistic(
        (current) => ({
          ...current,
          notes: [
            {
              id: `nieuw-${Date.now()}`,
              title: draft.title,
              createdAt: new Date().toISOString(),
              datum: draft.dueAt,
              body: draft.note.trim() || null,
            },
            ...current.notes,
          ],
        }),
        () => createNote({ target: { kind: 'lead', id: leadId }, title: draft.title, body: draft.note, datum: draft.dueAt }),
        { ok: 'Notitie opgeslagen', fail: 'Notitie opslaan is niet gelukt' },
      );
    }
    return optimistic(
      (current) => current,
      async () => {
        const { calendarError } = await planTask({
          target: { kind: 'lead', id: leadId },
          type: draft.type,
          title: draft.title,
          note: draft.note,
          dueAt: draft.dueAt,
          assigneeId: null,
        });
        if (calendarError) throw new Error(calendarError);
      },
      { ok: 'Ingepland', fail: 'Inplannen is niet gelukt (of niet in de agenda gezet)' },
    );
  };

  const saveDate = (noteId: string, datum: string) => {
    setEditingDate(null);
    return optimistic(
      (current) => ({
        ...current,
        notes: current.notes.map((note) => (note.id === noteId ? { ...note, datum } : note)),
      }),
      () => twentyRest().update(`notes/${noteId}`, { datum }),
      { ok: 'Datum van de notitie gewijzigd', fail: 'Datum wijzigen is niet gelukt' },
    );
  };

  // Zachte verwijdering: de notitie staat daarna in de prullenbak van Twenty.
  const removeNote = (noteId: string) =>
    optimistic(
      (current) => ({ ...current, notes: current.notes.filter((note) => note.id !== noteId) }),
      () => twentyRest().softDelete(`notes/${noteId}`),
      { ok: 'Notitie verwijderd', fail: 'Verwijderen is niet gelukt' },
    );

  const toggleExpanded = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  useEffect(() => {
    if (!leadId) return;
    let active = true;
    const load = () =>
      loadLeadOverview(leadId)
        .then((loaded) => {
          if (!active) return;
          setOverview(loaded);
          setError(false);
        })
        .catch(() => {
          if (active) setError(true);
        });
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [leadId, reload]);

  const muted = { color: theme.font.color.secondary };
  const lead = overview?.lead ?? null;
  const { otherNotes } = pickLeadBriefing(overview?.notes ?? []);
  // Bedrijfsgegevens live uit het gekoppelde bedrijf: adres, algemeen nummer en e-mail, KVK.
  const companyView = lead ? resolveLeadCompany(lead) : null;
  const companyRows = companyView ? buildCompanyRows(companyView) : [];

  // Korte menu's, Verwijderen gescheiden onderaan.
  const planItems: ContextMenuItem[] = [
    { label: 'Notitie toevoegen', onSelect: () => prompt('NOTITIE') },
    { label: 'Taak plannen', onSelect: () => prompt('TAAK') },
  ];

  const noteItems = (note: { id: string }): ContextMenuItem[] => [
    { label: 'Datum wijzigen…', onSelect: () => setEditingDate(note.id) },
    { label: 'Verwijderen', onSelect: () => removeNote(note.id), isDanger: true, isSeparated: true },
  ];

  const menuFor = (key: string, items: () => ContextMenuItem[]) =>
    menu === key ? <AppContextMenu items={items()} onClose={() => setMenu(null)} /> : undefined;

  return (
    <div
      data-app-contextmenu=""
      // Het menu sluit bij een klik of scroll ergens anders in het widget.
      onClick={() => setMenu(null)}
      onWheel={() => setMenu(null)}
      onContextMenu={(event) => {
        event.preventDefault();
        setMenu('bg');
      }}
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[6],
        padding: theme.spacing[3],
        position: 'relative',
        width: '100%',
      }}
    >
      {menuFor('bg', () => planItems)}
      {error && <Text style={muted}>Het overzicht kon niet worden geladen.</Text>}
      {!error && !lead && <SkeletonRows count={2} />}
      {lead && (
        <>
          <PlanStepBox
            key={planPrompt.key}
            subject={`${lead.naam?.firstName ?? ''} ${lead.naam?.lastName ?? ''}`.trim() || (lead.bedrijfsnaam ?? '')}
            initialType={planPrompt.type}
            initialTitle={planPrompt.title}
            onPlan={planStep}
          />
          {companyRows.length > 0 && (
            <CollapsibleSection
              title="Bedrijf"
              isOpen={sections.isOpen('bedrijf')}
              onToggle={() => sections.toggle('bedrijf')}
              tone={theme.color.gray2}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
                <OverviewRows rows={companyRows} />
              </div>
            </CollapsibleSection>
          )}
          {otherNotes.length === 0 && <Text style={muted}>Geen overige notities.</Text>}
          {otherNotes.length > 0 && (
            <CollapsibleSection
              title="Overige notities"
              summary={sections.isOpen('notities') ? undefined : otherNotes.length}
              isOpen={sections.isOpen('notities')}
              onToggle={() => sections.toggle('notities')}
              tone={theme.color.gray2}
              onOpenMenu={() => setMenu('head')}
              menu={menuFor('head', () => planItems)}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[2] }}>
                {otherNotes.map((note) => (
                  <TimelineRow
                    key={note.id}
                    kind="NOTE"
                    title={note.title?.trim() || 'Notitie'}
                    detail={note.body?.trim() || null}
                    onOpenMenu={() => setMenu('note:' + note.id)}
                    menu={menuFor('note:' + note.id, () => noteItems(note))}
                    meta={formatNlDate(noteMoment(note))}
                    onMetaClick={() => setEditingDate(note.id)}
                    metaEditor={
                      editingDate === note.id ? (
                        <DueDateEditor
                          dueAt={noteMoment(note)}
                          onSave={(datum) => saveDate(note.id, datum)}
                          onCancel={() => setEditingDate(null)}
                        />
                      ) : undefined
                    }
                    isExpanded={expanded.has(note.id)}
                    onToggleExpand={() => toggleExpanded(note.id)}
                  />
                ))}
              </div>
            </CollapsibleSection>
          )}
        </>
      )}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: LEAD_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'lead-overzicht',
  description: 'Planbox (ook notities met datum) en overige notities van de lead.',
  component: LeadOverview,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [LEAD_OBJECT_UNIVERSAL_IDENTIFIER],
  },
});
