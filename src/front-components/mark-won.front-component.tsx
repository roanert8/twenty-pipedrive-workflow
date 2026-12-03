import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
} from 'twenty-sdk/front-component';

import { WON_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { markDealWon } from 'src/front-components/utils/mark-deal-won.util';
import { UserFacingError, userFacingMessage } from 'src/utils/user-facing-error.util';

const MarkWon = () => {
  const ids = useSelectedRecordIds();

  const execute = async () => {
    const results = await Promise.allSettled(ids.map(markDealWon));
    const failure = results.find((result) => result.status === 'rejected');

    if (failure !== undefined) {
      await enqueueSnackbar({
        message: userFacingMessage(
          failure.reason,
          'Gewonnen zetten is niet gelukt. De deal is niet gewijzigd.',
        ),
        variant: 'error',
        detailedMessage:
          failure.reason instanceof Error && !(failure.reason instanceof UserFacingError)
            ? failure.reason.message
            : undefined,
      });
      return;
    }

    const outcomes = results.flatMap((result) =>
      result.status === 'fulfilled' ? [result.value.projectOutcome] : [],
    );
    await enqueueSnackbar({
      message: outcomes.includes('created')
        ? 'Gewonnen, project aangemaakt'
        : outcomes.includes('restored')
          ? 'Gewonnen, project teruggezet uit de prullenbak'
          : 'Gewonnen, project bestond al',
      variant: 'success',
    });
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: WON_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-gewonnen',
  description: 'Zet de deal op Gewonnen en maakt één project.',
  isHeadless: true,
  component: MarkWon,
});
