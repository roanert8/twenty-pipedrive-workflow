import { useCallback, useEffect, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  enqueueSnackbar,
  navigate,
  useSelectedRecordIds,
} from 'twenty-sdk/front-component';
import { IconCheck, IconNotes, IconTimelineEvent } from 'twenty-ui/icon';
import { Button, Checkbox, Field, Input, Textarea } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { PROJECT_HEALTH } from 'src/constants/project-health';
import {
  PROJECT_OBJECT_NAME_SINGULAR,
  PROJECT_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { ProgressBar } from 'src/front-components/components/progress-bar';
import { addDealNote } from 'src/front-components/utils/add-deal-note.util';
import {
  type FieldOption,
  loadFieldOptionsByObjectName,
} from 'src/front-components/utils/load-field-options.util';
import {
  loadProjectDetail,
  type ProjectDetail,
  type ProjectTask,
} from 'src/front-components/utils/load-project-detail.util';
import type { HistoryItem } from 'src/front-components/utils/load-deal-history.util';
import { formatDueDay } from 'src/utils/format-due-day.util';
import { projectProgress } from 'src/utils/project-progress.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

const HISTORY_ICONS = { NOTE: IconNotes, TASK: IconCheck, MAIL: IconNotes, STAGE: IconTimelineEvent };
const HISTORY_DATE = new Intl.DateTimeFormat('nl-NL', {
  timeZone: 'Europe/Amsterdam',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const ProjectOverview = () => {
  const theme = useTheme();
  const projectId = useSelectedRecordIds()[0];
  const [stages, setStages] = useState<FieldOption[]>([]);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [volgendeStap, setVolgendeStap] = useState('');
  const [wachtOp, setWachtOp] = useState('');
  const [newTask, setNewTask] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(false);
  const editing = useRef(false);

  const load = useCallback(async () => {
    if (!projectId) return;
    try {
      const options = await loadFieldOptionsByObjectName(PROJECT_OBJECT_NAME_SINGULAR, 'status');
      const detail = await loadProjectDetail(projectId, options);
      setStages(options);
      setProject(detail.project);
      setTasks(detail.tasks);
      setHistory(detail.history);
      if (!editing.current) {
        setVolgendeStap(detail.project.volgendeStap ?? '');
        setWachtOp(detail.project.wachtOp ?? '');
      }
      setError(false);
    } catch {
      setError(true);
    }
  }, [projectId]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const save = async (values: Partial<ProjectDetail>) => {
    if (!projectId) return;
    setProject((current) => (current ? { ...current, ...values } : current));
    try {
      await twentyRest().update(`projects/${projectId}`, values);
    } catch {
      await enqueueSnackbar({ message: 'Opslaan is niet gelukt', variant: 'error' });
      await load();
    }
  };

  const completeTask = async (task: ProjectTask) => {
    setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, status: 'DONE' } : item)));
    try {
      await twentyRest().update(`tasks/${task.id}`, { status: 'DONE' });
    } catch {
      await enqueueSnackbar({ message: 'Afvinken is niet gelukt', variant: 'error' });
    }
    await load();
  };

  const addTask = async () => {
    const title = newTask.trim();
    if (!projectId || title === '' || isSaving) return;
    setIsSaving(true);
    const rest = twentyRest();
    try {
      const task = await rest.create<{ id: string }>('tasks', { title, status: 'TODO' });
      try {
        await rest.create('taskTargets', { taskId: task.id, targetProjectId: projectId });
      } catch (linkError) {
        await rest.softDelete(`tasks/${task.id}`);
        throw linkError;
      }
      setNewTask('');
      await load();
    } catch {
      await enqueueSnackbar({ message: 'Taak toevoegen is niet gelukt', variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const saveNote = async () => {
    if (!projectId || note.trim() === '' || isSaving) return;
    setIsSaving(true);
    try {
      await addDealNote(projectId, note, 'targetProjectId');
      setNote('');
      await load();
    } catch {
      await enqueueSnackbar({ message: 'Notitie opslaan is niet gelukt', variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const muted = { color: theme.font.color.secondary };
  const section = { display: 'flex', flexDirection: 'column' as const, gap: theme.spacing[2] };

  if (error && !project) {
    return <Text style={{ ...muted, padding: theme.spacing[3] }}>Project kon niet worden geladen.</Text>;
  }
  if (!project) return <Text style={{ ...muted, padding: theme.spacing[3] }}>Laden…</Text>;

  const currentIndex = stages.findIndex((stage) => stage.value === project.status);
  const open = tasks.filter((task) => task.status !== 'DONE');
  const doneCount = tasks.length - open.length;
  const contactName = project.contactpersoon
    ? `${project.contactpersoon.name.firstName} ${project.contactpersoon.name.lastName}`.trim()
    : '';

  const link = (label: string, objectNameSingular: string, objectRecordId: string) => (
    <Button
      variant="link"
      color="inherit"
      onClick={() => navigate(AppPath.RecordShowPage, { objectNameSingular, objectRecordId })}
    >
      {label}
    </Button>
  );

  return (
    <div
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[5],
        padding: theme.spacing[3],
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'grid',
          gap: theme.spacing[1],
          gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
        }}
      >
        {stages.map((stage, index) => (
          <Button
            key={stage.value}
            size="sm"
            fullWidth
            variant={index === currentIndex ? 'solid' : 'soft'}
            color={index <= currentIndex ? 'accent' : 'neutral'}
            aria-current={index === currentIndex ? 'step' : undefined}
            style={index < currentIndex ? { color: theme.font.color.primary } : undefined}
            onClick={() => save({ status: stage.value })}
          >
            {stage.label}
          </Button>
        ))}
      </div>

      <div
        style={{
          alignItems: 'end',
          display: 'grid',
          gap: theme.spacing[4],
          gridTemplateColumns: 'auto minmax(0, 1fr) 180px',
        }}
      >
        <div style={section}>
          <Text style={muted}>Gezondheid</Text>
          <div style={{ display: 'flex', gap: theme.spacing[1] }}>
            {PROJECT_HEALTH.map((health) => {
              const isActive = project.gezondheid === health.value;
              return (
                <Button
                  key={health.value}
                  size="sm"
                  variant={isActive ? 'soft' : 'ghost'}
                  color={isActive ? 'accent' : 'neutral'}
                  aria-pressed={isActive}
                  style={isActive ? { color: theme.font.color.primary } : undefined}
                  onClick={() => save({ gezondheid: health.value })}
                >
                  {health.label}
                </Button>
              );
            })}
          </div>
        </div>
        <div style={section}>
          <Text style={muted}>Voortgang</Text>
          <ProgressBar percent={projectProgress(doneCount, tasks.length)} />
        </div>
        <Field.Root style={section}>
          <Field.Label style={muted}>Streefdatum</Field.Label>
          <Input
            type="date"
            value={project.streefdatum ?? ''}
            onChange={(event) => save({ streefdatum: event.target.value || null })}
          />
        </Field.Root>
      </div>

      <div style={section}>
        <Field.Root style={section}>
          <Field.Label style={muted}>Volgende stap</Field.Label>
          <Input
            value={volgendeStap}
            onFocus={() => {
              editing.current = true;
            }}
            onChange={(event) => setVolgendeStap(event.target.value)}
            onBlur={() => {
              editing.current = false;
              if (volgendeStap !== (project.volgendeStap ?? '')) {
                save({ volgendeStap: volgendeStap || null });
              }
            }}
          />
        </Field.Root>
        {project.status === 'WACHT_OP_KLANT' && (
          <Field.Root style={section}>
            <Field.Label style={muted}>Wacht op</Field.Label>
            <Input
              value={wachtOp}
              onFocus={() => {
                editing.current = true;
              }}
              onChange={(event) => setWachtOp(event.target.value)}
              onBlur={() => {
                editing.current = false;
                if (wachtOp !== (project.wachtOp ?? '')) save({ wachtOp: wachtOp || null });
              }}
            />
          </Field.Root>
        )}
      </div>

      <div style={section}>
        <Text style={{ fontWeight: theme.font.weight.medium }}>Taken</Text>
        {open.map((task) => {
          const due = formatDueDay(task.dueAt);
          return (
            <div
              key={task.id}
              style={{
                alignItems: 'center',
                display: 'grid',
                gap: theme.spacing[2],
                gridTemplateColumns: 'auto minmax(0, 1fr) auto',
              }}
            >
              <Checkbox
                shape="round"
                aria-label={`${task.title} afvinken`}
                checked={false}
                onCheckedChange={() => completeTask(task)}
              />
              <Text truncate title={task.title}>
                {task.title}
              </Text>
              {task.dueAt && (
                <Text style={{ color: due.isLate ? theme.color.red11 : theme.font.color.secondary }}>
                  {due.label}
                </Text>
              )}
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: theme.spacing[2] }}>
          <div style={{ flex: 1 }}>
            <Input
              aria-label="Nieuwe taak"
              placeholder="Taak toevoegen"
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') addTask();
              }}
            />
          </div>
          {newTask.trim() !== '' && (
            <Button size="sm" variant="solid" color="accent" disabled={isSaving} onClick={addTask}>
              Toevoegen
            </Button>
          )}
        </div>
      </div>

      <div style={section}>
        <Text style={{ fontWeight: theme.font.weight.medium }}>Notities en geschiedenis</Text>
        <Textarea
          aria-label="Notitie"
          placeholder="Notitie toevoegen"
          autoResize
          maxRows={8}
          value={note}
          onValueChange={setNote}
        />
        {note.trim() !== '' && (
          <div>
            <Button size="sm" variant="solid" color="accent" disabled={isSaving} onClick={saveNote}>
              Opslaan
            </Button>
          </div>
        )}
        {history.map((item) => {
          const Icon = HISTORY_ICONS[item.kind];
          return (
            <div
              key={item.id}
              style={{
                display: 'grid',
                gap: theme.spacing[2],
                gridTemplateColumns: 'auto minmax(0, 1fr) auto',
              }}
            >
              <Icon size={16} color={theme.font.color.tertiary} aria-hidden />
              <div style={{ minWidth: 0 }}>
                <Text truncate title={item.title}>
                  {item.title}
                </Text>
                {item.detail && (
                  <Text style={{ ...muted, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
                    {item.detail}
                  </Text>
                )}
              </div>
              <Text style={{ ...muted, whiteSpace: 'nowrap' }}>
                {HISTORY_DATE.format(new Date(item.at))}
              </Text>
            </div>
          );
        })}
      </div>

      <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[3] }}>
        {project.bedrijf && link(project.bedrijf.name, 'company', project.bedrijf.id)}
        {project.contactpersoon && link(contactName, 'person', project.contactpersoon.id)}
        {project.deal && link(project.deal.name, 'opportunity', project.deal.id)}
      </div>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: PROJECT_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'project-overzicht',
  description: 'Fase, gezondheid, voortgang, volgende stap, taken en geschiedenis van een project.',
  component: ProjectOverview,
});
