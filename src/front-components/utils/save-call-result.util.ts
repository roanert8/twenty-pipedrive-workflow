import { addDealNote } from 'src/front-components/utils/add-deal-note.util';
import type { DealTask } from 'src/types/deal-task';
import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

// Eerst de beltaak afronden: dat is veilig om te herhalen. De notitie komt als laatste,
// zodat opnieuw proberen nooit een tweede notitie geeft.
export const saveCallResult = async (
  dealId: string,
  result: string,
  callTask: DealTask | null,
): Promise<void> => {
  const rest = twentyRest();
  if (callTask) await rest.update(`tasks/${callTask.id}`, { status: 'DONE' });

  try {
    await addDealNote(dealId, `Gebeld: ${result}`);
  } catch (noteError) {
    if (!callTask) throw noteError;
    try {
      await rest.update(`tasks/${callTask.id}`, { status: callTask.status });
    } catch {
      throw new UserFacingError(
        'De notitie is niet opgeslagen en de beltaak staat op afgerond. Probeer het opnieuw om de notitie alsnog toe te voegen.',
      );
    }
    throw noteError;
  }
};
