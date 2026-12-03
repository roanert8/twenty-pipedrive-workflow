// Vervaldatum van de eerstvolgende open taak, zoals n8n die in volgendeTaak zet (zonder datum: geen).
export const nextDueAt = (openTasks: { dueAt: string | null }[]): string | null =>
  openTasks
    .map((task) => task.dueAt)
    .filter((dueAt): dueAt is string => dueAt !== null && !Number.isNaN(new Date(dueAt).getTime()))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] ?? null;
