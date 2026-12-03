// Kale url zonder protocol, www en afsluitende slash, in kleine letters.
export const normalizeUrl = (value: string | null | undefined): string | null => {
  const url = (value ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
  return url === '' ? null : url;
};
