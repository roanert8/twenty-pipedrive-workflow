const DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Amsterdam',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// 'YYYY-MM-DD' in Nederlandse tijd; vergelijkbaar als tekst.
export const amsterdamDay = (date: Date | string): string =>
  DAY_FORMAT.format(typeof date === 'string' ? new Date(date) : date);
