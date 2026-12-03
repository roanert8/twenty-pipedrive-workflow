const COLORS = ['blue', 'green', 'orange', 'purple', 'turquoise', 'sky', 'yellow', 'pink', 'red', 'gray'] as const;

// Eén bron voor de keuzes van lead en deal, zodat ze niet uit elkaar lopen.
export const selectOptionsFromLabels = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label], position) => ({
    position,
    label,
    value,
    color: COLORS[position % COLORS.length],
  }));
