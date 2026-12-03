// Geen imports met runtime-code: het backfill-script in scripts/ laadt dit bestand rechtstreeks in Node.

const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  if ('primaryEmail' in record) return isEmpty(record.primaryEmail);
  if ('primaryPhoneNumber' in record) return isEmpty(record.primaryPhoneNumber);
  if ('primaryLinkUrl' in record) return isEmpty(record.primaryLinkUrl);
  if ('firstName' in record || 'lastName' in record) {
    return isEmpty(record.firstName) && isEmpty(record.lastName);
  }
  return false;
};

// Alleen de velden die op de deal nog leeg zijn: een ingevuld dealveld blijft altijd staan.
export const onlyEmptyDealFields = (
  deal: Record<string, unknown>,
  fields: Record<string, unknown>,
): Record<string, unknown> =>
  Object.fromEntries(Object.entries(fields).filter(([name]) => isEmpty(deal[name])));
