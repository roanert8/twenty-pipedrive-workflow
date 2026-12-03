import { useEffect, useRef, useState } from 'react';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import type { FieldOption } from 'src/front-components/utils/load-field-options.util';

type Props = {
  projectName: string;
  currentStage: string;
  stages: FieldOption[];
  hasDeal: boolean;
  onOpen: () => void;
  onChangeStage: (stage: string) => void;
  onBackToNewBusiness: () => void;
  onDelete: () => void;
  onClose: () => void;
};

// Het menu staat midden in het bord: de app kent de plek van het widget op het scherm niet,
// dus bij de cursor kan niet; zo blijft het altijd volledig in beeld.
export const ProjectContextMenu = ({
  projectName,
  currentStage,
  stages,
  hasDeal,
  onOpen,
  onChangeStage,
  onBackToNewBusiness,
  onDelete,
  onClose,
}: Props) => {
  const theme = useTheme();
  const [page, setPage] = useState<'main' | 'stages' | 'confirm'>('main');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    menuRef.current?.focus();
  }, [page]);

  const item = (label: string, onClick: () => void, color: 'neutral' | 'danger' = 'neutral') => (
    <Button size="sm" variant="ghost" color={color} fullWidth onClick={onClick}>
      {label}
    </Button>
  );

  const muted = { color: theme.font.color.secondary };

  return (
    <>
      <div
        onClick={onClose}
        data-app-contextmenu=""
        onContextMenu={onClose}
        style={{ inset: 0, position: 'fixed', zIndex: 1000 }}
      />
      <div
        ref={menuRef}
        role="menu"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
        style={{
          background: theme.background.primary,
          border: `1px solid ${theme.border.color.medium}`,
          borderRadius: theme.border.radius.md,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing[1],
          left: '50%',
          outline: 'none',
          padding: theme.spacing[2],
          position: 'fixed',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 260,
          zIndex: 1001,
        }}
      >
        <Text truncate style={{ ...muted, padding: theme.spacing[1] }}>
          {projectName}
        </Text>
        {page === 'main' && (
          <>
            {item('Openen', onOpen)}
            {item('Fase wijzigen', () => setPage('stages'))}
            <Button
              size="sm"
              variant="ghost"
              color="neutral"
              fullWidth
              disabled={!hasDeal}
              title={hasDeal ? undefined : 'Dit project heeft geen gekoppelde deal'}
              onClick={() => setPage('confirm')}
            >
              Terug naar New Business
            </Button>
            {!hasDeal && (
              <Text style={{ ...muted, padding: theme.spacing[1] }}>
                Geen gekoppelde deal.
              </Text>
            )}
            {item('Verwijderen', onDelete, 'danger')}
          </>
        )}
        {page === 'stages' &&
          stages.map((stage) => (
            <Button
              key={stage.value}
              size="sm"
              variant={stage.value === currentStage ? 'soft' : 'ghost'}
              color="neutral"
              fullWidth
              aria-current={stage.value === currentStage ? 'true' : undefined}
              onClick={() => onChangeStage(stage.value)}
            >
              {stage.label}
            </Button>
          ))}
        {page === 'confirm' && (
          <>
            <Text style={{ padding: theme.spacing[1] }}>
              De deal gaat terug op Open en dit project gaat naar de prullenbak.
            </Text>
            <div style={{ display: 'flex', gap: theme.spacing[2] }}>
              <Button size="sm" variant="solid" color="accent" onClick={onBackToNewBusiness}>
                Terugzetten
              </Button>
              <Button size="sm" variant="ghost" color="neutral" onClick={onClose}>
                Annuleren
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
};
