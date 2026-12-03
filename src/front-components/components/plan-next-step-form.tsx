import { useState } from 'react';
import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { Button, Field, Input } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { planNextStep } from 'src/front-components/utils/plan-next-step.util';
import { nextWorkday } from 'src/utils/next-workday.util';
import { userFacingMessage } from 'src/utils/user-facing-error.util';

const STEP_TYPES = [
  { value: 'BELLEN', label: 'Bellen' },
  { value: 'MEETING', label: 'Meeting' },
  { value: 'EMAIL', label: 'E-mail' },
  { value: 'TAAK', label: 'Taak' },
];

type Props = {
  dealId: string;
  subject: string;
  assigneeId: string | null;
  defaultType?: string;
  onDone: () => void;
  onCancel: () => void;
};

export const PlanNextStepForm = ({
  dealId,
  subject,
  assigneeId,
  defaultType = 'BELLEN',
  onDone,
  onCancel,
}: Props) => {
  const theme = useTheme();
  const [type, setType] = useState(defaultType);
  const [day, setDay] = useState(nextWorkday());
  const [time, setTime] = useState('10:00');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const typeLabel = STEP_TYPES.find((option) => option.value === type)?.label ?? type;
      const { calendarError } = await planNextStep({
        dealId,
        type,
        typeLabel,
        subject,
        day,
        time,
        assigneeId,
      });
      if (calendarError !== null) {
        await enqueueSnackbar({
          message: 'Ingepland, maar niet in de agenda gezet',
          variant: 'warning',
          detailedMessage: calendarError,
        });
      }
      onDone();
    } catch (planError) {
      setError(userFacingMessage(planError, 'Inplannen is niet gelukt. Probeer het opnieuw.'));
      setSaving(false);
    }
  };

  const fieldStyle = { display: 'flex', flexDirection: 'column' as const, gap: theme.spacing[1] };
  const canSave = day !== '' && (type !== 'MEETING' || time !== '');

  // Soort, datum, tijd en knoppen op één regel waar het past; smal widget: netjes onder elkaar.
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[4] }}>
      <Text style={{ fontWeight: theme.font.weight.semiBold }}>Plan de volgende stap</Text>
      <div
        role="group"
        aria-label="Soort"
        style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing[1] }}
      >
        {STEP_TYPES.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={type === option.value ? 'soft' : 'ghost'}
            color={type === option.value ? 'accent' : 'neutral'}
            aria-pressed={type === option.value}
            style={type === option.value ? { color: theme.font.color.primary } : undefined}
            onClick={() => setType(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <div
        style={{ alignItems: 'flex-end', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[3] }}
      >
        <Field.Root style={fieldStyle}>
          <Field.Label style={{ color: theme.font.color.secondary }}>Datum</Field.Label>
          <Input type="date" value={day} onChange={(event) => setDay(event.target.value)} />
        </Field.Root>
        {type === 'MEETING' && (
          <Field.Root style={fieldStyle}>
            <Field.Label style={{ color: theme.font.color.secondary }}>Tijd</Field.Label>
            <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </Field.Root>
        )}
        <div style={{ display: 'flex', gap: theme.spacing[2], marginLeft: 'auto' }}>
          <Button
          size="sm"
          variant="solid"
          color="accent"
          loading={saving}
          disabled={saving || !canSave}
          onClick={save}
        >
            Inplannen
          </Button>
          <Button size="sm" variant="ghost" color="neutral" disabled={saving} onClick={onCancel}>
            Niet nu
          </Button>
        </div>
      </div>
      {error !== null && <Text style={{ color: theme.color.red }}>{error}</Text>}
    </div>
  );
};
