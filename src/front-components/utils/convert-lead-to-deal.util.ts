import { CoreApiClient } from 'twenty-client-sdk/core';

import type { LeadDealSource } from 'src/types/lead-deal-source';
import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';
import { dealFieldsFromLead } from 'src/utils/deal-fields-from-lead.util';
import { escapeLike } from 'src/utils/escape-like.util';
import { nextWorkday } from 'src/utils/next-workday.util';
import { normalizeDomain } from 'src/utils/normalize-domain.util';
import { normalizeName } from 'src/utils/normalize-name.util';
import { normalizeUrl } from 'src/utils/normalize-url.util';
import { onlyEmptyDealFields } from 'src/utils/only-empty-deal-fields.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

type Phones = {
  primaryPhoneNumber: string | null;
  primaryPhoneCallingCode: string | null;
  primaryPhoneCountryCode: string | null;
} | null;

export type Lead = LeadDealSource & {
  id: string;
  naam: { firstName: string; lastName: string } | null;
  functie: string | null;
  bedrijfsnaam: string | null;
  bedrijfsdomein: string | null;
  email: { primaryEmail: string | null } | null;
  mobiel: Phones;
  vastNummer: Phones;
  linkedin: { primaryLinkUrl: string | null } | null;
  leadstatus: string | null;
  nietBenaderen: boolean | null;
};

export type ConvertOutcome = 'CREATED' | 'EXISTING_DEAL' | 'DO_NOT_CONTACT' | 'ALREADY_CONVERTED';

type Rest = ReturnType<typeof twentyRest>;

const hasNumber = (phones: Phones) => Boolean(phones?.primaryPhoneNumber);

const CANDIDATES = 100;

const findCompanyByDomain = async (client: CoreApiClient, domain: string): Promise<string | null> => {
  const { companies } = await client.query({
    companies: {
      __args: {
        filter: { domainName: { primaryLinkUrl: { ilike: `%${escapeLike(domain)}%` } } },
        first: CANDIDATES,
      },
      edges: { node: { id: true, domainName: { primaryLinkUrl: true } } },
    },
  });
  const match = companies?.edges?.find(
    (edge: { node: { id: string; domainName?: { primaryLinkUrl?: string | null } | null } }) =>
      normalizeDomain(edge.node.domainName?.primaryLinkUrl) === domain,
  );
  return match?.node.id ?? null;
};

// Zonder domein alleen op naam, ongevoelig voor hoofdletters en dubbele spaties.
const findCompanyByName = async (client: CoreApiClient, name: string): Promise<string | null> => {
  const pattern = normalizeName(name).split(' ').map(escapeLike).join('%');
  const { companies } = await client.query({
    companies: {
      __args: { filter: { name: { ilike: pattern } }, first: CANDIDATES },
      edges: { node: { id: true, name: true } },
    },
  });
  const match = companies?.edges?.find(
    (edge: { node: { id: string; name?: string | null } }) => normalizeName(edge.node.name) === normalizeName(name),
  );
  return match?.node.id ?? null;
};

const findOrCreateCompany = async (rest: Rest, lead: Lead): Promise<string | null> => {
  const domain = normalizeDomain(lead.bedrijfsdomein);
  const name = lead.bedrijfsnaam?.trim() || null;
  const client = new CoreApiClient();
  const existing = domain
    ? await findCompanyByDomain(client, domain)
    : name
      ? await findCompanyByName(client, name)
      : null;
  if (existing) return existing;
  if (!name && !domain) return null;
  const company = await rest.create<{ id: string }>('companies', {
    name: name ?? domain,
    ...(domain ? { domainName: { primaryLinkUrl: `https://${domain}`, primaryLinkLabel: '' } } : {}),
  });
  return company.id;
};

