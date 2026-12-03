import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  closeSidePanel,
  enqueueSnackbar,
  useSelectedObjectMetadata,
  useSelectedRecordIds,
} from 'twenty-sdk/front-component';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { LOST_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { loadFieldOptions } from 'src/front-components/utils/load-field-options.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

type Reason = { value: string; label: string; position?: number };

const FALLBACK_REASONS: Reason[] = [
  { value: 'TE_DUUR', label: 'Te duur' },
  { value: 'GEEN_BUDGET', label: 'Geen budget' },
  { value: 'GEEN_BEHOEFTE', label: 'Geen behoefte' },
  { value: 'CONCURRENT_GEKOZEN', label: 'Concurrent gekozen' },
  { value: 'GEEN_REACTIE', label: 'Geen reactie' },
  { value: 'ANDERS', label: 'Anders' },
];

const MarkLost = () => {
  const theme = useTheme();
  const ids = useSelectedRecordIds();
  const objectMetadata = useSelectedObjectMetadata();
  const [reasons, setReasons] = useState<Reason[]>(FALLBACK_REASONS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!objectMetadata?.id) return;
    loadFieldOptions(objectMetadata.id, 'verliesreden')
      .then((loaded) => {
        if (loaded.length > 0) setReasons(loaded);
      })
      .catch(() => undefined);
  }, [objectMetadata?.id]);

  const choose = async (reason: Reason) => {
    setSaving(true);
    setError(null);
    try {
      const rest = twentyRest();
      await Promise.all(
        ids.map((id) =>
          rest.update(`opportunities/${id}`, {
            uitkomst: 'VERLOREN',
            verliesreden: reason.value,
          }),
        ),
      );
      await enqueueSnackbar({
        message: `Verloren: ${reason.label}`,
        variant: 'success',
      });
      await closeSidePanel();
    } catch {
      setError('Opslaan is niet gelukt. Probeer het opnieuw.');
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[2],
        padding: theme.spacing[3],
      }}
    >
      <Text>Waarom is deze deal verloren?</Text>
      {error !== null && <Text style={{ color: theme.color.red }}>{error}</Text>}
      {reasons.map((reason) => (
        <Button
          key={reason.value}
          variant="soft"
          color="neutral"
          fullWidth
          disabled={saving}
          onClick={() => choose(reason)}
        >
          {reason.label}
        </Button>
      ))}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: LOST_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-verloren',
  description: 'Zet de deal op Verloren met een reden.',
  component: MarkLost,
});
