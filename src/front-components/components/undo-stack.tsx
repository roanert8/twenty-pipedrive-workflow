import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import type { UndoEntry } from 'src/front-components/utils/use-undo-stack.util';

type Props = {
  entries: UndoEntry[];
  onUndo: (entry: UndoEntry) => void;
};

export const UndoStack = ({ entries, onUndo }: Props) => {
  const theme = useTheme();
  if (entries.length === 0) return null;
  return (
    <div
      style={{
        alignItems: 'center',
        bottom: theme.spacing[6],
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[1],
        left: '50%',
        position: 'fixed',
        transform: 'translateX(-50%)',
        zIndex: 1002,
      }}
    >
      {entries.map((entry) => (
        <div
          key={entry.id}
          role="status"
          style={{
            alignItems: 'center',
            background: theme.background.primary,
            border: `1px solid ${theme.border.color.medium}`,
            borderRadius: theme.border.radius.md,
            display: 'flex',
            gap: theme.spacing[3],
            padding: `${theme.spacing[2]} ${theme.spacing[3]}`,
          }}
        >
          <Text>{entry.label}</Text>
          <Button size="sm" variant="ghost" color="accent" onClick={() => onUndo(entry)}>
            Ongedaan maken
          </Button>
        </div>
      ))}
    </div>
  );
};
