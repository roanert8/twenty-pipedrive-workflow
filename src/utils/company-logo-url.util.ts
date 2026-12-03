// Zelfde logobron als Twenty's eigen bedrijfsavatars.
export const companyLogoUrl = (domain: string | null | undefined): string | null => {
  if (!domain) return null;
  const host = domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .split('/')[0];
  return host ? `https://twenty-icons.com/${host}` : null;
};
