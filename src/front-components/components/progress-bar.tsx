import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

export const ProgressBar = ({ percent }: { percent: number }) => {
  const theme = useTheme();
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[2] }}>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          background: theme.background.transparent.medium,
          borderRadius: theme.border.radius.pill,
          flex: 1,
          height: 4,
          overflow: 'hidden',
        }}
      >
        <div style={{ background: theme.color.blue, height: '100%', width: `${percent}%` }} />
      </div>
      <Text style={{ color: theme.font.color.secondary, whiteSpace: 'nowrap' }}>{percent}%</Text>
    </div>
  );
};
