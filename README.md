# twenty-pipedrive-workflow

A [Twenty CRM](https://twenty.com) app that gives Twenty a Pipedrive-style, task-driven way of
selling: every lead and deal always has a next step, deals that stall are flagged, and won deals
roll straight into a delivery project.

It is built with the Twenty Apps SDK (`twenty-sdk`) and installed with `twenty app apply`. It runs
in production on a self-hosted Twenty instance for a small Dutch B2B sales team, which is why the
user interface labels are in Dutch. This repository is a cleaned demo copy with fictitious data.

## Features

### Leads
- A custom **Lead** object (`lead`) for unqualified contacts, separate from People and Companies:
  name, job title, company name and domain, e-mail, mobile and main phone, LinkedIn, city, sector,
  company size, lead status (Open / Converted / Rejected) and a "do not contact" flag.
- **Convert to deal** (command menu, works on a selection): creates or reuses the Company and
  Person, creates an Opportunity with the lead's data copied onto it, adds a first follow-up task
  and links lead and deal both ways. Guarded against double conversion.
- **Enrich** (command menu on leads and deals): flags records for enrichment; an external n8n flow
  picks them up and writes back company data, contact details and a briefing note. Progress is
  shown per record.
- Lead record page with an **Overview** tab (company and contact details in one place) and a
  **Briefing** tab that renders the latest structured briefing note (company profile, recent news,
  decision makers, opening line, sources).

### Deals (Opportunities)
- **Focus tab**: the next planned step, open tasks, a "plan next step" form with suggested
  moments, call result logging, quick e-mail with templates, and a combined timeline of notes,
  tasks and e-mails.
- **Stage bar** with days in the current stage and a rotting warning.
- **Deal won / Deal lost** command menu actions. Lost asks for a reason; won sets the outcome and
  creates exactly one delivery project for the deal (idempotent, safe against double clicks).
- **Briefing tab** for deals, and a contact card widget (clickable person and company).
- Extra deal fields copied from the lead (company name, size, sector, city, origin of contact data,
  enrichment status) so a deal is self-contained.

### Rotting thresholds
- A custom object **Rotdrempel** (`rotDrempel`, stage + days) and a settings page to set, per
  pipeline stage, after how many days without activity a deal counts as stalled.

### Activities
- A **Tasks** page (navigation item) with a table of all open tasks across deals and projects:
  filters (overdue, today, tomorrow, this week, upcoming), task type (call, meeting, e-mail, task), bulk complete,
  shift due dates, and undo.
- A task type field (`activiteitType`) and a note date field (`datum`) on the standard objects.

### Projects
- A **Projects board** (navigation item): kanban by project status with health
  (on track / at risk / off track), progress from linked tasks, search, a "needs attention"
  filter, move back to new business, and undo.
- A project **Overview** tab and a projects widget on the Company page.

## Architecture

| Building block | Where | What |
| --- | --- | --- |
| Application | `src/application-config.ts`, `src/default-role.ts` | App definition and its default role |
| Objects | `src/objects/` | `lead`, `rotDrempel` |
| Fields on standard objects | `src/fields/` | Company (general e-mail, main phone, chamber of commerce no.), Opportunity (lead-derived fields, activity status, last activity, stage-since), Task (type), Note (date), Lead to Opportunity relation |
| Views | `src/views/` | Leads table and record-page field layout for leads and deals |
| Page layouts | `src/page-layouts/` | Tabs and widgets: deal Focus and Briefing, lead Overview and Briefing, contact card, project overview, company projects, Tasks page, Projects board |
| Front components | `src/front-components/` | React components rendered inside Twenty (focus, briefing, board, dialogs for won/lost/convert/enrich) |
| Command menu items | `src/command-menu-items/` | Convert to deal, Enrich (lead and deal), Deal won, Deal lost, Mobile number via Enrow (off by default) |
| Navigation / settings | `src/navigation-menu-items/`, `src/settings-menu-items/` | Leads, Tasks, Projects; rotting threshold settings |
| Logic functions | `src/logic-functions/` | Only a health check (see below) |
| Pure logic + tests | `src/utils/`, `src/front-components/utils/` | Business rules with ~150 unit tests (Vitest) |

Front components talk to Twenty through `twenty-client-sdk` (GraphQL metadata client and REST
client) with the signed-in user's permissions. Workspace-specific fields that the typed client does
not know about are read and written through REST.

### Automation through n8n webhooks
Logic functions (server-side app code) are disabled on the self-hosted instance this app was built
for. Background work therefore runs in [n8n](https://n8n.io), outside the app:

- **Flags, not calls.** The browser never talks to n8n directly. Buttons such as *Enrich* only set
  a field on the record (for example `verrijkenGevraagd = true`). n8n polls for flagged records,
  does the work and writes the result back through the Twenty API (fields, status and a
  "Briefing ..." note). The UI follows progress by watching the record.
- **Scheduled upkeep.** An n8n schedule recalculates each deal's activity status
  (`activiteitStatus`: planned / overdue / no activity / stalled), `laatsteActiviteit` and
  `volgendeTaak`, using the rotting thresholds. The Focus tab writes the same values immediately
  after a user action so the UI never waits for the schedule.
- **Third-party enrichment** (e.g. Enrow for mobile numbers) lives entirely in n8n, with its own
  credentials there. This repository contains no keys; the *Mobile number via Enrow* button is
  switched off with `ENROW_AAN = false` in `src/constants/enrow.ts`.

The n8n workflows are not part of this repository.

### Identifiers
All `universalIdentifier` values in `src/constants/` are random UUIDs generated for this app. They
identify the app's own objects, fields, components and layouts and contain no workspace or customer
information, so they are kept as-is. Two workspace-specific values were removed:

- the metadata id of the custom `project` object is now looked up at runtime by name
  (`PROJECT_OBJECT_NAME_SINGULAR`);
- `PROJECT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER` is a placeholder (see Prerequisites).

## Prerequisites

- A Twenty instance (self-hosted or cloud) at version 2.56 or later, and an API key with access to
  the workspace.
- Node.js from `.nvmrc`, Yarn 4 (`corepack enable`) and the Twenty CLI: `npm install -g twenty`.

The app defines leads, rotting thresholds and the extra fields itself. A few parts rely on
customisations that are made in the workspace (they predate the app). Without them those parts show
an empty state or an error; the rest of the app works.

| Needed for | Create in the workspace |
| --- | --- |
| Projects board, project tab, Deal won creating a project | Custom object `project` with fields `status` (select, your delivery phases, e.g. `INTAKE`, `IN_UITVOERING`, `WACHT_OP_KLANT`, `OPLEVERING`, `AFGEROND`; `WACHT_OP_KLANT` gets a "waiting for customer" hint), `gezondheid` (select: `OP_KOERS`, `RISICO`, `UIT_KOERS`), `streefdatum` (date), `volgendeStap` (text), relations `deal` to Opportunity, `bedrijf` to Company and `contactpersoon` to Person; enable it for tasks and notes |
| Project overview tab | Replace `PROJECT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER` in `src/constants/universal-identifiers.ts` with the universal identifier of the `project` record page layout in your workspace (or delete `src/page-layouts/project-overview-tab.page-layout-tab.ts`) |
| Deal won / lost | Opportunity fields `uitkomst` (select: `OPEN`, `GEWONNEN`, `VERLOREN`) and `verliesreden` (select: `TE_DUUR`, `GEEN_BUDGET`, `GEEN_BEHOEFTE`, `CONCURRENT_GEKOZEN`, `GEEN_REACTIE`, `ANDERS`) |
| Next-step date on the deal card | Opportunity field `volgendeTaak` (date and time) |
| Enrich buttons | Boolean field `verrijkenGevraagd` on Lead and Opportunity, plus your own n8n (or other) worker that processes flagged records |

## Installation

```bash
corepack enable
yarn install

# connect the CLI to your instance (once)
twenty auth login --url https://your-twenty-instance.example.com --name demo

# register and install the app in the workspace
twenty app apply --create

# later changes
twenty app apply          # or: twenty app dev  (watch and sync)
```

Validation:

```bash
yarn lint
yarn typecheck
yarn test:unit            # pure logic, no Twenty needed
yarn test                 # integration tests against a disposable workspace (TWENTY_API_URL, TWENTY_API_KEY)
```

## Demo data

`demo-data/` contains fictitious records only (all companies, people and e-mail addresses are made
up and use `example.nl` / `example.com` domains):

| File | Content |
| --- | --- |
| `companies.json` / `companies.csv` | 6 companies |
| `people.json` | 6 contacts, one per company |
| `leads.json` / `leads.csv` | 10 leads in different enrichment states (one rejected, one "do not contact") |
| `opportunities.json` | 6 deals across the pipeline: new, screening, meeting, proposal, won, lost |
| `projects.json` | 3 projects (one from the won deal), each with a different health |
| `tasks.json` | 7 tasks (calls, meetings, e-mails, tasks; overdue, today, upcoming, done) |
| `notes.json` | 4 notes, including two structured briefing notes |

**Option 1, script (recommended).** Use a test or demo workspace, apply the app first, then:

```bash
cp .env.example .env      # fill in, or export the two variables in your shell
export TWENTY_API_URL=https://your-twenty-instance.example.com
export TWENTY_API_KEY=...  # Settings > APIs & Webhooks
yarn seed:demo            # = node scripts/seed-demo.mjs
```

The script creates companies, people, leads, deals, projects, tasks and notes and links them
together. Task due dates are relative to today, so the Tasks page always shows overdue, today and
upcoming work. Workspace-only fields (see Prerequisites) are sent as optional: if a field does not
exist, the record is created without it and a warning is printed.

**Option 2, CSV import.** In Twenty, open *Leads* or *Companies* and use *Import* with
`demo-data/leads.csv` or `demo-data/companies.csv`, mapping the columns to the fields of the same
name. Deals, tasks and notes need the script because they reference other records.

## Built by Eagle Eyed Automations

Built and maintained by Eagle Eyed Automations — https://salesautomations.ai

## License

MIT, see [LICENSE](LICENSE).

---

## Samenvatting (Nederlands)

Deze Twenty-app geeft Twenty CRM een Pipedrive-achtige, taakgerichte werkwijze: leads die je met
één klik omzet naar een deal, een Focus-tab met altijd een volgende stap, briefings uit de
verrijking, dealacties Gewonnen en Verloren (gewonnen levert automatisch een project op),
rot-drempels per fase, een takenpagina en een projectenbord. Achtergrondwerk (verrijken,
activiteitsstatus bijwerken) loopt via n8n op basis van vlaggen in Twenty, omdat logic functions
in deze self-hosted opzet uit staan. Installeren met `twenty app apply`; fictieve voorbeelddata
laden met `yarn seed:demo`.
