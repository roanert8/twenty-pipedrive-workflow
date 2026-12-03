import { twentyRest } from 'src/utils/twenty-rest.util';

type DealOutcome = { uitkomst: string; verliesreden: string | null };

// Spiegelbeeld van moveProjectToNewBusiness: eerst het project terug, dan de deal.
export const undoMoveProject = async (
  projectId: string,
  dealId: string,
  previous: DealOutcome,
): Promise<void> => {
  const rest = twentyRest();
  await rest.restore(`projects/${projectId}`);
  try {
    await rest.update(`opportunities/${dealId}`, previous);
  } catch (dealError) {
    await rest.softDelete(`projects/${projectId}`);
    throw dealError;
  }
};
