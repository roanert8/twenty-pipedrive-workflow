export const matchProjectSearch = (
  query: string,
  project: { name: string; bedrijf?: { name: string } | null; volgendeStap?: string | null },
): boolean => {
  const needle = query.trim().toLowerCase();
  if (needle === '') return false;
  return [project.name, project.bedrijf?.name, project.volgendeStap].some((value) =>
    value?.toLowerCase().includes(needle),
  );
};
