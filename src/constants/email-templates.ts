// Voorlopige sjablonen; {voornaam} en {bedrijf} worden ingevuld vanuit de deal.
export const EMAIL_TEMPLATES = [
  {
    id: 'opvolging',
    label: 'Opvolging',
    subject: 'Ons gesprek, {bedrijf}',
    body: 'Hoi {voornaam},\n\nBedankt voor het prettige gesprek. Ik hoor graag hoe jullie er bij {bedrijf} tegenaan kijken.\n\nMet vriendelijke groet',
  },
  {
    id: 'niet-bereikt',
    label: 'Niet bereikt',
    subject: 'Geprobeerd te bellen',
    body: 'Hoi {voornaam},\n\nIk heb je zojuist geprobeerd te bellen, maar kreeg je niet te pakken. Wanneer komt het je uit om even te spreken?\n\nMet vriendelijke groet',
  },
  {
    id: 'aanbod',
    label: 'Aanbod nabellen',
    subject: 'Aanbod voor {bedrijf}',
    body: 'Hoi {voornaam},\n\nHeb je het aanbod voor {bedrijf} al kunnen bekijken? Ik licht het graag toe.\n\nMet vriendelijke groet',
  },
];
