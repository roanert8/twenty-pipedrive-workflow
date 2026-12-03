import type { DealContact } from 'src/types/deal-contact';
import type { OverviewRow } from 'src/types/lead-overview';
import { shortUrl, withProtocol } from 'src/utils/link-format.util';

const EMPTY = '-';

const textRow = (label: string, text: string | null | undefined): OverviewRow => ({
  label,
  text: text?.trim() || EMPTY,
});

const emailRow = (label: string, email: string | null | undefined): OverviewRow => {
  const address = email?.trim();
  return address ? { label, text: address, href: `mailto:${address}` } : textRow(label, null);
};

const urlRow = (label: string, url: string | null | undefined): OverviewRow =>
  url?.trim() ? { label, text: shortUrl(url), href: withProtocol(url) } : textRow(label, null);

const addressText = (address: NonNullable<DealContact['company']>['address']) => {
  const city = [address?.addressPostcode, address?.addressCity]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ');
  return [address?.addressStreet1?.trim(), city].filter(Boolean).join(', ');
};

// Alleen wat niet al in Lead-gegevens op de deal staat: adres, algemene e-mail en LinkedIn van het bedrijf.
// E-mail, mobiel, LinkedIn en functie van de persoon en sector, website en algemeen nummer van het bedrijf
// staan als dealvelden in Lead-gegevens.
export const buildDealContactRows = ({ company }: DealContact) => ({
  company: [
    textRow('Adres', addressText(company?.address ?? null)),
    emailRow('Algemene e-mail', company?.algemeenEmail?.primaryEmail),
    urlRow('LinkedIn', company?.linkedinLink?.primaryLinkUrl),
  ],
});
