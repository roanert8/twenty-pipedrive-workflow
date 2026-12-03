import type { ReactNode } from 'react';
import { Button } from 'twenty-ui/primitives/input';

type Props = {
  label: string;
  icon: ReactNode;
  href?: string;
  isActive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export const IconAction = ({ label, icon, href, isActive, disabled, onClick }: Props) => (
  <Button
    size="sm"
    variant={isActive ? 'soft' : 'ghost'}
    color="neutral"
    aria-label={label}
    aria-pressed={isActive === undefined ? undefined : isActive}
    title={label}
    href={disabled ? undefined : href}
    disabled={disabled}
    onClick={onClick}
  >
    {icon}
  </Button>
);
