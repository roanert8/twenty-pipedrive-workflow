import { type ReactNode, useState } from 'react';
import { IconChevronRight } from 'twenty-ui/icon';
import { Collapsible } from 'twenty-ui/primitives/layout';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

type Props = {
  title: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  icon?: ReactNode;
  // Korte tekst rechts in de kopregel, bijvoorbeeld een aantal als het blok dicht is.
  summary?: ReactNode;
  gap?: string;
  isMuted?: boolean;
  // Rustige achtergrondtint van het segment (thema-token), met wat binnenruimte.
  tone?: string;
  // Rechtermuisklik op de kopregel; het menu zelf komt via `menu` en staat in het segment.
  onOpenMenu?: () => void;
  menu?: ReactNode;
};

// Hele kopregel is de knop: klikken, Enter of spatie klapt in en uit; het chevron draait mee.
export const CollapsibleSection = ({
  title,
  isOpen,
  onToggle,
  children,
  icon,
  summary,
  gap,
  isMuted,
  tone,
  onOpenMenu,
  menu,
}: Props) => {
  const theme = useTheme();
  const [isFocusVisible, setFocusVisible] = useState(false);
  const [isPointer, setPointer] = useState(false);

  return (
    <Collapsible.Root
      open={isOpen}
      onOpenChange={onToggle}
      style={
        tone
          ? {
              background: tone,
              borderRadius: theme.border.radius.md,
              padding: `${theme.spacing[2]} ${theme.spacing[3]}`,
              position: 'relative',
            }
          : { position: 'relative' }
      }
    >
      {menu}
      <Collapsible.Trigger
        data-app-contextmenu=""
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onOpenMenu?.();
        }}
        onPointerDown={() => setPointer(true)}
        onFocus={() => setFocusVisible(!isPointer)}
        onBlur={() => {
          setFocusVisible(false);
          setPointer(false);
        }}
        style={{
          alignItems: 'center',
          background: 'none',
          border: 'none',
          borderRadius: theme.border.radius.sm,
          boxSizing: 'border-box',
          color: 'inherit',
          cursor: 'pointer',
          display: 'flex',
          font: 'inherit',
          gap: theme.spacing[2],
          margin: 0,
          outline: isFocusVisible ? `2px solid ${theme.color.blue}` : 'none',
          outlineOffset: 2,
          padding: `${theme.spacing[1]} 0`,
          textAlign: 'left',
          width: '100%',
        }}
      >
        <IconChevronRight
          size={16}
          color={theme.font.color.tertiary}
          aria-hidden
          style={{
            flexShrink: 0,
            transform: isOpen ? 'rotate(90deg)' : 'none',
            transition: 'transform 120ms ease',
          }}
        />
        {icon}
        <Text
          style={{
            color: isMuted ? theme.font.color.secondary : undefined,
            flex: 1,
            fontWeight: isMuted ? undefined : theme.font.weight.semiBold,
            minWidth: 0,
          }}
        >
          {title}
        </Text>
        {summary !== undefined && (
          <Text style={{ color: theme.font.color.tertiary, flexShrink: 0 }}>{summary}</Text>
        )}
      </Collapsible.Trigger>
      {/* Open: niet afknippen, zodat een rechtermuisklikmenu over de rand van het segment mag vallen. */}
      <Collapsible.Panel style={isOpen ? { overflow: 'visible' } : undefined}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: gap ?? theme.spacing[2], paddingTop: theme.spacing[2] }}>
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
};
