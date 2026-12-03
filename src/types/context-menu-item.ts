// Eén regel in een rechtermuisklikmenu van de app.
export type ContextMenuItem = {
  label: string;
  onSelect: () => void;
  // Rood en met een bevestigingsstap in het menu zelf.
  isDanger?: boolean;
  // Streep boven deze regel, om groepen te scheiden (snelle acties bovenaan).
  isSeparated?: boolean;
  isDisabled?: boolean;
};
