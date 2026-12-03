// Percentage afgeronde taken; een project zonder taken staat op 0.
export const projectProgress = (doneCount: number, totalCount: number): number =>
  totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
