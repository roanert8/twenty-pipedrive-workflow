import { useState } from 'react';
import { Button, Input } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { nextWorkday } from 'src/utils/next-workday.util';

// Boven dit aantal eerst bevestigen; tot en met dit aantal is Ongedaan maken genoeg.
const CONFIRM_ABOVE = 5;

type Props = {
  count: number;
  canComplete: boolean;
  isBusy: boolean;
  onComplete: () => void;
  onChangeDate: (day: string) => void;
  onDelete: () => void;
  onClear: () => void;
};

export const TaskSelectionBar = ({
  count,
  canComplete,
  isBusy,
  onComplete,
  onChangeDate,
  onDelete,
  onClear,
}: Props) => {
  const theme = useTheme();
  const [day, setDay] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  return (
    <div
      role="toolbar"
      aria-label="Acties voor geselecteerde taken"
      style={{
        alignItems: 'center',
        background: theme.background.secondary,
        border: `1px solid ${theme.border.color.light}`,
        borderRadius: theme.border.radius.md,
        display: 'flex',
        flexWrap: 'wrap',
        gap: theme.spacing[2],
        padding: `${theme.spacing[1]} ${theme.spacing[2]}`,
      }}
    >
      <Text style={{ fontWeight: theme.font.weight.medium }}>{count} geselecteerd</Text>
      {isConfirmingDelete ? (
        <>
          <Text>{count} taken verwijderen?</Text>
          <Button size="sm" variant="solid" color="danger" disabled={isBusy} onClick={onDelete}>
            Verwijderen
          </Button>
          <Button
            size="sm"
            variant="ghost"
            color="neutral"
            disabled={isBusy}
            onClick={() => setIsConfirmingDelete(false)}
          >
            Annuleren
          </Button>
        </>
      ) : day === null ? (
        <>
          {canComplete && (
            <Button size="sm" variant="ghost" color="neutral" disabled={isBusy} onClick={onComplete}>
              Afronden
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            color="neutral"
            disabled={isBusy}
            onClick={() => setDay(nextWorkday())}
          >
            Datum wijzigen
          </Button>
          <Button
            size="sm"
            variant="ghost"
            color="danger"
            disabled={isBusy}
            onClick={() => (count > CONFIRM_ABOVE ? setIsConfirmingDelete(true) : onDelete())}
          >
            Verwijderen
          </Button>
          <Button size="sm" variant="ghost" color="neutral" disabled={isBusy} onClick={onClear}>
            Selectie opheffen
          </Button>
        </>
      ) : (
        <>
          <div style={{ width: 160 }}>
            <Input
              aria-label="Nieuwe datum"
              type="date"
              value={day}
              onChange={(event) => setDay(event.target.value)}
            />
          </div>
          <Button
            size="sm"
            variant="solid"
            color="accent"
            disabled={isBusy || day === ''}
            onClick={() => onChangeDate(day)}
          >
            Toepassen
          </Button>
          <Button size="sm" variant="ghost" color="neutral" disabled={isBusy} onClick={() => setDay(null)}>
            Annuleren
          </Button>
        </>
      )}
    </div>
  );
};
