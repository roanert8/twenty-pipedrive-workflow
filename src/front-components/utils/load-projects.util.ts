import { projectNeedsAttention } from 'src/utils/project-needs-attention.util';
import { projectProgress } from 'src/utils/project-progress.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type ProjectSummary = {
  id: string;
  name: string;
  status: string;
  gezondheid: string;
  streefdatum: string | null;
  volgendeStap: string | null;
  dealId: string | null;
  bedrijf: {
    id: string;
    name: string;
    domainName?: { primaryLinkUrl: string | null } | null;
  } | null;
  progress: number;
  needsAttention: boolean;
};

type RawProject = Omit<ProjectSummary, 'progress' | 'needsAttention'>;
type Target = {
  targetProjectId: string;
  task: { status: string; dueAt: string | null } | null;
};

export const loadProjects = async (companyId?: string): Promise<ProjectSummary[]> => {
  const rest = twentyRest();
  const [projects, targets] = await Promise.all([
    rest.list<RawProject>('projects', {
      depth: 1,
      ...(companyId ? { filter: `bedrijfId[eq]:"${companyId}"` } : {}),
    }),
    rest.list<Target>('taskTargets', { filter: 'targetProjectId[is]:NOT_NULL', depth: 1 }),
  ]);
  const now = new Date();
  return projects.map((project) => {
    const tasks = targets
      .filter((target) => target.targetProjectId === project.id && target.task)
      .map((target) => target.task as NonNullable<Target['task']>);
    const open = tasks.filter((task) => task.status !== 'DONE');
    return {
      ...project,
      progress: projectProgress(tasks.length - open.length, tasks.length),
      needsAttention: projectNeedsAttention(
        project.gezondheid,
        open.map((task) => task.dueAt),
        now,
      ),
    };
  });
};
