import { useEffect, useState } from 'react';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { BriefingDocument } from 'src/front-components/components/briefing-document';
import { pickLeadBriefing } from 'src/front-components/utils/pick-lead-briefing.util';
import type { BriefingFact } from 'src/types/briefing-fact';
import type { LeadNote } from 'src/types/lead-overview';

const REFRESH_MS = 30_000;

type Props = {
  recordId: string | undefined;
  load: (recordId: string) => Promise<LeadNote[]>;
  // Kerngegevens bovenaan, uit de velden van de deal of lead.
  loadFacts: (recordId: string) => Promise<BriefingFact[]>;
  emptyText: string;
};

export const BriefingTab = ({ recordId, load, loadFacts, emptyText }: Props) => {
  const theme = useTheme();
  const [notes, setNotes] = useState<LeadNote[] | null>(null);
  const [error, setError] = useState(false);
  const [facts, setFacts] = useState<BriefingFact[]>([]);

  useEffect(() => {
    if (!recordId) return;
    let active = true;
    loadFacts(recordId)
      .then((loaded) => {
        if (active) setFacts(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [recordId, loadFacts]);

  useEffect(() => {
    if (!recordId) return;
    let active = true;
    const refresh = () =>
      load(recordId)
        .then((loaded) => {
          if (!active) return;
          setNotes(loaded);
          setError(false);
        })
        .catch(() => {
          if (active) setError(true);
        });
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [recordId, load]);

  const muted = { color: theme.font.color.secondary };
  const { briefing } = pickLeadBriefing(notes ?? []);

  return (
    <div style={{ boxSizing: 'border-box', padding: theme.spacing[3], width: '100%' }}>
      {error && <Text style={muted}>De briefing kon niet worden geladen.</Text>}
      {!error && !notes && <Text style={muted}>Laden…</Text>}
      {!error && notes && !briefing && <Text style={muted}>{emptyText}</Text>}
      {briefing && <BriefingDocument note={briefing} facts={facts} />}
    </div>
  );
};
