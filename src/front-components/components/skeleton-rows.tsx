import { useTheme } from 'twenty-ui/theme';

// Rustige plaatshouders in de vorm van de boxen, zodat de structuur direct staat tijdens het laden.
export const SkeletonRows = ({ count = 2 }: { count?: number }) => {
  const theme = useTheme();
  return (
    <div aria-hidden style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[2] }}>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          style={{
            border: `1px solid ${theme.border.color.light}`,
            borderRadius: theme.border.radius.md,
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing[2],
            padding: theme.spacing[3],
          }}
        >
          <div style={{ background: theme.background.tertiary, borderRadius: 4, height: 12, width: '40%' }} />
          <div style={{ background: theme.background.tertiary, borderRadius: 4, height: 10, width: '70%' }} />
        </div>
      ))}
    </div>
  );
};
