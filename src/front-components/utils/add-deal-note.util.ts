import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

const TITLE_LENGTH = 60;

// De eerste regel wordt de titel, de rest de inhoud (losse regels als alinea's).
export const addDealNote = async (
  recordId: string,
  text: string,
  targetField: 'targetOpportunityId' | 'targetProjectId' = 'targetOpportunityId',
): Promise<void> => {
  const rest = twentyRest();
  const [firstLine, ...others] = text.trim().split('\n');
  const body = others.join('\n').trim();
  const note = await rest.create<{ id: string }>('notes', {
    title: firstLine.slice(0, TITLE_LENGTH),
    bodyV2: {
      blocknote: null,
      markdown: body === '' ? firstLine.slice(TITLE_LENGTH) : body.replace(/\n+/g, '\n\n'),
    },
  });
  try {
    await rest.create('noteTargets', { noteId: note.id, [targetField]: recordId });
  } catch (linkError) {
    // Geen losse notitie laten staan: een nieuwe poging maakt er anders een tweede.
    try {
      await rest.softDelete(`notes/${note.id}`);
    } catch {
      throw new UserFacingError(
        'De notitie is niet aan de deal gekoppeld en kon niet worden opgeruimd. Verwijder de losse notitie handmatig.',
      );
    }
    throw linkError;
  }
};
