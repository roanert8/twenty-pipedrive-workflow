import { useState } from 'react';
import { Button, Input } from 'twenty-ui/primitives/input';
import { useTheme } from 'twenty-ui/theme';

import { toLocalDatetimeInput } from 'src/utils/to-local-datetime-input.util';

type Props = {
  dueAt: string | null;
  onSave: (dueAt: string) => Promise<void>;
  onCancel: () => void;
};

// Datum en tijd van een taak inline wijzigen. Enter of Opslaan bewaart, Escape annuleert.
export const DueDateEditor = ({ dueAt, onSave, onCancel }: Props) => {
  const theme = useTheme();
  const [value, setValue] = useState(toLocalDatetimeInput(dueAt));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const date = new Date(value);
    if (value === '' || Number.isNaN(date.getTime())) return;
    setSaving(true);
    try {
      await onSave(date.toISOString());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[1] }}>
      <Input
        type="datetime-local"
        aria-label="Nieuwe datum en tijd"
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') save();
          if (event.key === 'Escape') onCancel();
        }}
      />
      <Button size="sm" variant="solid" color="accent" loading={saving} disabled={saving || value === ''} onClick={save}>
        Opslaan
      </Button>
      <Button size="sm" variant="ghost" color="neutral" disabled={saving} onClick={onCancel}>
        Annuleren
      </Button>
    </div>
  );
};
