import { useState } from 'react';
import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { saveCallResult } from 'src/front-components/utils/save-call-result.util';
import type { DealTask } from 'src/types/deal-task';
import { userFacingMessage } from 'src/utils/user-facing-error.util';

const RESULTS = ['Bereikt', 'Geen gehoor', 'Terugbellen'];

type Props = {
  dealId: string;
  callTask: DealTask | null;
  onDone: () => void;
  onCancel: () => void;
};

// Legt het belresultaat vast als notitie (komt zo in de geschiedenis) en rondt de open beltaak af.
export const CallResult = ({ dealId, callTask, onDone, onCancel }: Props) => {
  const theme = useTheme();
  const [saving, setSaving] = useState(false);

  const choose = async (result: string) => {
    setSaving(true);
    try {
      await saveCallResult(dealId, result, callTask);
      onDone();
    } catch (error) {
      setSaving(false);
      await enqueueSnackbar({
        message: userFacingMessage(error, 'Belresultaat opslaan is niet gelukt. Probeer het opnieuw.'),
        variant: 'error',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[2] }}>
      <Text style={{ fontWeight: theme.font.weight.medium }}>Hoe ging het gesprek?</Text>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing[1] }}>
        {RESULTS.map((result) => (
          <Button
            key={result}
            size="sm"
            variant="soft"
            color="neutral"
            disabled={saving}
            onClick={() => choose(result)}
          >
            {result}
          </Button>
        ))}
        <Button size="sm" variant="ghost" color="neutral" disabled={saving} onClick={onCancel}>
          Annuleren
        </Button>
      </div>
    </div>
  );
};
