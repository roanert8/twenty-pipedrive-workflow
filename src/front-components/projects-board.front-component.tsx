import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import { AppPath, enqueueSnackbar, navigate } from 'twenty-sdk/front-component';
import { IconChevronRight, IconSearch } from 'twenty-ui/icon';
import { Button, Input } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import {
  PROJECT_OBJECT_NAME_SINGULAR,
  PROJECTS_BOARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { ProjectCard } from 'src/front-components/components/project-card';
import { ProjectContextMenu } from 'src/front-components/components/project-context-menu';
import { TaskFilterMenu } from 'src/front-components/components/task-filter-menu';
import { UndoStack } from 'src/front-components/components/undo-stack';
import {
  type FieldOption,
  loadFieldOptionsByObjectName,
} from 'src/front-components/utils/load-field-options.util';
import { loadProjects, type ProjectSummary } from 'src/front-components/utils/load-projects.util';
import { moveProjectToNewBusiness } from 'src/front-components/utils/move-project-to-new-business.util';
import { undoMoveProject } from 'src/front-components/utils/undo-move-project.util';
import { useUndoStack } from 'src/front-components/utils/use-undo-stack.util';
import { matchProjectSearch } from 'src/utils/match-project-search.util';
import { twentyRest } from 'src/utils/twenty-rest.util';
import { userFacingMessage } from 'src/utils/user-facing-error.util';

type BoardFilter = 'ALL' | 'ATTENTION';

const DRAG_THRESHOLD = 5;

type DragState = { project: ProjectSummary; startX: number; startY: number; moved: boolean };

const projectCountLabel = (count: number) => `${count} ${count === 1 ? 'project' : 'projecten'}`;

const ProjectsBoard = () => {
  const theme = useTheme();
  const [stages, setStages] = useState<FieldOption[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<BoardFilter>('ALL');
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const cardElements = useRef(new Map<string, HTMLDivElement>());
  const inputRef = useRef<HTMLInputElement>(null);
  const [menuProject, setMenuProject] = useState<ProjectSummary | null>(null);
  const undoStack = useUndoStack();
  const drag = useRef<DragState | null>(null);
  const ignoreNextClick = useRef(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [hoverStage, setHoverStage] = useState<string | null>(null);
  const hoverStageRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [options, loaded] = await Promise.all([
        loadFieldOptionsByObjectName(PROJECT_OBJECT_NAME_SINGULAR, 'status'),
        loadProjects(),
      ]);
      setStages(options);
      setProjects(loaded);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const visible = useMemo(
    () => (projects ?? []).filter((project) => filter === 'ALL' || project.needsAttention),
    [projects, filter],
  );
  // Zoeken volgt de bordvolgorde: per fase van links naar rechts.
  const matches = useMemo(() => {
    if (activeQuery === '') return [];
    return stages.flatMap((stage) =>
      visible.filter(
        (project) => project.status === stage.value && matchProjectSearch(activeQuery, project),
      ),
    );
  }, [activeQuery, stages, visible]);

  const clearSearch = () => {
    setQuery('');
    setActiveQuery('');
    setCurrentId(null);
  };

  const searchNext = () => {
    const needle = query.trim();
    if (needle === '') return;
    const list =
      needle === activeQuery
        ? matches
        : stages.flatMap((stage) =>
            visible.filter(
              (project) => project.status === stage.value && matchProjectSearch(needle, project),
            ),
          );
    setActiveQuery(needle);
    if (list.length === 0) {
      setCurrentId(null);
      return;
    }
    const index = list.findIndex((project) => project.id === currentId);
    const next = list[(index + 1) % list.length];
    setCurrentId(next.id);
    // Scrollen kan in deze sandbox alleen via focus; daarna terug naar het zoekveld voor de volgende Enter.
    cardElements.current.get(next.id)?.focus();
    inputRef.current?.focus();
  };

  const removeFromBoard = (id: string) =>
    setProjects((current) => current?.filter((project) => project.id !== id) ?? null);

  const openProject = (project: ProjectSummary) => {
    setMenuProject(null);
    navigate(AppPath.RecordShowPage, {
      objectNameSingular: 'project',
      objectRecordId: project.id,
    });
  };

  const changeStage = async (project: ProjectSummary, status: string) => {
    setMenuProject(null);
    setProjects(
      (current) =>
        current?.map((item) => (item.id === project.id ? { ...item, status } : item)) ?? null,
    );
    try {
      await twentyRest().update(`projects/${project.id}`, { status });
    } catch {
      await enqueueSnackbar({ message: 'Fase wijzigen is niet gelukt', variant: 'error' });
      await load();
    }
  };

  const deleteProject = async (project: ProjectSummary) => {
    setMenuProject(null);
    removeFromBoard(project.id);
    const rest = twentyRest();
    try {
      await rest.softDelete(`projects/${project.id}`);
      undoStack.push(`${project.name} verwijderd`, async () => {
        try {
          await rest.restore(`projects/${project.id}`);
        } catch (undoError) {
          await enqueueSnackbar({
            message: userFacingMessage(undoError, 'Terugzetten is niet gelukt.'),
            variant: 'error',
          });
        }
        await load();
      });
    } catch {
      await enqueueSnackbar({ message: 'Verwijderen is niet gelukt', variant: 'error' });
      await load();
    }
  };

  const backToNewBusiness = async (project: ProjectSummary) => {
    const { dealId } = project;
    setMenuProject(null);
    if (!dealId) return;
    try {
      const previous = await moveProjectToNewBusiness(project.id, dealId);
      removeFromBoard(project.id);
      undoStack.push(`${project.name} terug naar New Business`, async () => {
        try {
          await undoMoveProject(project.id, dealId, previous);
        } catch (undoError) {
          await enqueueSnackbar({
            message: userFacingMessage(undoError, 'Terugdraaien is niet gelukt.'),
            variant: 'error',
          });
        }
        await load();
      });
    } catch (moveError) {
      await enqueueSnackbar({
        message: userFacingMessage(moveError, 'Terugzetten is niet gelukt.'),
        variant: 'error',
      });
      await load();
    }
  };

  const stopDrag = () => {
    drag.current = null;
    hoverStageRef.current = null;
    setDraggedId(null);
    setHoverStage(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const startDrag = (project: ProjectSummary, clientX: number, clientY: number) => {
    drag.current = { project, startX: clientX, startY: clientY, moved: false };
    ignoreNextClick.current = false;
  };

  const moveDrag = (clientX: number, clientY: number, buttons: number) => {
    const current = drag.current;
    if (!current) return;
    if (buttons === 0) {
      stopDrag();
      return;
    }
    const x = clientX - current.startX;
    const y = clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(x, y) < DRAG_THRESHOLD) return;
      current.moved = true;
      setDraggedId(current.project.id);
    }
    setDragOffset({ x, y });
  };

  const enterStage = (value: string) => {
    if (!drag.current?.moved) return;
    hoverStageRef.current = value;
    setHoverStage(value);
  };

  const leaveStage = (value: string) => {
    if (hoverStageRef.current !== value) return;
    hoverStageRef.current = null;
    setHoverStage(null);
  };

  const endDrag = () => {
    const current = drag.current;
    const target = hoverStageRef.current;
    if (current?.moved) ignoreNextClick.current = true;
    stopDrag();
    if (current?.moved && target && target !== current.project.status) {
      void changeStage(current.project, target);
    }
  };

  const shouldIgnoreClick = () => {
    const ignore = ignoreNextClick.current;
    ignoreNextClick.current = false;
    return ignore;
  };

  const muted = { color: theme.font.color.secondary };
  const attentionCount = (projects ?? []).filter((project) => project.needsAttention).length;
  const matchIds = new Set(matches.map((project) => project.id));

  return (
    <main
      onMouseMove={(event) => moveDrag(event.clientX, event.clientY, event.buttons)}
      onMouseUp={endDrag}
      onMouseLeave={stopDrag}
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[3],
        height: '100%',
        overflow: 'hidden',
        padding: theme.spacing[3],
        width: '100%',
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
        <TaskFilterMenu
          options={[
            { key: 'ALL', label: 'Alle projecten', count: projects?.length ?? null },
            { key: 'ATTENTION', label: 'Aandacht nodig', count: projects === null ? null : attentionCount },
          ]}
          active={filter}
          onChoose={(key: BoardFilter) => {
            setFilter(key);
            clearSearch();
          }}
        />
        <div style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[1], width: 200 }}>
          <IconSearch size={14} color={theme.font.color.tertiary} aria-hidden />
          <Input
            ref={inputRef}
            aria-label="Zoek project"
            placeholder="Zoek project"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') searchNext();
              if (event.key === 'Escape') clearSearch();
            }}
          />
        </div>
      </div>

      {error && (
        <div style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[2] }}>
          <Text style={muted}>Projecten konden niet worden geladen.</Text>
          <Button size="sm" variant="ghost" color="neutral" onClick={load}>
            Opnieuw
          </Button>
        </div>
      )}
      {projects === null && !error && <Text style={muted}>Laden…</Text>}
      {projects !== null && (
        <div
          style={{
            display: 'grid',
            flex: 1,
            gap: theme.spacing[2],
            gridAutoColumns: 'minmax(200px, 1fr)',
            gridAutoFlow: 'column',
            minHeight: 0,
            overflowX: 'auto',
          }}
        >
          {stages.map((stage) => {
            const cards = visible.filter((project) => project.status === stage.value);
            return (
              <section
                key={stage.value}
                onMouseEnter={() => enterStage(stage.value)}
                onMouseLeave={() => leaveStage(stage.value)}
                style={{
                  background:
                    hoverStage === stage.value
                      ? theme.background.transparent.medium
                      : theme.background.transparent.lighter,
                  borderRadius: theme.border.radius.md,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: theme.spacing[2],
                  minHeight: 0,
                  minWidth: 0,
                  padding: theme.spacing[2],
                }}
              >
                <div
                  style={{
                    alignItems: 'flex-start',
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: `${theme.spacing[1]} ${theme.spacing[1]} 0`,
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <Text style={{ fontWeight: theme.font.weight.semiBold }}>{stage.label}</Text>
                    <Text style={muted}>{projectCountLabel(cards.length)}</Text>
                  </div>
                  <IconChevronRight size={16} color={theme.font.color.tertiary} aria-hidden />
                </div>
                <div
                  style={{
                    display: 'flex',
                    flex: 1,
                    flexDirection: 'column',
                    gap: theme.spacing[2],
                    minHeight: 0,
                    overflowY: draggedId !== null && cards.some((card) => card.id === draggedId) ? 'visible' : 'auto',
                  }}
                >
                  {cards.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      cardRef={(element) => {
                        if (element) cardElements.current.set(project.id, element);
                        else cardElements.current.delete(project.id);
                      }}
                      isCurrentMatch={project.id === currentId}
                      isDimmed={activeQuery !== '' && !matchIds.has(project.id)}
                      onOpenMenu={setMenuProject}
                      dragOffset={project.id === draggedId ? dragOffset : null}
                      onDragStart={startDrag}
                      shouldIgnoreClick={shouldIgnoreClick}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {menuProject && (
        <ProjectContextMenu
          projectName={menuProject.name}
          currentStage={menuProject.status}
          stages={stages}
          hasDeal={menuProject.dealId !== null}
          onOpen={() => openProject(menuProject)}
          onChangeStage={(status) => changeStage(menuProject, status)}
          onBackToNewBusiness={() => backToNewBusiness(menuProject)}
          onDelete={() => deleteProject(menuProject)}
          onClose={() => setMenuProject(null)}
        />
      )}
      <UndoStack entries={undoStack.entries} onUndo={undoStack.undo} />
    </main>
  );
};

export default defineFrontComponent({
  universalIdentifier: PROJECTS_BOARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'projecten-bord',
  description: 'Bord met projecten per fase.',
  component: ProjectsBoard,
});
