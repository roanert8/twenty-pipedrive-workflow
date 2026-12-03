import { useEffect, useState } from 'react';
import { defineFrontComponent, PageLayoutType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { useSelectedRecordIds } from 'twenty-sdk/front-component';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { CONTACT_CARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { OverviewRows } from 'src/front-components/components/overview-rows';
import { buildDealContactRows } from 'src/front-components/utils/build-deal-contact-rows.util';
import type { DealContact } from 'src/types/deal-contact';
import { twentyRest } from 'src/utils/twenty-rest.util';

const ContactCard = () => {
  const theme = useTheme();
  const dealId = useSelectedRecordIds()[0];
  const [deal, setDeal] = useState<DealContact | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!dealId) return;
    const load = () =>
      twentyRest()
        .getOne<DealContact>(`opportunities/${dealId}`, { depth: 1 })
        .then((loaded) => {
          setDeal(loaded);
          setError(false);
        })
        .catch(() => setError(true));
    load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [dealId]);

  const rows = deal ? buildDealContactRows(deal) : null;

  return (
    <div
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[2],
        padding: theme.spacing[3],
        width: '100%',
      }}
    >
      {error && (
        <Text style={{ color: theme.font.color.secondary }}>
          Contactgegevens konden niet worden geladen.
        </Text>
      )}
      {rows && <OverviewRows rows={rows.company} />}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: CONTACT_CARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'contactkaart',
  description: 'Adres, algemene e-mail en LinkedIn van het bedrijf, live uit Twenty.',
  component: ContactCard,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [STANDARD_OBJECT.opportunity.universalIdentifier],
  },
});
