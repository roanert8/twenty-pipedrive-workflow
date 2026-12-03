// Fout met een tekst die de gebruiker kan lezen en waar hij iets mee kan.
export class UserFacingError extends Error {}

export const userFacingMessage = (error: unknown, fallback: string): string =>
  error instanceof UserFacingError ? error.message : fallback;
