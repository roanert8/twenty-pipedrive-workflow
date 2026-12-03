import { deriveProjectId } from 'src/utils/derive-project-id.util';
import { twentyRest } from 'src/utils/twenty-rest.util';
import { UserFacingError } from 'src/utils/user-facing-error.util';

type Opportunity = {
  id: string;
  name: string;
  uitkomst: string;
  companyId: string | null;
  pointOfContactId: string | null;
};

type ProjectOutcome = 'created' | 'restored' | 'existing';

type Rest = ReturnType<typeof twentyRest>;

const hasLiveProject = async (rest: Rest, dealId: string): Promise<boolean> => {
  const projects = await rest.list<{ id: string }>('projects', {
    filter: `dealId[eq]:"${dealId}"`,
    limit: 1,
    depth: 0,
  });
  return projects.length > 0;
};

const findProject = async (
  rest: Rest,
  projectId: string,
  inTrash: boolean,
): Promise<{ id: string } | null> => {
  const projects = await rest.list<{ id: string }>('projects', {
    filter: inTrash
      ? `and(id[eq]:"${projectId}",deletedAt[is]:NOT_NULL)`
      : `id[eq]:"${projectId}"`,
    limit: 1,
    depth: 0,
  });
  return projects[0] ?? null;
};

// Zorgt voor precies één project per deal. Het afgeleide id kan bezet zijn door een
// gelijktijdige klik, een project in de prullenbak of een project dat los van de deal staat.
const ensureProject = async (rest: Rest, deal: Opportunity): Promise<ProjectOutcome> => {
  if (await hasLiveProject(rest, deal.id)) return 'existing';

  const projectId = deriveProjectId(deal.id);
  try {
    await rest.create('projects', {
      id: projectId,
      name: deal.name,
      dealId: deal.id,
      bedrijfId: deal.companyId,
      contactpersoonId: deal.pointOfContactId,
    });
    return 'created';
  } catch (createError) {
    if (await hasLiveProject(rest, deal.id)) return 'existing';

    if ((await findProject(rest, projectId, true)) !== null) {
      await rest.restore(`projects/${projectId}`);
      await rest.update(`projects/${projectId}`, { dealId: deal.id });
      return 'restored';
    }

    if ((await findProject(rest, projectId, false)) !== null) {
      throw new UserFacingError(
        'Er staat al een project met dit id dat niet aan deze deal gekoppeld is. Koppel dat project aan de deal en probeer het opnieuw.',
      );
    }
    throw createError;
  }
};

// Eerst het project, dan pas de uitkomst: mislukt het project, dan blijft de deal ongewijzigd.
// Opnieuw proberen is veilig, ook als alleen de laatste stap mislukte.
export const markDealWon = async (
  dealId: string,
): Promise<{ projectOutcome: ProjectOutcome }> => {
  const rest = twentyRest();
  const deal = await rest.getOne<Opportunity>(`opportunities/${dealId}`, { depth: 0 });

  const projectOutcome = await ensureProject(rest, deal);

  if (deal.uitkomst !== 'GEWONNEN') {
    try {
      await rest.update(`opportunities/${dealId}`, { uitkomst: 'GEWONNEN' });
    } catch {
      throw new UserFacingError(
        'Het project staat klaar, maar de deal staat nog niet op Gewonnen. Probeer het opnieuw.',
      );
    }
  }

  return { projectOutcome };
};
