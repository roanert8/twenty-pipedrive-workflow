type Link = { primaryLinkUrl: string | null } | null;
type Email = { primaryEmail: string | null } | null;

export type ContactPhones = {
  primaryPhoneNumber: string | null;
  primaryPhoneCallingCode: string | null;
  additionalPhones?: { number?: string | null; callingCode?: string | null }[] | null;
} | null;

// sector, algemeenEmail en vastNummer staan niet in de getypeerde client en komen via REST binnen.
export type DealContact = {
  pointOfContact: {
    jobTitle: string | null;
    emails: Email;
    phones: ContactPhones;
    linkedinLink: Link;
  } | null;
  company: {
    domainName: Link;
    linkedinLink: Link;
    address: {
      addressStreet1: string | null;
      addressPostcode: string | null;
      addressCity: string | null;
    } | null;
    sector: string | null;
    algemeenEmail: Email;
    vastNummer: ContactPhones;
  } | null;
};
