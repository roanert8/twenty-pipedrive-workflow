import { useCallback, useEffect, useState } from 'react';
import { enqueueSnackbar, useSelectedObjectMetadata } from 'twenty-sdk/front-component';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { jsonCache } from 'src/front-components/utils/json-cache.util';
import {
  type FieldOption,
  loadFieldOptions,
} from 'src/front-components/utils/load-field-options.util';
import { chevronClipPath } from 'src/utils/chevron-clip-path.util';
import { rotThreshold } from 'src/utils/rot-threshold.util';
import { stageSince } from 'src/utils/stage-since.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

const DAY_MS = 86_400_000;

type Deal = { stage: string; createdAt: string; uitkomst: string; faseSinds?: string | null };
type Timeline = { happensAt: string; properties: { diff?: { stage?: unknown } } | null };
type Drempel = { fase: string | null; dagen: number | null };
type Snapshot = { deal: Deal; days: number; drempels: Drempel[] };

const daysLabel = (days: number) =>
  days === 0 ? 'Vandaag in deze fase' : `${days} ${days === 1 ? 'dag' : 'dagen'} in deze fase`;

export const StageBar = ({ dealId }: { dealId: string }) => {
  const theme = useTheme();
  const objectMetadata = useSelectedObjectMetadata();
  // Laatste stand uit de cache: de balk staat er direct, verse gegevens volgen.
  const cached = jsonCache.read<Snapshot>(`fasebalk:${dealId}`);
  const [stages, setStages] = useState<FieldOption[]>(() => jsonCache.read<FieldOption[]>('fases') ?? []);
  const [deal, setDeal] = useState<Deal | null>(cached?.deal ?? null);
  const [days, setDays] = useState<number | null>(cached?.days ?? null);
  const [drempels, setDrempels] = useState<Drempel[]>(cached?.drempels ?? []);
  const [hovered, setHovered] = useState<number | null>(null);

  const load = useCallback(async () => {
    const rest = twentyRest();
    const [loaded, timeline, loadedDrempels] = await Promise.all([
      rest.getOne<Deal>(`opportunities/${dealId}`, { depth: 0 }),
      rest.list<Timeline>('timelineActivities', {
        filter: `targetOpportunityId[eq]:"${dealId}"`,
        depth: 0,
      }),
      rest.list<Drempel>('rotDrempels', { depth: 0 }).catch(() => [] as Drempel[]),
    ]);
    const lastStageChange = timeline
      .filter((item) => item.properties?.diff?.stage)
      .map((item) => new Date(item.happensAt).getTime())
      .reduce((max, time) => Math.max(max, time), 0);
    const since = stageSince({ faseSinds: loaded.faseSinds, lastStageChange, createdAt: loaded.createdAt });
    const loadedDays = Math.floor((Date.now() - since) / DAY_MS);
    setDeal(loaded);
    setDays(loadedDays);
    setDrempels(loadedDrempels);
    jsonCache.write(`fasebalk:${dealId}`, { deal: loaded, days: loadedDays, drempels: loadedDrempels });
  }, [dealId]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useEffect(() => {
    if (!objectMetadata?.id) return;
    loadFieldOptions(objectMetadata.id, 'stage')
      .then((options) => {
        setStages(options);
        jsonCache.write('fases', options);
      })
      .catch(() => undefined);
  }, [objectMetadata?.id]);

  const move = async (stage: string) => {
    const now = new Date().toISOString();
    setDeal((current) => (current ? { ...current, stage, faseSinds: now } : current));
    setDays(0);
    try {
      await twentyRest().update(`opportunities/${dealId}`, { stage, faseSinds: now });
    } catch {
      await enqueueSnackbar({ message: 'Fase wijzigen is niet gelukt', variant: 'error' });
      await load();
    }
  };

  // Skelet met dezelfde hoogte, zodat de pagina niet verspringt als de fases binnenkomen.
  if (deal === null || stages.length === 0) {
    return (
      <div aria-hidden style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
        <div style={{ background: theme.background.tertiary, borderRadius: theme.border.radius.sm, height: 30 }} />
        <div style={{ height: 18 }} />
      </div>
    );
  }
  const currentIndex = stages.findIndex((option) => option.value === deal.stage);
  const isLocked = deal.uitkomst !== 'OPEN';
  const threshold = rotThreshold(deal.stage, drempels);
  const isRotting = !isLocked && days !== null && threshold !== null && days >= threshold;

  // Doorlopen fases gedempt accent, huidige fase iets sterker, toekomstige fases neutraal.
  const segmentColors = (index: number, isHovered: boolean) => {
    if (index === currentIndex) {
      return { background: theme.accent.accent5, color: theme.font.color.primary, weight: theme.font.weight.semiBold };
    }
    if (index < currentIndex) {
      return {
        background: isHovered ? theme.accent.accent4 : theme.accent.accent3,
        color: theme.font.color.primary,
        weight: theme.font.weight.medium,
      };
    }
    return {
      background: isHovered ? theme.accent.accent2 : theme.background.quaternary,
      color: theme.font.color.secondary,
      weight: theme.font.weight.medium,
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
      <div
        role="group"
        aria-label="Fases"
        style={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
        }}
      >
        {stages.map((option, index) => {
          const colors = segmentColors(index, hovered === index && !isLocked);
          return (
            <button
              key={option.value}
              type="button"
              title={option.label}
              aria-current={index === currentIndex ? 'step' : undefined}
              disabled={isLocked}
              onClick={() => move(option.value)}
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: colors.background,
                border: 'none',
                clipPath: chevronClipPath(index === 0, index === stages.length - 1),
                color: colors.color,
                cursor: isLocked ? 'default' : 'pointer',
                fontFamily: 'inherit',
                fontSize: theme.font.size.sm,
                fontWeight: colors.weight,
                height: 30,
                marginLeft: index === 0 ? 0 : -6,
                minWidth: 0,
                overflow: 'hidden',
                padding: `0 ${theme.spacing[4]}`,
                textOverflow: 'ellipsis',
                transition: 'background 100ms ease',
                whiteSpace: 'nowrap',
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {days !== null && deal.uitkomst === 'OPEN' && !isRotting && (
        <Text style={{ color: theme.font.color.secondary }}>{daysLabel(days)}</Text>
      )}
      {isRotting && (
        <div style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[2] }}>
          <span
            style={{
              background: theme.background.danger,
              borderRadius: theme.border.radius.sm,
              color: theme.color.red,
              fontSize: theme.font.size.sm,
              fontWeight: theme.font.weight.medium,
              padding: `1px ${theme.spacing[2]}`,
            }}
          >
            {days} {days === 1 ? 'dag' : 'dagen'} stil
          </span>
          <Text style={{ color: theme.font.color.secondary }}>
            langer dan {threshold} {threshold === 1 ? 'dag' : 'dagen'} in deze fase
          </Text>
        </div>
      )}
    </div>
  );
};
