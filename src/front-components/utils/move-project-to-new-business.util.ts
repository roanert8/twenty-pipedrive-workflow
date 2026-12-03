import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

type DealOutcome = { uitkomst: string; verliesreden: string | null };

// Eerst het project in de prullenbak (omkeerbaar), dan de deal. Mislukt de deal, dan komt het
// project terug, zodat er nooit iets half blijft staan.
export const moveProjectToNewBusiness = async (
  projectId: string,
  dealId: string,
): Promise<DealOutcome> => {
  const rest = twentyRest();
  const deal = await rest.getOne<DealOutcome>(`opportunities/${dealId}`, { depth: 0 });
  const previous = { uitkomst: deal.uitkomst, verliesreden: deal.verliesreden };
  await rest.softDelete(`projects/${projectId}`);
  try {
    await rest.update(`opportunities/${dealId}`, { uitkomst: 'OPEN', verliesreden: null });
  } catch (dealError) {
    try {
      await rest.restore(`projects/${projectId}`);
    } catch {
      throw new UserFacingError(
        'De deal is niet teruggezet en het project staat in de prullenbak. Haal het daar terug.',
      );
    }
    throw dealError;
  }
  return previous;
};
