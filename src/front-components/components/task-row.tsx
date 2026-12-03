import { useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';
import { IconCheckbox, IconMail, IconPhone, IconUsers } from 'twenty-ui/icon';
import { Checkbox } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { AppContextMenu } from 'src/front-components/components/app-context-menu';
import { TaskTableCell } from 'src/front-components/components/task-table-cell';
import type { Activity } from 'src/front-components/utils/load-activities.util';
import type { ContextMenuItem } from 'src/types/context-menu-item';
import { formatDueDay } from 'src/utils/format-due-day.util';
import { resolveTaskType } from 'src/utils/resolve-task-type.util';

export const TASK_TABLE_COLUMNS =
  '40px 40px 40px minmax(240px, 1fr) 200px 180px 140px 104px';

const TYPE_ICONS = {
  BELLEN: IconPhone,
  MEETING: IconUsers,
  EMAIL: IconMail,
  TAAK: IconCheckbox,
};

const stopRowClick = (event: MouseEvent) => event.stopPropagation();

type Props = {
  activity: Activity;
  isSelected: boolean;
  onSelect: (activity: Activity, isRange: boolean) => void;
  onToggle: (activity: Activity) => void;
  onOpenRecord: (activity: Activity) => void;
  onCall: (activity: Activity) => void;
  menuOpen: boolean;
  onOpenMenu: (activity: Activity) => void;
  // Regels van het rechtermuisklikmenu; worden pas opgebouwd als het menu open is.
  menuItems: (activity: Activity) => ContextMenuItem[];
  onCloseMenu: () => void;
};

export const TaskRow = ({
  activity,
  isSelected,
  onSelect,
  onToggle,
  onOpenRecord,
  onCall,
  menuOpen,
  onOpenMenu,
  menuItems,
  onCloseMenu,
}: Props) => {
  const theme = useTheme();
  const [hovered, setHovered] = useState(false);
  const isDone = activity.status === 'DONE';
  const due = formatDueDay(activity.dueAt);
  const TypeIcon = TYPE_ICONS[resolveTaskType(activity)];
  const emphasis = isDone
    ? null
    : due.isLate
      ? theme.color.red11
      : due.isToday
        ? theme.color.green11
        : null;
  const primaryColor = emphasis ?? theme.font.color.primary;
  const secondaryColor = emphasis ?? theme.font.color.secondary;
  const { dealId, phone } = activity;
  const isLinked = Boolean(dealId || activity.projectId);
  const secondary: CSSProperties = { color: secondaryColor };
  const background =
    isSelected || (hovered && isLinked) ? theme.background.transparent.lighter : undefined;

  return (
    <div
      role={isLinked ? 'link' : undefined}
      tabIndex={isLinked ? 0 : undefined}
      onClick={isLinked ? () => onOpenRecord(activity) : undefined}
      onKeyDown={
        isLinked
          ? (event) => {
              if (event.key === 'Enter') onOpenRecord(activity);
            }
          : undefined
      }
      data-app-contextmenu=""
      onContextMenu={(event) => {
        event.preventDefault();
        onOpenMenu(activity);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        alignItems: 'stretch',
        background,
        borderBottom: `1px solid ${theme.border.color.light}`,
        cursor: isLinked ? 'pointer' : 'default',
        display: 'grid',
        gridTemplateColumns: TASK_TABLE_COLUMNS,
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <TaskTableCell
        isCentered
        onClick={(event) => {
          event.stopPropagation();
          onSelect(activity, event.shiftKey);
        }}
        style={{ cursor: 'default' }}
      >
        <Checkbox aria-label={`${activity.title} selecteren`} checked={isSelected} />
      </TaskTableCell>
      <TaskTableCell isCentered onClick={stopRowClick} style={{ cursor: 'default' }}>
        <Checkbox
          shape="round"
          aria-label={`${activity.title} ${isDone ? 'terugzetten naar open' : 'afvinken'}`}
          checked={isDone}
          onCheckedChange={() => onToggle(activity)}
        />
      </TaskTableCell>
      <TaskTableCell isCentered>
        <TypeIcon size={16} color={secondaryColor} aria-hidden />
      </TaskTableCell>
      <TaskTableCell>
        <Text
          truncate
          title={activity.title}
          style={{ color: activity.title ? primaryColor : secondaryColor }}
        >
          {activity.title || 'Geen onderwerp'}
        </Text>
      </TaskTableCell>
      <TaskTableCell>
        <Text truncate style={secondary}>
          {activity.dealName ?? activity.projectName ?? ''}
        </Text>
      </TaskTableCell>
      <TaskTableCell>
        <Text truncate style={secondary}>
          {activity.contactName ?? ''}
        </Text>
      </TaskTableCell>
      <TaskTableCell onClick={stopRowClick}>
        {phone && (
          <a
            href={`tel:${phone}`}
            onClick={dealId && !isDone ? () => onCall(activity) : undefined}
            style={{ color: primaryColor, whiteSpace: 'nowrap' }}
          >
            {phone}
          </a>
        )}
      </TaskTableCell>
      <TaskTableCell isLast alignEnd>
        <Text style={{ ...secondary, whiteSpace: 'nowrap' }}>{due.label}</Text>
      </TaskTableCell>
      {menuOpen && <AppContextMenu items={menuItems(activity)} onClose={onCloseMenu} />}
    </div>
  );
};
