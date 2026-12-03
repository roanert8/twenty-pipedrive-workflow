const time = (value: string | null | undefined) => {
  const parsed = value ? new Date(value).getTime() : Number.NaN;
  return Number.isNaN(parsed) ? 0 : parsed;
};

// Sinds wanneer de deal in zijn huidige fase staat: het laatste van faseSinds (fasebalk),
// de laatste fasewissel in de tijdlijn (ook wissels op het bord) en het aanmaken van de deal.
export const stageSince = ({
  faseSinds,
  lastStageChange,
  createdAt,
}: {
  faseSinds: string | null | undefined;
  lastStageChange: number;
  createdAt: string;
}): number => Math.max(time(faseSinds), lastStageChange, time(createdAt));
