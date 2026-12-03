import {
  GROOTTE_LABELS,
  SECTOR_LABELS,
  ZEKERHEID_LABELS,
} from 'src/constants/lead-overview-labels';
import type { LeadCompanyView } from 'src/front-components/utils/resolve-lead-company.util';
import type { OverviewRow } from 'src/types/lead-overview';
import { shortUrl, withProtocol } from 'src/utils/link-format.util';

const urlRow = (label: string, url: string | null | undefined): OverviewRow[] =>
  url ? [{ label, text: shortUrl(url), href: withProtocol(url) }] : [];

const textRow = (label: string, text: string | null | undefined): OverviewRow[] =>
  text?.trim() ? [{ label, text: text.trim() }] : [];

const selectRow = (
  label: string,
  value: string | null | undefined,
  labels: Record<string, string>,
): OverviewRow[] => (value ? [{ label, text: labels[value] ?? value }] : []);

const addressText = (company: LeadCompanyView) => {
  const city = [company.postcode, company.city].filter(Boolean).join(' ');
  return [company.street, city].filter(Boolean).join(', ') || null;
};

const phoneRow = (label: string, phone: LeadCompanyView['generalPhone']): OverviewRow[] => {
  if (!phone) return [];
  const number = `${phone.callingCode}${phone.number}`;
  return [{ label, text: number, href: `tel:${number.replace(/\s/g, '')}` }];
};

const emailRow = (label: string, email: string | null): OverviewRow[] =>
  email ? [{ label, text: email, href: `mailto:${email}` }] : [];

export const buildCompanyRows = (company: LeadCompanyView): OverviewRow[] => [
  ...(company.name
    ? [
        {
          label: 'Naam',
          text: company.name,
          ...(company.id
            ? { record: { objectNameSingular: 'company', objectRecordId: company.id } }
            : {}),
        },
      ]
    : []),
  ...urlRow('Website', company.website),
  // Met straat het volledige adres; anders alleen de plaats.
  ...(company.street ? textRow('Adres', addressText(company)) : textRow('Plaats', company.city)),
  ...phoneRow('Algemeen nummer', company.generalPhone),
  ...emailRow('Algemeen e-mail', company.generalEmail),
  ...textRow('KVK', company.kvkNummer),
  ...selectRow('Grootte', company.grootte, GROOTTE_LABELS),
  ...selectRow('Zekerheid grootte', company.zekerheidGrootte, ZEKERHEID_LABELS),
  ...selectRow('Sector', company.sector, SECTOR_LABELS),
  ...urlRow('LinkedIn', company.linkedin),
];
