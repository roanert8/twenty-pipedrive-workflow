import { type ReactNode, useState } from 'react';
import {
  IconCalendarEvent,
  IconCheckbox,
  IconChevronDown,
  IconChevronUp,
  IconMail,
  IconNotes,
  IconPhone,
} from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { IconAction } from 'src/front-components/components/icon-action';
import { NoteMarkdown } from 'src/front-components/components/note-markdown';
import { timelinePreview } from 'src/front-components/utils/timeline-preview.util';
import type { TimelineKind } from 'src/types/deal-timeline';

const ICONS: Record<TimelineKind, typeof IconNotes> = {
  NOTE: IconNotes,
  CALL: IconPhone,
  MEETING: IconCalendarEvent,
  TASK: IconCheckbox,
  EMAIL: IconMail,
};

type Props = {
  kind: TimelineKind;
  title: string;
  detail: string | null;
  meta?: string;
  isMetaLate?: boolean;
  // In plaats van de datum, bijvoorbeeld de datumkiezer van een taak.
  metaEditor?: ReactNode;
  // Klik op de datum (bijv. de datum van een notitie wijzigen).
  onMetaClick?: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  // Klik op de box; zonder deze klapt de box in en uit als er meer te lezen is.
  onActivate?: () => void;
  activateLabel?: string;
  // Rechtermuisklik op de box; het menu zelf komt via `menu`.
  onOpenMenu?: () => void;
  menu?: ReactNode;
  // Compact: alleen de titel, de inhoud pas na uitklappen.
  isCompact?: boolean;
  actions?: ReactNode;
};

// Klikken in de knoppen en velden rechts mag de box niet openen of inklappen.
const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();

// Elk item is een omlijnde box: duidelijk klikbaar, met hover en toetsenbordbediening.
export const TimelineRow = ({
  kind,
  title,
  detail,
  meta,
  isMetaLate,
  metaEditor,
  onMetaClick,
  isExpanded,
  onToggleExpand,
  onActivate,
  activateLabel,
  onOpenMenu,
  menu,
  isCompact,
  actions,
}: Props) => {
  const theme = useTheme();
  const [isHovered, setHovered] = useState(false);
  const Icon = ICONS[kind];
  const colors: Record<TimelineKind, string> = {
    NOTE: theme.color.orange,
    CALL: theme.color.blue,
    MEETING: theme.color.purple,
    TASK: theme.color.green,
    EMAIL: theme.color.sky,
  };
  const muted = theme.font.color.secondary;
  const { firstLine, hasMore } = timelinePreview(detail);
  const canExpand = detail !== null && (hasMore || Boolean(isCompact));
  const activate = onActivate ?? (canExpand ? onToggleExpand : undefined);
  const textSize = `calc(${theme.font.size.md} + 1px)`;

  return (
    <div
      role={activate ? 'button' : undefined}
      tabIndex={activate ? 0 : undefined}
      aria-expanded={!onActivate && canExpand ? isExpanded : undefined}
      aria-label={activate ? `${title}${activateLabel ? `: ${activateLabel}` : ''}` : undefined}
      onClick={activate}
      onKeyDown={
        activate
          ? (event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                activate();
              }
            }
          : undefined
      }
      data-app-contextmenu=""
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onOpenMenu?.();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        alignItems: 'start',
        background: isHovered && activate ? theme.background.tertiary : theme.background.primary,
        border: `1px solid ${isHovered && activate ? theme.border.color.strong : theme.border.color.medium}`,
        borderRadius: theme.border.radius.md,
        boxSizing: 'border-box',
        cursor: activate ? 'pointer' : 'default',
        display: 'grid',
        gap: theme.spacing[3],
        gridTemplateColumns: '18px minmax(0, 1fr) auto',
        lineHeight: 1.5,
        padding: `${theme.spacing[3]} ${theme.spacing[3]}`,
        position: 'relative',
        transition: 'background 100ms ease, border-color 100ms ease',
      }}
    >
      <div style={{ paddingTop: 2 }}>
        <Icon size={18} color={colors[kind]} aria-hidden />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1], minWidth: 0 }}>
        <Text
          truncate={!isExpanded}
          title={title}
          style={{ fontSize: `calc(${theme.font.size.md} + 2px)`, fontWeight: theme.font.weight.medium }}
        >
          {title}
        </Text>
        {detail !== null && !isExpanded && !isCompact && firstLine !== '' && (
          <Text truncate style={{ color: muted, fontSize: textSize }}>
            {hasMore ? `${firstLine}…` : firstLine}
          </Text>
        )}
        {/* Uitklappen met een vloeiende hoogte (0fr -> 1fr), zonder sprong in breedte of positie. */}
        {detail !== null && canExpand && (
          <div
            style={{
              display: 'grid',
              gridTemplateRows: isExpanded ? '1fr' : '0fr',
              transition: 'grid-template-rows 160ms ease',
            }}
          >
            <div style={{ fontSize: textSize, minHeight: 0, overflow: 'hidden' }}>
              {isExpanded && <NoteMarkdown markdown={detail} />}
            </div>
          </div>
        )}
      </div>
      <div
        onClick={stop}
        onKeyDown={stop}
        style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[1], height: 'fit-content' }}
      >
        {meta &&
            (onMetaClick ? (
              <Button
                variant="link"
                color="inherit"
                title="Datum wijzigen"
                style={{ color: isMetaLate ? theme.color.red : muted, fontSize: textSize, whiteSpace: 'nowrap' }}
                onClick={onMetaClick}
              >
                {meta}
              </Button>
            ) : (
              <Text
                style={{ color: isMetaLate ? theme.color.red : muted, fontSize: textSize, whiteSpace: 'nowrap' }}
              >
                {meta}
              </Text>
            ))}
        {canExpand && (
          <IconAction
            label={isExpanded ? 'Inklappen' : 'Uitklappen'}
            icon={isExpanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
            onClick={onToggleExpand}
          />
        )}
        {actions}
      </div>
      {/* De datumkiezer komt op een eigen regel over de hele breedte: de kolommen verschuiven niet. */}
      {metaEditor && (
        <div onClick={stop} onKeyDown={stop} style={{ gridColumn: '2 / 4' }}>
          {metaEditor}
        </div>
      )}
      {menu}
    </div>
  );
};
