import { useEffect, useRef, useState } from 'react';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import type { ContextMenuItem } from 'src/types/context-menu-item';

type Props = {
  items: ContextMenuItem[];
  onClose: () => void;
  // Waar het menu staat binnen de regel of het blok; standaard rechtsboven, zodat het altijd past.
  placement?: 'top-right' | 'below-right';
};

// Eén menu voor alle rechtermuisklikken in de app. Sluit met Escape, scroll of een klik ernaast.
// Een rode actie vraagt eerst "Zeker weten?" in het menu zelf.
export const AppContextMenu = ({ items, onClose, placement = 'top-right' }: Props) => {
  const theme = useTheme();
  const menuRef = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState<ContextMenuItem | null>(null);

  useEffect(() => {
    menuRef.current?.focus();
  }, [confirming]);

  const select = (item: ContextMenuItem) => {
    if (item.isDanger && confirming !== item) {
      setConfirming(item);
      return;
    }
    onClose();
    item.onSelect();
  };

  return (
    <>
      <div
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        onWheel={onClose}
        onTouchMove={onClose}
        style={{ inset: 0, position: 'fixed', zIndex: 1000 }}
      />
      <div
        ref={menuRef}
        role="menu"
        tabIndex={-1}
        data-app-contextmenu=""
        onClick={(event) => event.stopPropagation()}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
        style={{
          background: theme.background.primary,
          border: `1px solid ${theme.border.color.medium}`,
          borderRadius: theme.border.radius.md,
          boxShadow: theme.boxShadow.light,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          maxWidth: 260,
          minWidth: 180,
          outline: 'none',
          padding: theme.spacing[1],
          position: 'absolute',
          right: theme.spacing[2],
          top: placement === 'below-right' ? '100%' : theme.spacing[1],
          zIndex: 1001,
        }}
      >
        {confirming ? (
          <>
            <Text style={{ padding: `${theme.spacing[1]} ${theme.spacing[2]}` }}>Zeker weten?</Text>
            <div style={{ display: 'flex', gap: theme.spacing[1] }}>
              <Button role="menuitem" size="sm" variant="solid" color="danger" onClick={() => select(confirming)}>
                {confirming.label}
              </Button>
              <Button role="menuitem" size="sm" variant="ghost" color="neutral" onClick={onClose}>
                Annuleren
              </Button>
            </div>
          </>
        ) : (
          items.map((item) => (
            <div
              key={item.label}
              style={
                item.isSeparated
                  ? { borderTop: `1px solid ${theme.border.color.light}`, marginTop: 2, paddingTop: 2 }
                  : undefined
              }
            >
              <Button
                role="menuitem"
                size="sm"
                variant="ghost"
                color={item.isDanger ? 'danger' : 'neutral'}
                disabled={item.isDisabled}
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => select(item)}
              >
                {item.label}
              </Button>
            </div>
          ))
        )}
      </div>
    </>
  );
};
