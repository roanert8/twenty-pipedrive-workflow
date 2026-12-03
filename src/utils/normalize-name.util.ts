// Hoofdletters en dubbele spaties tellen niet mee bij het vergelijken van namen.
export const normalizeName = (value: string | null | undefined): string =>
  (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
