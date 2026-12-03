// Kaal domein in kleine letters, zodat https://www.Voorbeeld.nl/x en voorbeeld.nl gelijk zijn.
export const normalizeDomain = (value: string | null | undefined): string | null => {
  const host = (value ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];
  return host === '' ? null : host;
};
