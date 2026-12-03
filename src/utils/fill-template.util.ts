export const fillTemplate = (
  text: string,
  values: { voornaam: string; bedrijf: string },
): string =>
  text.replace(/\{voornaam\}/g, values.voornaam).replace(/\{bedrijf\}/g, values.bedrijf);
