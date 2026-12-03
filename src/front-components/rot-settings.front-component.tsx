import { useEffect, useState } from 'react';
import { defineSettingsFrontComponent } from 'twenty-sdk/define';
import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { Button, Input } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { ROT_SETTINGS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER, ROT_STANDAARD } from 'src/constants/rot-identifiers';
import type { FieldOption } from 'src/front-components/utils/load-field-options.util';
import { loadOpportunityStages } from 'src/front-components/utils/load-opportunity-stages.util';
import { rotChanges } from 'src/utils/rot-changes.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

type Drempel = { id: string; fase: string | null; dagen: number | null };

// Instellingen > Rottende deals: per fase na hoeveel dagen een deal als stil wordt gemarkeerd.
const RotSettings = () => {
  const theme = useTheme();
  const [stages, setStages] = useState<FieldOption[] | null>(null);
  const [records, setRecords] = useState<Drempel[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const load = async () => {
    const [loadedStages, loadedRecords] = await Promise.all([
      loadOpportunityStages(),
      twentyRest().list<Drempel>('rotDrempels', { depth: 0 }),
    ]);
    setStages(loadedStages);
    setRecords(loadedRecords);
    setValues(
      Object.fromEntries(
        [ROT_STANDAARD, ...loadedStages.map((stage) => stage.value)].map((fase) => [
          fase,
          String(loadedRecords.find((record) => record.fase === fase)?.dagen ?? ''),
        ]),
      ),
    );
  };

  useEffect(() => {
    load().catch(() => setError(true));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const rest = twentyRest();
      for (const change of rotChanges(records, values)) {
        if (change.kind === 'create') {
          await rest.create('rotDrempels', { fase: change.fase, dagen: change.dagen });
        } else {
          await rest.update(`rotDrempels/${change.id}`, { dagen: change.dagen });
        }
      }
      await enqueueSnackbar({ message: 'Drempels opgeslagen', variant: 'success' });
      await load();
    } catch {
      await enqueueSnackbar({ message: 'Opslaan is niet gelukt', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const row = (fase: string, label: string, hint?: string) => (
    <div
      key={fase}
      style={{
        alignItems: 'center',
        display: 'grid',
        gap: theme.spacing[3],
        gridTemplateColumns: 'minmax(0, 1fr) 96px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <Text style={{ fontWeight: theme.font.weight.medium }}>{label}</Text>
        {hint && <Text style={{ color: theme.font.color.secondary }}>{hint}</Text>}
      </div>
      <Input
        type="number"
        min={1}
        aria-label={`Dagen voor ${label}`}
        placeholder={fase === ROT_STANDAARD ? 'geen' : 'standaard'}
        value={values[fase] ?? ''}
        onChange={(event) => setValues((current) => ({ ...current, [fase]: event.target.value }))}
      />
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[5], maxWidth: 560, padding: theme.spacing[4] }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
        <Text style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semiBold }}>Rottende deals</Text>
        <Text style={{ color: theme.font.color.secondary }}>
          Na hoeveel dagen in dezelfde fase een deal als stil wordt gemarkeerd. Leeg betekent: de standaardwaarde.
        </Text>
      </div>
      {error && <Text style={{ color: theme.color.red }}>De instellingen konden niet worden geladen.</Text>}
      {stages === null && !error && <Text style={{ color: theme.font.color.secondary }}>Laden…</Text>}
      {stages !== null && (
        <>
          {row(ROT_STANDAARD, 'Standaard', 'Geldt voor elke fase zonder eigen waarde')}
          <div style={{ borderTop: `1px solid ${theme.border.color.light}` }} />
          {stages.map((stage) => row(stage.value, stage.label))}
          <div>
            <Button variant="solid" color="accent" loading={saving} disabled={saving} onClick={save}>
              Opslaan
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default defineSettingsFrontComponent({
  universalIdentifier: ROT_SETTINGS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'rottende-deals-instellingen',
  description: 'Drempel in dagen per fase waarna een deal als stil wordt gemarkeerd.',
  component: RotSettings,
});
