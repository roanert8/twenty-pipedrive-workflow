import { useCallback, useEffect, useState } from 'react';
import { defineFrontComponent, PageLayoutType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { AppPath, navigate, useSelectedRecordIds } from 'twenty-sdk/front-component';
import { IconCheck, IconMail, IconNotes, IconTimelineEvent } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { HISTORY_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import {
  type HistoryItem,
  loadDealHistory,
} from 'src/front-components/utils/load-deal-history.util';

const PAGE_SIZE = 15;
const ICONS = {
  NOTE: IconNotes,
  TASK: IconCheck,
  MAIL: IconMail,
  STAGE: IconTimelineEvent,
};
const RECORD_OBJECT: Partial<Record<HistoryItem['kind'], string>> = {
  NOTE: 'note',
  TASK: 'task',
};

const DATE_FORMAT = new Intl.DateTimeFormat('nl-NL', {
  timeZone: 'Europe/Amsterdam',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DealHistory = () => {
  const theme = useTheme();
  const dealId = useSelectedRecordIds()[0];
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const load = useCallback(async () => {
    if (!dealId) return;
    try {
      setItems(await loadDealHistory(dealId));
      setError(false);
    } catch {
      setError(true);
    }
  }, [dealId]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const muted = { color: theme.font.color.secondary };

  return (
    <div
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[3],
        padding: theme.spacing[3],
        width: '100%',
      }}
    >
      {error && <Text style={muted}>Geschiedenis kon niet worden geladen.</Text>}
      {items !== null && items.length === 0 && (
        <Text style={muted}>Nog geen geschiedenis.</Text>
      )}
      {(items ?? []).slice(0, visible).map((item) => {
        const Icon = ICONS[item.kind];
        const objectName = RECORD_OBJECT[item.kind];
        return (
          <div
            key={item.id}
            style={{
              display: 'grid',
              gap: theme.spacing[2],
              gridTemplateColumns: 'auto minmax(0, 1fr) auto',
            }}
          >
            <Icon size={16} color={theme.font.color.tertiary} aria-hidden />
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1], minWidth: 0 }}>
              {objectName && item.recordId ? (
                <Button
                  variant="link"
                  color="inherit"
                  style={{ alignSelf: 'flex-start', maxWidth: '100%' }}
                  onClick={() =>
                    navigate(AppPath.RecordShowPage, {
                      objectNameSingular: objectName,
                      objectRecordId: item.recordId as string,
                    })
                  }
                >
                  {item.title}
                </Button>
              ) : (
                <Text truncate title={item.title}>
                  {item.title}
                </Text>
              )}
              {item.detail && (
                <Text style={{ ...muted, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  {item.detail}
                </Text>
              )}
            </div>
            <Text style={{ ...muted, whiteSpace: 'nowrap' }}>
              {DATE_FORMAT.format(new Date(item.at))}
            </Text>
          </div>
        );
      })}
      {items !== null && items.length > visible && (
        <div>
          <Button
            size="sm"
            variant="ghost"
            color="neutral"
            onClick={() => setVisible((current) => current + PAGE_SIZE)}
          >
            Meer tonen
          </Button>
        </div>
      )}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: HISTORY_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-geschiedenis',
  description: 'Notities, afgeronde taken, mails en fasewissels, zonder systeemregels.',
  component: DealHistory,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [STANDARD_OBJECT.opportunity.universalIdentifier],
  },
});
