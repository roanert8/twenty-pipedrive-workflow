import { useEffect, useState } from 'react';
import { defineFrontComponent, PageLayoutType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { AppPath, navigate, useSelectedRecordIds } from 'twenty-sdk/front-component';
import { Tag } from 'twenty-ui/primitives/data-display';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { PROJECT_HEALTH } from 'src/constants/project-health';
import {
  COMPANY_PROJECTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  PROJECT_OBJECT_NAME_SINGULAR,
} from 'src/constants/universal-identifiers';
import {
  type FieldOption,
  loadFieldOptionsByObjectName,
} from 'src/front-components/utils/load-field-options.util';
import { loadProjects, type ProjectSummary } from 'src/front-components/utils/load-projects.util';

const CompanyProjects = () => {
  const theme = useTheme();
  const companyId = useSelectedRecordIds()[0];
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [stages, setStages] = useState<FieldOption[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!companyId) return;
    Promise.all([loadProjects(companyId), loadFieldOptionsByObjectName(PROJECT_OBJECT_NAME_SINGULAR, 'status')])
      .then(([loaded, options]) => {
        setProjects(loaded);
        setStages(options);
      })
      .catch(() => setError(true));
  }, [companyId]);

  const muted = { color: theme.font.color.secondary };

  return (
    <div
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[2],
        padding: theme.spacing[3],
        width: '100%',
      }}
    >
      {error && <Text style={muted}>Projecten konden niet worden geladen.</Text>}
      {projects !== null && projects.length === 0 && <Text style={muted}>Geen projecten.</Text>}
      {(projects ?? []).map((project) => {
        const health = PROJECT_HEALTH.find((item) => item.value === project.gezondheid);
        const stage = stages.find((item) => item.value === project.status);
        return (
          <div
            key={project.id}
            style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: theme.spacing[2] }}
          >
            <Button
              variant="link"
              color="inherit"
              onClick={() =>
                navigate(AppPath.RecordShowPage, {
                  objectNameSingular: 'project',
                  objectRecordId: project.id,
                })
              }
            >
              {project.name}
            </Button>
            {stage && <Text style={muted}>{stage.label}</Text>}
            {health && <Tag color={health.color}>{health.label}</Tag>}
          </div>
        );
      })}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: COMPANY_PROJECTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'bedrijf-projecten',
  description: 'Projecten van dit bedrijf met fase en gezondheid.',
  component: CompanyProjects,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [STANDARD_OBJECT.company.universalIdentifier],
  },
});
