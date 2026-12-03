import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

// Eigen datum van een notitie: zo kan een notitie met terugwerkende kracht op de juiste plek in de
// tijdlijn staan. Leeg = de aanmaakdatum telt.
export default defineField({
  universalIdentifier: '95ed3ef4-4766-4cf5-91f2-138e0a598836',
  objectUniversalIdentifier: STANDARD_OBJECT.note.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'datum',
  label: 'Datum',
  icon: 'IconCalendar',
  description: 'Waar de notitie in de tijdlijn staat; leeg = aanmaakdatum.',
  isNullable: true,
});
