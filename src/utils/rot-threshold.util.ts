import { ROT_STANDAARD } from 'src/constants/rot-identifiers';

type Drempel = { fase: string | null; dagen: number | null };

const valid = (dagen: number | null | undefined): dagen is number =>
  typeof dagen === 'number' && Number.isFinite(dagen) && dagen > 0;

// Drempel voor een fase: eigen waarde, anders STANDAARD, anders geen (dan rot er niets).
export const rotThreshold = (stage: string, drempels: Drempel[]): number | null => {
  const own = drempels.find((item) => item.fase === stage)?.dagen;
  if (valid(own)) return own;
  const fallback = drempels.find((item) => item.fase === ROT_STANDAARD)?.dagen;
  return valid(fallback) ? fallback : null;
};
