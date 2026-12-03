const VERB: Record<string, string> = {
  BELLEN: 'Bellen met',
  MEETING: 'Meeting met',
  EMAIL: 'E-mail aan',
  TAAK: 'Opvolgen:',
};

// Voorstel voor de titel, als placeholder in het formulier en als titel als het veld leeg blijft.
export const stepSuggestion = (type: string, subject: string): string =>
  `${VERB[type] ?? 'Opvolgen:'} ${subject.trim() || 'contact'}`;
