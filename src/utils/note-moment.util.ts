// Moment van een notitie in de tijdlijn: de eigen datum als die er is, anders de aanmaakdatum.
export const noteMoment = (note: { datum?: string | null; createdAt: string }): string =>
  note.datum && !Number.isNaN(new Date(note.datum).getTime()) ? note.datum : note.createdAt;
