import { defineFrontComponent } from 'twenty-sdk/define';
import { Command, enqueueSnackbar } from 'twenty-sdk/front-component';

import { ENROW_AAN } from 'src/constants/enrow';
import { LEAD_ENROW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/lead-identifiers';

const EnrowPhone = () => {
  const execute = async () => {
    if (!ENROW_AAN) {
      await enqueueSnackbar({
        message: 'Enrow is nog niet ingeschakeld: er moeten eerst credits komen.',
        variant: 'info',
        duration: 8_000,
      });
      return;
    }
    // Aanzetten: hier de aanvraag voor de selectie starten, via een n8n-vlag zoals bij Verrijken.
    await enqueueSnackbar({
      message: 'De aanvraag via Enrow is nog niet gebouwd.',
      variant: 'error',
      duration: 8_000,
    });
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: LEAD_ENROW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'lead-06-via-enrow',
  description: 'Zoekt een 06-nummer via Enrow. Nog niet actief.',
  isHeadless: true,
  component: EnrowPhone,
});
