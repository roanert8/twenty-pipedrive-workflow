const pad = (value: number) => String(value).padStart(2, '0');

// ISO-tijd naar de waarde van een <input type="datetime-local"> in de tijdzone van de browser.
export const toLocalDatetimeInput = (iso: string | null | undefined): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
