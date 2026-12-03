// Opgeslagen open/dicht-stand per sectie; alles wat geen geldige stand is, wordt genegeerd.
export const parseSectionState = (raw: string | null | undefined): Record<string, boolean> => {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'),
    );
  } catch {
    return {};
  }
};
