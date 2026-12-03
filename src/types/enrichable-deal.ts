// Een deal zoals REST hem met depth=1 teruggeeft: alleen wat nodig is om een lead te maken.
export type EnrichableDeal = {
  id: string;
  name: string | null;
  company: {
    name: string | null;
    domainName: { primaryLinkUrl: string | null } | null;
  } | null;
  pointOfContact: {
    name: { firstName: string | null; lastName: string | null } | null;
    jobTitle: string | null;
    emails: { primaryEmail: string | null } | null;
    linkedinLink: { primaryLinkUrl: string | null } | null;
  } | null;
};
