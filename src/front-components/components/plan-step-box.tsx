import { useState } from 'react';
import { IconCalendarEvent, IconCheckbox, IconMail, IconNotes, IconPhone } from 'twenty-ui/icon';
import { Button, Field, Input, Textarea } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { IconAction } from 'src/front-components/components/icon-action';
import { defaultStepMoment } from 'src/utils/default-step-moment.util';
import { stepSuggestion } from 'src/utils/step-suggestion.util';
import { toLocalDatetimeInput } from 'src/utils/to-local-datetime-input.util';

const TYPES = [
  { value: 'BELLEN', label: 'Bellen', Icon: IconPhone },
  { value: 'MEETING', label: 'Meeting', Icon: IconCalendarEvent },
  { value: 'EMAIL', label: 'E-mail', Icon: IconMail },
  { value: 'TAAK', label: 'Taak', Icon: IconCheckbox },
  { value: 'NOTITIE', label: 'Notitie', Icon: IconNotes },
] as const;

// Een notitie staat standaard op nu (verleden en toekomst mogen); een stap op de volgende werkdag.
const defaultMoment = (type: string) =>
  type === 'NOTITIE' ? new Date().toISOString() : defaultStepMoment(type);

export type StepDraft = { type: string; title: string; note: string; dueAt: string };

type Props = {
  // Naam van de persoon of het bedrijf, voor het voorstel van de titel.
  subject: string;
  // Opent de box meteen met dit type, bijvoorbeeld na het afvinken van een taak.
  initialType?: string | null;
  // Voorstel voor de titel, bijv. bij "Taak plannen n.a.v. deze mail".
  initialTitle?: string;
  // Het plannen zelf gebeurt optimistisch in de ouder; die meldt fouten.
  onPlan: (draft: StepDraft) => void;
};

// Eigen box "Volgende stap plannen": het icoon is het type, daarna titel, notitie en moment.
export const PlanStepBox = ({ subject, initialType = null, initialTitle = '', onPlan }: Props) => {
  const theme = useTheme();
  const [type, setType] = useState<string | null>(initialType);
  const [title, setTitle] = useState(initialTitle);
  const [note, setNote] = useState('');
  const [moment, setMoment] = useState(initialType ? toLocalDatetimeInput(defaultMoment(initialType)) : '');

  const choose = (value: string) => {
    if (type === value) {
      setType(null);
      return;
    }
    setType(value);
    setMoment(toLocalDatetimeInput(defaultMoment(value)));
  };

  const isNote = type === 'NOTITIE';
  const suggestion = type ? (isNote ? 'Notitie' : stepSuggestion(type, subject)) : '';
  const date = new Date(moment);
  const canSave = type !== null && moment !== '' && !Number.isNaN(date.getTime());

  const save = () => {
    if (!canSave || type === null) return;
    onPlan({ type, title: title.trim() || suggestion, note, dueAt: date.toISOString() });
    setType(null);
    setTitle('');
    setNote('');
  };

  const label = { color: theme.font.color.secondary };

  return (
    <div
      style={{
        background: theme.background.secondary,
        border: `1px solid ${theme.border.color.medium}`,
        borderRadius: theme.border.radius.md,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[3],
        padding: theme.spacing[4],
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[2] }}>
        <Text style={{ flex: 1, fontWeight: theme.font.weight.semiBold, minWidth: 140 }}>
          {isNote ? 'Notitie toevoegen' : 'Volgende stap plannen'}
        </Text>
        <div role="toolbar" aria-label="Soort stap" style={{ display: 'flex', gap: theme.spacing[1] }}>
          {TYPES.map(({ value, label: typeLabel, Icon }) => (
            <IconAction
              key={value}
              label={value === 'NOTITIE' ? 'Notitie toevoegen' : `${typeLabel} plannen`}
              icon={<Icon size={16} />}
              isActive={type === value}
              onClick={() => choose(value)}
            />
          ))}
        </div>
      </div>
      {type !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[3] }}>
          <Field.Root style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
            <Field.Label style={label}>Titel</Field.Label>
            <Input
              autoFocus
              placeholder={suggestion}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') save();
                if (event.key === 'Escape') setType(null);
              }}
            />
          </Field.Root>
          <Field.Root style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
            <Field.Label style={label}>{isNote ? 'Tekst' : 'Notitie (optioneel)'}</Field.Label>
            <Textarea autoResize maxRows={6} value={note} onValueChange={setNote} />
          </Field.Root>
          <div style={{ alignItems: 'flex-end', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[3] }}>
            <Field.Root style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
              <Field.Label style={label}>{isNote ? 'Datum (mag in het verleden)' : 'Datum en tijd'}</Field.Label>
              <Input type="datetime-local" value={moment} onChange={(event) => setMoment(event.target.value)} />
            </Field.Root>
            <div style={{ display: 'flex', gap: theme.spacing[2], marginLeft: 'auto' }}>
              <Button size="sm" variant="solid" color="accent" disabled={!canSave} onClick={save}>
                {isNote ? 'Opslaan' : 'Inplannen'}
              </Button>
              <Button size="sm" variant="ghost" color="neutral" onClick={() => setType(null)}>
                Annuleren
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
