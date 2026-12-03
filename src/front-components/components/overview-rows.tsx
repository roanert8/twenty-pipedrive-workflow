import { AppPath, navigate } from 'twenty-sdk/front-component';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import type { OverviewRow } from 'src/types/lead-overview';

export const OverviewRows = ({ rows }: { rows: OverviewRow[] }) => {
  const theme = useTheme();
  return (
    <>
      {rows.map((row) => {
        const record = row.record;
        return (
          <div
            key={row.label}
            style={{
              alignItems: 'baseline',
              display: 'grid',
              gap: theme.spacing[2],
              gridTemplateColumns: '120px minmax(0, 1fr)',
            }}
          >
            <Text style={{ color: theme.font.color.secondary }}>{row.label}</Text>
            {record ? (
              <Button
                variant="link"
                color="inherit"
                style={{ justifySelf: 'start', maxWidth: '100%' }}
                onClick={() => navigate(AppPath.RecordShowPage, record)}
              >
                {row.text}
              </Button>
            ) : row.href ? (
              <a
                href={row.href}
                target={row.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                style={{
                  color: theme.font.color.primary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {row.text}
              </a>
            ) : (
              <Text
                style={{
                  color: row.isAlert ? theme.color.red : theme.font.color.primary,
                  overflowWrap: 'anywhere',
                }}
              >
                {row.text}
              </Text>
            )}
          </div>
        );
      })}
    </>
  );
};
