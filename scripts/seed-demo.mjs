#!/usr/bin/env node
// Loads the fictitious records from demo-data/ into a Twenty workspace via the REST API.
//
// Usage:
//   TWENTY_API_URL=https://your-twenty.example.com TWENTY_API_KEY=... node scripts/seed-demo.mjs
//
// Run it against a test or demo workspace only. The app must already be applied
// (`twenty app apply`), because leads and several fields are defined by the app.
// Fields that exist only as workspace customisations (see README, "Prerequisites")
// are sent as "optional": if the workspace does not have them, the record is
// created without them and a warning is printed.

import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const API_URL = process.env.TWENTY_API_URL?.replace(/\/+$/, '');
const API_KEY = process.env.TWENTY_API_KEY;

if (!API_URL || !API_KEY) {
  console.error('Set TWENTY_API_URL and TWENTY_API_KEY in the environment first.');
  process.exit(1);
}

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'demo-data');
const load = async (name) => JSON.parse(await readFile(join(DATA_DIR, name), 'utf8'));

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(9, 0, 0, 0);
  return date.toISOString();
};

const request = async (method, path, body) => {
  const response = await fetch(`${API_URL}/rest/${path}`, {
    method,
    headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`${method} ${path} failed with ${response.status}: ${text.slice(0, 300)}`);
    error.status = response.status;
    throw error;
  }
  return text ? JSON.parse(text) : null;
};

const warned = new Set();

// Creates a record; if the optional fields are rejected, retries without them.
const create = async (path, base, optional = {}) => {
  const hasOptional = Object.keys(optional).length > 0;
  try {
    const result = await request('POST', path, { ...base, ...optional });
    return Object.values(result.data)[0];
  } catch (error) {
    if (!hasOptional || error.status !== 400) throw error;
    const key = `${path}:${Object.keys(optional).join(',')}`;
    if (!warned.has(key)) {
      warned.add(key);
      console.warn(`  ! ${path}: optional fields not accepted (${Object.keys(optional).join(', ')}), creating without them`);
    }
    const result = await request('POST', path, base);
    return Object.values(result.data)[0];
  }
};

const main = async () => {
  const [companies, people, leads, opportunities, projects, tasks, notes] = await Promise.all(
    ['companies', 'people', 'leads', 'opportunities', 'projects', 'tasks', 'notes'].map((name) =>
      load(`${name}.json`),
    ),
  );

  const ids = { company: {}, person: {}, deal: {}, project: {}, lead: {} };

  console.log('Companies');
  for (const company of companies) {
    const record = await create(
      'companies',
      {
        name: company.name,
        domainName: { primaryLinkUrl: `https://${company.domain}` },
        address: { addressCity: company.city },
        employees: company.employees,
      },
      { algemeenEmail: { primaryEmail: company.algemeenEmail } },
    );
    ids.company[company.key] = record.id;
    console.log(`  + ${company.name}`);
  }

  console.log('People');
  for (const person of people) {
    const record = await create('people', {
      name: { firstName: person.firstName, lastName: person.lastName },
      jobTitle: person.jobTitle,
      emails: { primaryEmail: person.email },
      companyId: ids.company[person.company],
    });
    ids.person[person.key] = record.id;
    console.log(`  + ${person.firstName} ${person.lastName}`);
  }

  console.log('Leads');
  for (const lead of leads) {
    const record = await create('leads', {
      naam: { firstName: lead.firstName, lastName: lead.lastName },
      functie: lead.functie,
      bedrijfsnaam: lead.bedrijfsnaam,
      bedrijfsdomein: lead.bedrijfsdomein,
      email: { primaryEmail: lead.email },
      plaats: lead.plaats,
      sector: lead.sector,
      bedrijfsgrootte: lead.bedrijfsgrootte,
      verrijkingsstatus: lead.verrijkingsstatus,
      leadstatus: lead.leadstatus,
      nietBenaderen: lead.nietBenaderen ?? false,
      importbron: 'Demo data',
    });
    ids.lead[lead.bedrijfsdomein] = record.id;
    console.log(`  + ${lead.firstName} ${lead.lastName} (${lead.bedrijfsnaam})`);
  }

  console.log('Opportunities');
  for (const deal of opportunities) {
    const record = await create(
      'opportunities',
      {
        name: deal.name,
        stage: deal.stage,
        amount: { amountMicros: deal.amount * 1_000_000, currencyCode: 'EUR' },
        companyId: ids.company[deal.company],
        pointOfContactId: ids.person[deal.person],
        faseSinds: daysFromNow(-7),
      },
      {
        uitkomst: deal.uitkomst,
        ...(deal.verliesreden ? { verliesreden: deal.verliesreden } : {}),
      },
    );
    ids.deal[deal.key] = record.id;
    console.log(`  + ${deal.name} (${deal.stage})`);
  }

  console.log('Projects');
  for (const project of projects) {
    try {
      const record = await create(
        'projects',
        {
          name: project.name,
          bedrijfId: ids.company[project.company],
          ...(project.deal ? { dealId: ids.deal[project.deal] } : {}),
        },
        {
          status: project.status,
          gezondheid: project.gezondheid,
          streefdatum: daysFromNow(project.streefdatumInDays).slice(0, 10),
          volgendeStap: project.volgendeStap,
        },
      );
      ids.project[project.key] = record.id;
      console.log(`  + ${project.name}`);
    } catch (error) {
      console.warn(`  ! Skipped projects: ${error.message.split('\n')[0]}`);
      console.warn('    Create the custom "project" object first (see README, "Prerequisites").');
      break;
    }
  }

  const targetFor = (item) =>
    item.deal
      ? { targetOpportunityId: ids.deal[item.deal] }
      : item.project && ids.project[item.project]
        ? { targetProjectId: ids.project[item.project] }
        : item.lead && ids.lead[item.lead]
          ? { targetLeadId: ids.lead[item.lead] }
          : null;

  console.log('Tasks');
  for (const task of tasks) {
    const target = targetFor(task);
    if (!target) continue;
    const record = await create('tasks', {
      title: task.title,
      status: task.status ?? 'TODO',
      dueAt: daysFromNow(task.dueInDays),
      activiteitType: task.activiteitType,
    });
    await create('taskTargets', { taskId: record.id, ...target });
    console.log(`  + ${task.title}`);
  }

  console.log('Notes');
  for (const note of notes) {
    const target = targetFor(note);
    if (!target) continue;
    const record = await create('notes', {
      title: note.title,
      bodyV2: { blocknote: null, markdown: note.markdown },
    });
    await create('noteTargets', { noteId: record.id, ...target });
    console.log(`  + ${note.title}`);
  }

  console.log('Done.');
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
