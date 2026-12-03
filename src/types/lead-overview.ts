type Link = { primaryLinkUrl: string | null } | null;

export type LeadPhones = {
  primaryPhoneNumber: string | null;
  primaryPhoneCallingCode: string | null;
} | null;

// grootte, zekerheidGrootte, sector, techstack en bedrijf zijn werkruimtevelden:
// ze staan niet in de app en komen via REST binnen.
export type LeadCompany = {
  id: string;
  name: string | null;
  domainName: Link;
  address: {
    addressStreet1?: string | null;
    addressPostcode?: string | null;
    addressCity: string | null;
  } | null;
  // Algemene contactgegevens van het bedrijf (app-velden op company).
  algemeenEmail?: { primaryEmail: string | null } | null;
  vastNummer?: LeadPhones;
  kvkNummer?: string | null;
  grootte: string | null;
  zekerheidGrootte: string | null;
  sector: string | null;
  techstack: string | null;
  linkedinLink: Link;
};

export type LeadOverviewRecord = {
  id: string;
  naam: { firstName: string; lastName: string } | null;
  functie: string | null;
  email: { primaryEmail: string | null } | null;
  mobiel: LeadPhones;
  vastNummer: LeadPhones;
  linkedin: Link;
  bedrijfsnaam: string | null;
  bedrijfsdomein: string | null;
  bedrijf?: LeadCompany | null;
  leadstatus: string | null;
  verrijkingsstatus: string | null;
  verrijktOp: string | null;
  verrijkingsbron: string | null;
  herkomstMobiel: string | null;
  importbron: string | null;
  nietBenaderen: boolean | null;
};

export type LeadNote = {
  id: string;
  title: string | null;
  createdAt: string;
  datum?: string | null;
  body: string | null;
};

export type OverviewRow = {
  label: string;
  text: string;
  href?: string;
  record?: { objectNameSingular: string; objectRecordId: string };
  isAlert?: boolean;
};
