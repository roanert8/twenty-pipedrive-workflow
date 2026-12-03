type Record_ = { id: string; fase: string | null; dagen: number | null };

export type RotChange =
  | { kind: 'create'; fase: string; dagen: number }
  | { kind: 'update'; id: string; dagen: number | null };

const parseDays = (value: string): number | null => {
  const days = Number.parseInt(value.trim(), 10);
  return Number.isFinite(days) && days > 0 ? days : null;
};

// Wat er opgeslagen moet worden: alleen gewijzigde fases. Een leeg veld wist de waarde
// (de fase valt dan terug op STANDAARD); een leeg veld zonder record doet niets.
export const rotChanges = (records: Record_[], values: Record<string, string>): RotChange[] =>
  Object.entries(values).flatMap(([fase, value]): RotChange[] => {
    const dagen = parseDays(value);
    const existing = records.find((record) => record.fase === fase);
    if (existing) return existing.dagen === dagen ? [] : [{ kind: 'update', id: existing.id, dagen }];
    return dagen === null ? [] : [{ kind: 'create', fase, dagen }];
  });
