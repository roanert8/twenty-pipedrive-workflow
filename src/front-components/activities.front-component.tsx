import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import { AppPath, enqueueSnackbar, navigate } from 'twenty-sdk/front-component';
import { Button, Checkbox } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { ACTIVITIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { CallResult } from 'src/front-components/components/call-result';
import { PlanNextStepForm } from 'src/front-components/components/plan-next-step-form';
import { TaskFilterMenu } from 'src/front-components/components/task-filter-menu';
import { TASK_TABLE_COLUMNS, TaskRow } from 'src/front-components/components/task-row';
import { TaskSelectionBar } from 'src/front-components/components/task-selection-bar';
import { TaskTableCell } from 'src/front-components/components/task-table-cell';
import { UndoStack } from 'src/front-components/components/undo-stack';
import {
  type Activity,
  loadActivities,
} from 'src/front-components/utils/load-activities.util';
import { useUndoStack } from 'src/front-components/utils/use-undo-stack.util';
import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';
import { resolveTaskType } from 'src/utils/resolve-task-type.util';
import { matchesTaskDueFilter, type TaskDueFilter } from 'src/utils/task-due-filter.util';
import { toggleSelection } from 'src/utils/toggle-selection.util';
import { shiftDue } from 'src/utils/shift-due.util';
import type { ContextMenuItem } from 'src/types/context-menu-item';
import { twentyRest } from 'src/utils/twenty-rest.util';

type TaskFilter = TaskDueFilter | 'DONE';

const FILTERS: { key: TaskFilter; label: string }[] = [
  { key: 'LATE', label: 'Te laat' },
  { key: 'TODAY', label: 'Vandaag' },
  { key: 'TOMORROW', label: 'Morgen' },
  { key: 'THIS_WEEK', label: 'Deze week' },
  { key: 'UPCOMING', label: 'Komende' },
  { key: 'ALL', label: 'Alles' },
  { key: 'DONE', label: 'Klaar' },
];

const COLUMN_LABELS = ['Onderwerp', 'Deal', 'Contactpersoon', 'Telefoon', 'Vervaldatum'];

type CallPanel = { activity: Activity; step: 'result' | 'plan' };
type Lists = { open: Activity[]; done: Activity[] };

const withoutTasks = (lists: Lists | null, ids: Set<string>): Lists | null =>
  lists && {
    open: lists.open.filter((item) => !ids.has(item.id)),
    done: lists.done.filter((item) => !ids.has(item.id)),
  };

const Tasks = () => {
  const theme = useTheme();
  const [lists, setLists] = useState<Lists | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>('ALL');
  const [panel, setPanel] = useState<CallPanel | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isBulkBusy, setIsBulkBusy] = useState(false);
  const undoStack = useUndoStack();
  const anchor = useRef<string | null>(null);
  const isBusy = panel !== null || menu !== null || isBulkBusy;

  const load = useCallback(async () => {
    try {
      setLists(await loadActivities());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Tijdens de belflow niet verversen: de afgeronde beltaak zou de regel met het formulier weghalen.
  useEffect(() => {
    if (isBusy) return undefined;
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [isBusy, load]);

  const clearSelection = () => {
    setSelected(new Set());
    anchor.current = null;
  };

  const chooseFilter = (key: TaskFilter) => {
    setFilter(key);
    clearSelection();
  };

  const setStatus = async (activity: Activity, status: 'DONE' | 'TODO') => {
    const updated = { ...activity, status, updatedAt: new Date().toISOString() };
    setLists((current) => {
      const rest = withoutTasks(current, new Set([activity.id]));
      if (!rest) return rest;
      return status === 'DONE'
        ? { ...rest, done: [updated, ...rest.done] }
        : { ...rest, open: [...rest.open, updated] };
    });
    try {
      await twentyRest().update(`tasks/${activity.id}`, { status });
      await enqueueSnackbar({
        message: status === 'DONE' ? 'Afgerond' : 'Teruggezet naar open',
        variant: 'success',
      });
      if (status === 'TODO') await load();
    } catch {
      await enqueueSnackbar({ message: 'Opslaan is niet gelukt', variant: 'error' });
      await load();
    }
  };

  const toggle = (activity: Activity) =>
    setStatus(activity, activity.status === 'DONE' ? 'TODO' : 'DONE');

  const restoreItems = async (items: Activity[]) => {
    const rest = twentyRest();
    const results = await Promise.allSettled(items.map((item) => rest.restore(`tasks/${item.id}`)));
    if (results.some((result) => result.status === 'rejected')) {
      await enqueueSnackbar({ message: 'Terugzetten is niet gelukt', variant: 'error' });
    }
    await load();
  };

  const showUndo = (items: Activity[]) =>
    undoStack.push(
      items.length === 1 ? 'Taak verwijderd' : `${items.length} taken verwijderd`,
      () => restoreItems(items),
    );

  const removeOne = async (activity: Activity) => {
    setMenu(null);
    setLists((current) => withoutTasks(current, new Set([activity.id])));
    try {
      await twentyRest().softDelete(`tasks/${activity.id}`);
      showUndo([activity]);
    } catch {
      await enqueueSnackbar({ message: 'Verwijderen is niet gelukt', variant: 'error' });
      await load();
    }
  };

  // Eén taak een nieuwe datum geven (Morgen, Volgende week): direct zichtbaar, server op de achtergrond.
  const setDue = async (activity: Activity, dueAt: string) => {
    setLists((current) =>
      current && {
        ...current,
        open: current.open.map((item) => (item.id === activity.id ? { ...item, dueAt } : item)),
      },
    );
    try {
      await twentyRest().update(`tasks/${activity.id}`, { dueAt });
      await enqueueSnackbar({ message: 'Datum gewijzigd', variant: 'success' });
    } catch {
      await enqueueSnackbar({ message: 'Datum wijzigen is niet gelukt', variant: 'error' });
      await load();
    }
  };

  // Kort menu: snelle acties bovenaan, Verwijderen gescheiden onderaan (met bevestiging).
  const taskMenu = (activity: Activity): ContextMenuItem[] => {
    const isDone = activity.status === 'DONE';
    const linked = activity.dealId ? 'Open deal' : activity.projectId ? 'Open project' : null;
    return [
      { label: isDone ? 'Terugzetten naar open' : 'Afvinken', onSelect: () => toggle(activity) },
      ...(isDone
        ? []
        : [
            { label: 'Morgen', onSelect: () => setDue(activity, shiftDue('morgen', activity.dueAt)) },
            { label: 'Volgende week', onSelect: () => setDue(activity, shiftDue('volgende-week', activity.dueAt)) },
          ]),
      ...(linked ? [{ label: linked, onSelect: () => openRecord(activity) }] : []),
      { label: 'Verwijderen', onSelect: () => removeOne(activity), isDanger: true, isSeparated: true },
    ];
  };

  const openRecord = (activity: Activity) =>
    navigate(AppPath.RecordShowPage, {
      objectNameSingular: activity.dealId ? 'opportunity' : 'project',
      objectRecordId: (activity.dealId ?? activity.projectId) as string,
    });

  const closePanel = () => {
    setPanel(null);
    load();
  };

  const muted = { color: theme.font.color.secondary };
  const now = new Date();
  const open = lists?.open ?? [];
  const done = lists?.done ?? [];
  const countFor = (key: TaskFilter) =>
    key === 'DONE'
      ? done.length
      : open.filter((item) => matchesTaskDueFilter(key, item.dueAt, now)).length;
  const visible =
    filter === 'DONE'
      ? done
      : open.filter((item) => matchesTaskDueFilter(filter, item.dueAt, now));
  const visibleIds = visible.map((item) => item.id);
  const selectedVisible = visible.filter((item) => selected.has(item.id));
  const allSelected = visible.length > 0 && selectedVisible.length === visible.length;

  const selectRow = (activity: Activity, isRange: boolean) => {
    setSelected((current) =>
      toggleSelection(current, visibleIds, activity.id, anchor.current, isRange),
    );
    anchor.current = activity.id;
  };

  const runBulk = async (
    action: (id: string) => Promise<unknown>,
    successMessage: (count: number) => string,
  ): Promise<Activity[]> => {
    setIsBulkBusy(true);
    const items = selectedVisible;
    const results = await Promise.allSettled(items.map((item) => action(item.id)));
    const succeeded = items.filter((_, index) => results[index].status === 'fulfilled');
    const failed = items.length - succeeded.length;
    await enqueueSnackbar({
      message: failed === 0 ? successMessage(succeeded.length) : `${failed} van ${items.length} niet gelukt`,
      variant: failed === 0 ? 'success' : 'error',
    });
    clearSelection();
    await load();
    setIsBulkBusy(false);
    return succeeded;
  };

  const completeSelected = () => {
    const rest = twentyRest();
    return runBulk(
      (id) => rest.update(`tasks/${id}`, { status: 'DONE' }),
      (count) => `${count} afgerond`,
    );
  };

  const changeDateSelected = (day: string) => {
    const rest = twentyRest();
    return runBulk(
      (id) => rest.update(`tasks/${id}`, { dueAt: amsterdamNineAm(day) }),
      (count) => `Datum gewijzigd voor ${count}`,
    );
  };

  const deleteSelected = async () => {
    const rest = twentyRest();
    const succeeded = await runBulk(
      (id) => rest.softDelete(`tasks/${id}`),
      (count) => `${count} verwijderd`,
    );
    if (succeeded.length > 0) showUndo(succeeded);
  };

  const renderPanel = (activity: Activity) => {
    if (panel?.activity.id !== activity.id || !activity.dealId) return null;
    return (
      <div
        style={{
          borderBottom: `1px solid ${theme.border.color.light}`,
          padding: theme.spacing[3],
        }}
      >
        {panel.step === 'result' ? (
          <CallResult
            dealId={activity.dealId}
            callTask={resolveTaskType(activity) === 'BELLEN' ? activity : null}
            onCancel={closePanel}
            onDone={() => setPanel({ activity, step: 'plan' })}
          />
        ) : (
          <PlanNextStepForm
            dealId={activity.dealId}
            subject={activity.contactName ?? activity.dealName ?? 'deal'}
            assigneeId={activity.assigneeId}
            defaultType="BELLEN"
            onDone={closePanel}
            onCancel={closePanel}
          />
        )}
      </div>
    );
  };

  return (
    <main
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[3],
        height: '100%',
        overflow: 'hidden',
        padding: theme.spacing[4],
        width: '100%',
      }}
    >
      <TaskFilterMenu
        options={FILTERS.map(({ key, label }) => ({
          key,
          label,
          count: lists === null ? null : countFor(key),
        }))}
        active={filter}
        onChoose={chooseFilter}
      />

      {selectedVisible.length > 0 && (
        <TaskSelectionBar
          count={selectedVisible.length}
          canComplete={filter !== 'DONE'}
          isBusy={isBulkBusy}
          onComplete={completeSelected}
          onChangeDate={changeDateSelected}
          onDelete={deleteSelected}
          onClear={clearSelection}
        />
      )}

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing[2] }}>
          <Text style={muted}>Taken konden niet worden geladen.</Text>
          <Button size="sm" variant="ghost" color="neutral" onClick={load}>
            Opnieuw
          </Button>
        </div>
      )}
      {lists === null && !error && <Text style={muted}>Laden…</Text>}
      {lists !== null && visible.length === 0 && (
        <Text style={muted}>Geen taken in deze weergave.</Text>
      )}

      {visible.length > 0 && (
        <div
          style={{
            border: `1px solid ${theme.border.color.light}`,
            borderRadius: theme.border.radius.md,
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
          }}
        >
          <div style={{ minWidth: 'fit-content' }}>
            <div
              style={{
                background: theme.background.primary,
                borderBottom: `1px solid ${theme.border.color.medium}`,
                display: 'grid',
                gridTemplateColumns: TASK_TABLE_COLUMNS,
                position: 'sticky',
                top: 0,
                zIndex: 1,
              }}
            >
              <TaskTableCell
                isCentered
                onClick={() => {
                  if (allSelected) clearSelection();
                  else setSelected(new Set(visibleIds));
                }}
              >
                <Checkbox
                  aria-label="Alle zichtbare taken selecteren"
                  checked={allSelected}
                  indeterminate={selectedVisible.length > 0 && !allSelected}
                />
              </TaskTableCell>
              <TaskTableCell />
              <TaskTableCell />
              {COLUMN_LABELS.map((label, index) => (
                <TaskTableCell
                  key={label}
                  isLast={index === COLUMN_LABELS.length - 1}
                  alignEnd={index === COLUMN_LABELS.length - 1}
                >
                  <Text style={{ ...muted, fontWeight: theme.font.weight.medium }}>{label}</Text>
                </TaskTableCell>
              ))}
            </div>
            {visible.map((activity) => (
              <Fragment key={activity.id}>
                <TaskRow
                  activity={activity}
                  isSelected={selected.has(activity.id)}
                  onSelect={selectRow}
                  onToggle={toggle}
                  onOpenRecord={openRecord}
                  onCall={(item) => setPanel({ activity: item, step: 'result' })}
                  menuOpen={menu === activity.id}
                  onOpenMenu={(item) => setMenu(item.id)}
                  menuItems={taskMenu}
                  onCloseMenu={() => setMenu(null)}
                />
                {renderPanel(activity)}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      <UndoStack entries={undoStack.entries} onUndo={undoStack.undo} />
    </main>
  );
};

export default defineFrontComponent({
  universalIdentifier: ACTIVITIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'taken',
  description: 'Alle open taken in één lijst, met filters op vervaldatum en een lijst Klaar.',
  component: Tasks,
});
