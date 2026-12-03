// 09:00 Nederlandse tijd op de gegeven dag ('YYYY-MM-DD') als ISO-moment.
export const amsterdamNineAm = (day: string): string => {
  const utcGuess = new Date(`${day}T09:00:00.000Z`);
  const hourInAmsterdam = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Amsterdam',
      hour: '2-digit',
      hour12: false,
    }).format(utcGuess),
  );
  return new Date(utcGuess.getTime() - (hourInAmsterdam - 9) * 3_600_000).toISOString();
};
