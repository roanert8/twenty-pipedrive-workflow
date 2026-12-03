import type { Ref } from 'react';
import { AppPath, navigate } from 'twenty-sdk/front-component';
import { Avatar } from 'twenty-ui/primitives/data-display';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { ProgressBar } from 'src/front-components/components/progress-bar';
import type { ProjectSummary } from 'src/front-components/utils/load-projects.util';
import { companyLogoUrl } from 'src/utils/company-logo-url.util';

const DATE_FORMAT = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' });

const HEALTH_TITLES: Record<string, string> = {
  OP_KOERS: 'Op koers',
  RISICO: 'Risico',
  UIT_KOERS: 'Uit koers',
};

type Props = {
  project: ProjectSummary;
  cardRef: Ref<HTMLDivElement>;
  isCurrentMatch: boolean;
  isDimmed: boolean;
  onOpenMenu: (project: ProjectSummary) => void;
  dragOffset: { x: number; y: number } | null;
  onDragStart: (project: ProjectSummary, clientX: number, clientY: number) => void;
  shouldIgnoreClick: () => boolean;
};

export const ProjectCard = ({
  project,
  cardRef,
  isCurrentMatch,
  isDimmed,
  onOpenMenu,
  dragOffset,
  onDragStart,
  shouldIgnoreClick,
}: Props) => {
  const theme = useTheme();
  const healthColors: Record<string, string> = {
    OP_KOERS: theme.color.green11,
    RISICO: theme.color.yellow11,
    UIT_KOERS: theme.color.red11,
  };
  const healthTitle = HEALTH_TITLES[project.gezondheid];
  const logoUrl = companyLogoUrl(project.bedrijf?.domainName?.primaryLinkUrl);
  const muted = { color: theme.font.color.secondary };
  const open = () =>
    navigate(AppPath.RecordShowPage, {
      objectNameSingular: 'project',
      objectRecordId: project.id,
    });

  return (
    <div
      ref={cardRef}
      role="link"
      tabIndex={0}
      data-ee-project-card={project.id}
      data-app-contextmenu=""
      onContextMenu={(event) => {
        event.preventDefault();
        onOpenMenu(project);
      }}
      onMouseDown={(event) => {
        if (event.button === 0) onDragStart(project, event.clientX, event.clientY);
      }}
      onClick={() => {
        if (!shouldIgnoreClick()) open();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') open();
      }}
      style={{
        background: theme.background.transparent.light,
        borderRadius: theme.border.radius.md,
        cursor: dragOffset ? 'grabbing' : 'pointer',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        gap: theme.spacing[2],
        opacity: isDimmed ? 0.35 : 1,
        outline: isCurrentMatch ? `2px solid ${theme.color.blue}` : 'none',
        outlineOffset: -1,
        padding: theme.spacing[3],
        pointerEvents: dragOffset ? 'none' : undefined,
        position: 'relative',
        transform: dragOffset ? `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(1deg)` : undefined,
        userSelect: 'none',
        zIndex: dragOffset ? 10 : undefined,
      }}
    >
      <div
        style={{
          alignItems: 'center',
          display: 'grid',
          gap: theme.spacing[2],
          gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        }}
      >
        <Avatar
          src={logoUrl}
          imageProps={{ style: { background: '#ffffff' } }}
          name={project.bedrijf?.name ?? project.name}
          size="sm"
          shape="rounded-square"
        />
        <Text truncate style={{ fontWeight: theme.font.weight.medium }}>
          {project.name}
        </Text>
        {healthTitle && (
          <span
            role="img"
            aria-label={healthTitle}
            title={healthTitle}
            style={{
              background: healthColors[project.gezondheid],
              borderRadius: '50%',
              display: 'inline-block',
              height: 10,
              width: 10,
            }}
          />
        )}
      </div>
      {project.bedrijf && (
        <Text truncate style={muted}>
          {project.bedrijf.name}
        </Text>
      )}
      {project.volgendeStap && <Text truncate>{project.volgendeStap}</Text>}
      {project.streefdatum && (
        <Text style={muted}>{DATE_FORMAT.format(new Date(project.streefdatum))}</Text>
      )}
      <ProgressBar percent={project.progress} />
    </div>
  );
};
