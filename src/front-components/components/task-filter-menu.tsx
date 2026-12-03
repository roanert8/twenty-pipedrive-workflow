import { useEffect, useRef, useState } from 'react';
import { IconFilter } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { useTheme } from 'twenty-ui/theme';

export type TaskFilterOption<Key extends string> = { key: Key; label: string; count: number | null };

type Props<Key extends string> = {
  options: TaskFilterOption<Key>[];
  active: Key;
  onChoose: (key: Key) => void;
};

const countText = (count: number | null) => (count === null ? '' : ` · ${count}`);

// Eén filtericoon met de actieve keuze ernaast; het menu klapt eronder uit en past altijd in beeld.
export const TaskFilterMenu = <Key extends string>({
  options,
  active,
  onChoose,
}: Props<Key>) => {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const activeOption = options.find((option) => option.key === active);

  // De focus moet in het menu staan, anders komt Escape niet aan.
  useEffect(() => {
    if (isOpen) menuRef.current?.focus();
  }, [isOpen]);

  return (
    <div style={{ alignSelf: 'flex-start', position: 'relative' }}>
      <Button
        size="sm"
        variant="ghost"
        color="neutral"
        startIcon={<IconFilter size={16} aria-hidden />}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        {activeOption ? `${activeOption.label}${countText(activeOption.count)}` : ''}
      </Button>
      {isOpen && (
        <>
          <div
            onClick={() => setIsOpen(false)}
            style={{ inset: 0, position: 'fixed', zIndex: 1000 }}
          />
          <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setIsOpen(false);
            }}
            style={{
              background: theme.background.primary,
              border: `1px solid ${theme.border.color.medium}`,
              borderRadius: theme.border.radius.md,
              display: 'flex',
              flexDirection: 'column',
              left: 0,
              minWidth: 180,
              outline: 'none',
              padding: theme.spacing[1],
              position: 'absolute',
              top: '100%',
              zIndex: 1001,
            }}
          >
            {options.map((option) => (
              <Button
                key={option.key}
                role="menuitemradio"
                aria-checked={option.key === active}
                size="sm"
                variant={option.key === active ? 'soft' : 'ghost'}
                color="neutral"
                fullWidth
                style={{ justifyContent: 'space-between' }}
                onClick={() => {
                  onChoose(option.key);
                  setIsOpen(false);
                }}
              >
                {`${option.label}${countText(option.count)}`}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
