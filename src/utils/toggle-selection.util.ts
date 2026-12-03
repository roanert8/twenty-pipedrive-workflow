// Gewone klik wisselt één regel; shift-klik selecteert alles tussen het vorige ankerpunt en deze regel.
export const toggleSelection = (
  current: ReadonlySet<string>,
  orderedIds: string[],
  id: string,
  anchorId: string | null,
  isRange: boolean,
): Set<string> => {
  const next = new Set(current);
  const from = anchorId === null ? -1 : orderedIds.indexOf(anchorId);
  const to = orderedIds.indexOf(id);
  if (isRange && from !== -1 && to !== -1) {
    const [start, end] = from < to ? [from, to] : [to, from];
    orderedIds.slice(start, end + 1).forEach((item) => next.add(item));
    return next;
  }
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};
