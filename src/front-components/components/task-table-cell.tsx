import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { useTheme } from 'twenty-ui/theme';

type Props = {
  children?: ReactNode;
  isLast?: boolean;
  isCentered?: boolean;
  alignEnd?: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
  style?: CSSProperties;
};

// Eén tabelcel: rustige verticale scheidingslijn en vaste uitlijning, gedeeld door kop en regels.
export const TaskTableCell = ({
  children,
  isLast = false,
  isCentered = false,
  alignEnd = false,
  onClick,
  style,
}: Props) => {
  const theme = useTheme();
  const justify = isCentered ? 'center' : alignEnd ? 'flex-end' : 'flex-start';
  return (
    <div
      onClick={onClick}
      style={{
        alignItems: 'center',
        borderRight: isLast ? undefined : `1px solid ${theme.border.color.light}`,
        boxSizing: 'border-box',
        display: 'flex',
        justifyContent: justify,
        minHeight: 36,
        minWidth: 0,
        overflow: 'hidden',
        padding: `0 ${theme.spacing[2]}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