const findPersonByEmail = async (client: CoreApiClient, email: string): Promise<string | null> => {
  const { people } = await client.query({
    people: {
      __args: { filter: { emails: { primaryEmail: { ilike: escapeLike(email) } } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  return people?.edges?.[0]?.node.id ?? null;
};

const findPersonByLinkedin = async (client: CoreApiClient, url: string): Promise<string | null> => {
  const { people } = await client.query({
    people: {
      __args: {
        filter: { linkedinLink: { primaryLinkUrl: { ilike: `%${escapeLike(url)}%` } } },
        first: CANDIDATES,
      },
      edges: { node: { id: true, linkedinLink: { primaryLinkUrl: true } } },
    },
  });
  const match = people?.edges?.find(
    (edge: { node: { id: string; linkedinLink?: { primaryLinkUrl?: string | null } | null } }) =>
      normalizeUrl(edge.node.linkedinLink?.primaryLinkUrl) === url,
  );
  return match?.node.id ?? null;
};

// Een lead met alleen een bedrijf krijgt geen naamloze persoon.
const hasPerson = (lead: Lead, email: string | null, linkedin: string | null) =>
  /\p{L}/u.test(`${lead.naam?.firstName ?? ''}${lead.naam?.lastName ?? ''}`) ||
  Boolean(email) ||
  Boolean(linkedin);

const findOrCreatePerson = async (
  rest: Rest,
  lead: Lead,
  companyId: string | null,
): Promise<string | null> => {
  const email = lead.email?.primaryEmail?.trim() || null;
  const linkedin = normalizeUrl(lead.linkedin?.primaryLinkUrl);
  const client = new CoreApiClient();
  const existing =
    (email ? await findPersonByEmail(client, email) : null) ??
    (linkedin ? await findPersonByLinkedin(client, linkedin) : null);
  if (existing) return existing;
  if (!hasPerson(lead, email, linkedin)) return null;
  // Alleen wat op de lead staat gaat mee: nooit aangevulde of gegokte gegevens.
  const primary = hasNumber(lead.mobiel) ? lead.mobiel : hasNumber(lead.vastNummer) ? lead.vastNummer : null;
  const additional =
    hasNumber(lead.mobiel) && hasNumber(lead.vastNummer)
      ? [
          {
            number: lead.vastNummer?.primaryPhoneNumber,
            callingCode: lead.vastNummer?.primaryPhoneCallingCode,
            countryCode: lead.vastNummer?.primaryPhoneCountryCode,
          },
        ]
      : [];
  const person = await rest.create<{ id: string }>('people', {
    name: { firstName: lead.naam?.firstName ?? '', lastName: lead.naam?.lastName ?? '' },
    jobTitle: lead.functie ?? '',
    companyId,
    ...(email ? { emails: { primaryEmail: email, additionalEmails: [] } } : {}),
    ...(primary
      ? {
          phones: {
            primaryPhoneNumber: primary.primaryPhoneNumber,
            primaryPhoneCallingCode: primary.primaryPhoneCallingCode,
            primaryPhoneCountryCode: primary.primaryPhoneCountryCode,
            additionalPhones: additional,
          },
        }
      : {}),
    ...(lead.linkedin?.primaryLinkUrl
      ? { linkedinLink: { primaryLinkUrl: lead.linkedin.primaryLinkUrl, primaryLinkLabel: '' } }
      : {}),
  });
  return person.id;
};

const createDealWithTask = async (
  rest: Rest,
  name: string,
  companyId: string | null,
  personId: string | null,
  leadFields: Record<string, unknown>,
): Promise<string> => {
  const deal = await rest.create<{ id: string }>('opportunities', {
    ...leadFields,
    name,
    stage: 'NEW',
    uitkomst: 'OPEN',
    companyId,
    pointOfContactId: personId,
  });
  try {
    const task = await rest.create<{ id: string }>('tasks', {
      title: 'Lead opvolgen',
      status: 'TODO',
      dueAt: amsterdamNineAm(nextWorkday()),
    });
    await rest.create('taskTargets', { taskId: task.id, targetOpportunityId: deal.id });
  } catch (taskError) {
    await rest.softDelete(`opportunities/${deal.id}`);
    throw taskError;
  }
  return deal.id;
};

// uitkomst is een eigen veld dat de getypeerde client niet kent; de server kent het wel.
const findOpenDeal = async (owner: Record<string, { eq: string }>): Promise<string | null> => {
  const { opportunities } = await new CoreApiClient().query({
    opportunities: {
      __args: { filter: { ...owner, uitkomst: { eq: 'OPEN' } } as never, first: 1 },
      edges: { node: { id: true } },
    },
  });
  return opportunities?.edges?.[0]?.node.id ?? null;
};

// Een ingevuld nummer op het bedrijf blijft staan.
const copyCompanyPhone = async (rest: Rest, companyId: string | null, lead: Lead) => {
  if (!companyId || !hasNumber(lead.vastNummer)) return;
  const company = await rest.getOne<{ vastNummer: Phones }>(`companies/${companyId}`, { depth: 0 });
  if (hasNumber(company.vastNummer)) return;
  await rest.update(`companies/${companyId}`, {
    vastNummer: {
      primaryPhoneNumber: lead.vastNummer?.primaryPhoneNumber,
      primaryPhoneCallingCode: lead.vastNummer?.primaryPhoneCallingCode,
      primaryPhoneCountryCode: lead.vastNummer?.primaryPhoneCountryCode,
      additionalPhones: [],
    },
  });
};

// Een bestaande deal krijgt alleen de leadvelden die daar nog leeg zijn.
const fillEmptyDealFields = async (rest: Rest, dealId: string, leadFields: Record<string, unknown>) => {
  const deal = await rest.getOne<Record<string, unknown>>(`opportunities/${dealId}`, { depth: 0 });
  const missing = onlyEmptyDealFields(deal ?? {}, leadFields);
  if (Object.keys(missing).length > 0) await rest.update(`opportunities/${dealId}`, missing);
};

// Eén lead omzetten. De lead komt als laatste op Omgezet, zodat opnieuw proberen veilig is.
export const convertLeadToDeal = async (lead: Lead): Promise<ConvertOutcome> => {
  if (lead.nietBenaderen) return 'DO_NOT_CONTACT';
  if (lead.leadstatus === 'OMGEZET') return 'ALREADY_CONVERTED';

  const rest = twentyRest();
  const companyId = await findOrCreateCompany(rest, lead);
  const personId = await findOrCreatePerson(rest, lead, companyId);

  // Zonder persoon telt een open deal op hetzelfde bedrijf als bestaande deal.
  const owner: Record<string, { eq: string }> | null = personId
    ? { pointOfContactId: { eq: personId } }
    : companyId
      ? { companyId: { eq: companyId } }
      : null;
  const openDealId = owner ? await findOpenDeal(owner) : null;

  // Een tweede run kan intussen klaar zijn: vlak voor het aanmaken opnieuw kijken.
  const fresh = await rest.getOne<{ leadstatus: string | null; dealId: string | null }>(
    `leads/${lead.id}`,
    { depth: 0 },
  );
  if (fresh.leadstatus === 'OMGEZET' || fresh.dealId) return 'ALREADY_CONVERTED';

  await copyCompanyPhone(rest, companyId, lead);

  const fullName = `${lead.naam?.firstName ?? ''} ${lead.naam?.lastName ?? ''}`.trim();
  const leadFields = dealFieldsFromLead(lead);
  if (openDealId) await fillEmptyDealFields(rest, openDealId, leadFields);
  const dealId =
    openDealId ??
    (await createDealWithTask(
      rest,
      lead.bedrijfsnaam?.trim() || fullName || 'Lead',
      companyId,
      personId,
      leadFields,
    ));

  await rest.update(`leads/${lead.id}`, { leadstatus: 'OMGEZET', dealId });
  return openDealId ? 'EXISTING_DEAL' : 'CREATED';
};
