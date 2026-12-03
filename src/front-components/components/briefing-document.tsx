import { type ReactNode, useMemo, useState } from 'react';
import {
  IconDatabase,
  IconBolt,
  IconBrandLinkedin,
  IconBuildingSkyscraper,
  IconTargetArrow,
  IconUser,
  IconUsersGroup,
  IconHelp,
  IconLink,
  IconMessageCircle,
  IconHistory,
  IconNotes,
  IconPhone,
  IconSettings,
  IconUsers,
  IconWorld,
} from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import { CollapsibleSection } from 'src/front-components/components/collapsible-section';
import { parseBriefing } from 'src/front-components/utils/parse-briefing.util';
import { useSectionState } from 'src/front-components/utils/use-section-state.util';
import type { BriefingItem, BriefingSection } from 'src/types/briefing';
import type { BriefingFact } from 'src/types/briefing-fact';
import type { LeadNote } from 'src/types/lead-overview';
import { formatNlDate } from 'src/utils/format-nl-date.util';
import { noteMoment } from 'src/utils/note-moment.util';

const ICONS: Record<string, typeof IconNotes> = {
  haakjes: IconBolt,
  kansen: IconTargetArrow,
  dmu: IconUsersGroup,
  ingangen: IconUser,
  beslissers: IconUsers,
  profiel: IconBuildingSkyscraper,
  gegevens: IconDatabase,
  recent: IconHistory,
  systemen: IconSettings,
  contact: IconPhone,
  'niet-gevonden': IconHelp,
  bronnen: IconLink,
};

const groupByLabel = (items: BriefingItem[]) => {
  const groups: { label: string; items: BriefingItem[] }[] = [];
  for (const item of items) {
    const label = item.label ?? '';
    const group = groups.find((candidate) => candidate.label === label);
    if (group) group.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
};

const CLOSED_BY_DEFAULT = ['bronnen'];

// Bedrijfsgegevens staan in de velden links; oudere briefings hebben dit blok nog.
const HIDDEN_SECTIONS = new Set(['gegevens']);

// Lange secties eerst ingekort; "Meer lezen" toont de rest.
const SHORT_COUNT = 4;

const FACT_ICONS: Record<BriefingFact['key'], typeof IconNotes> = {
  persoon: IconUser,
  bedrijf: IconBuildingSkyscraper,
  sector: IconUsersGroup,
  website: IconWorld,
  linkedin: IconBrandLinkedin,
};

const isEmptyFinding = (item: BriefingItem) =>
  /^niet gevonden/i.test(item.inlines[0]?.text ?? '');

export const BriefingDocument = ({ note, facts = [] }: { note: LeadNote; facts?: BriefingFact[] }) => {
  const theme = useTheme();
  const parsed = useMemo(() => parseBriefing(note.body ?? ''), [note.body]);
  const secondary = theme.font.color.secondary;

  const { isOpen, toggle } = useSectionState('briefing', CLOSED_BY_DEFAULT);
  const [full, setFull] = useState<ReadonlySet<string>>(new Set());
  // Leesbaarheid: ruimere regelafstand en hooguit ±70 tekens per regel.
  const reading = { lineHeight: 1.55, maxWidth: '70ch', overflowWrap: 'anywhere' as const };
  const linkStyle = { color: theme.color.blue, textDecoration: 'underline', textUnderlineOffset: 2 };

  const renderItem = (item: BriefingItem) => (
    <Text
      style={{
        ...reading,
        color: isEmptyFinding(item) ? secondary : undefined,
      }}
    >
      {item.inlines.map((inline, index) =>
        inline.href ? (
          <a key={index} href={inline.href} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            {inline.text}
          </a>
        ) : (
          <span key={index}>{inline.text}</span>
        ),
      )}
    </Text>
  );

  const stack = (gap: string, children: ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap, minWidth: 0 }}>{children}</div>
  );

  const renderList = (items: BriefingItem[]) =>
    stack(
      theme.spacing[2],
      items.map((item, index) => (
        <div
          key={index}
          style={{ display: 'grid', gap: theme.spacing[2], gridTemplateColumns: 'auto minmax(0, 1fr)' }}
        >
          <Text aria-hidden style={{ color: theme.font.color.tertiary }}>
            •
          </Text>
          {renderItem(item)}
        </div>
      )),
    );

  const renderGroups = (items: BriefingItem[]) =>
    stack(
      theme.spacing[4],
      groupByLabel(items).map((group, index) => (
        <div key={index}>
          {stack(
            theme.spacing[1],
            <>
              {group.label && (
                <Text style={{ color: secondary, fontWeight: theme.font.weight.medium }}>
                  {group.label}
                </Text>
              )}
              {group.items.map((item, itemIndex) => (
                <div key={itemIndex}>{renderItem(item)}</div>
              ))}
            </>,
          )}
        </div>
      )),
    );

  const renderRows = (items: BriefingItem[]) =>
    stack(
      theme.spacing[2],
      items.map((item, index) => (
        <div
          key={index}
          style={{
            alignItems: 'baseline',
            display: 'grid',
            gap: theme.spacing[3],
            gridTemplateColumns: 'minmax(0, 112px) minmax(0, 1fr)',
          }}
        >
          <Text style={{ color: secondary }}>{item.label}</Text>
          {renderItem(item)}
        </div>
      )),
    );

  const renderBody = (section: BriefingSection) => {
    // Oude briefings: de bronnenlijst toont de links zelf.
    const all =
      section.key === 'bronnen'
        ? section.items.map((item) => ({
            ...item,
            inlines: [...item.inlines, ...item.sources.flatMap((source) => [{ text: ' ' }, source])],
          }))
        : section.items;
    const items = full.has(section.key) ? all : all.slice(0, SHORT_COUNT);
    if (section.layout === 'groups') return renderGroups(items);
    return section.layout === 'rows' ? renderRows(items) : renderList(items);
  };

  const renderSection = (section: BriefingSection) => {
    const Icon = ICONS[section.key] ?? IconNotes;
    return (
      <div key={section.key}>
        <CollapsibleSection
          tone={theme.background.secondary}
          title={section.title}
          icon={<Icon size={16} color={secondary} aria-hidden />}
          summary={isOpen(section.key) ? undefined : section.items.length}
          isOpen={isOpen(section.key)}
          onToggle={() => toggle(section.key)}
          gap={theme.spacing[3]}
        >
          {renderBody(section)}
          {section.items.length > SHORT_COUNT && (
            <div>
              <Button
                size="sm"
                variant="ghost"
                color="neutral"
                onClick={() =>
                  setFull((current) => {
                    const next = new Set(current);
                    if (!next.delete(section.key)) next.add(section.key);
                    return next;
                  })
                }
              >
                {full.has(section.key) ? 'Minder tonen' : `Meer lezen (${section.items.length - SHORT_COUNT})`}
              </Button>
            </div>
          )}
        </CollapsibleSection>
      </div>
    );
  };

  // Kerngegevens uit de velden, met klikbare website en LinkedIn.
  const renderFacts = () =>
    facts.length > 0 ? (
      <div
        style={{
          background: theme.background.secondary,
          border: `1px solid ${theme.border.color.light}`,
          borderRadius: theme.border.radius.md,
          display: 'flex',
          flexWrap: 'wrap',
          gap: `${theme.spacing[2]} ${theme.spacing[5]}`,
          padding: theme.spacing[3],
        }}
      >
        {facts.map((fact) => {
          const Icon = FACT_ICONS[fact.key];
          return (
            <div key={fact.key} style={{ alignItems: 'center', display: 'flex', gap: theme.spacing[2], minWidth: 0 }}>
              <Icon size={16} color={secondary} aria-hidden />
              {fact.href ? (
                <a href={fact.href} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                  {fact.text}
                </a>
              ) : (
                <Text style={{ overflowWrap: 'anywhere' }}>{fact.text}</Text>
              )}
            </div>
          );
        })}
      </div>
    ) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[3], maxWidth: 840 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
        <Text style={{ fontWeight: theme.font.weight.semiBold }}>
          {note.title?.trim() || 'Briefing'}
        </Text>
        <Text style={{ color: secondary }}>
          {[formatNlDate(noteMoment(note)), parsed.disclaimer].filter(Boolean).join(' · ')}
        </Text>
      </div>

      {renderFacts()}

      {parsed.opening && (
        <div
          style={{
            background: theme.background.transparent.lighter,
            borderLeft: `2px solid ${theme.color.orange}`,
            borderRadius: theme.border.radius.md,
            padding: theme.spacing[3],
          }}
        >
          <CollapsibleSection
            title="Openingszin"
            icon={<IconMessageCircle size={16} color={secondary} aria-hidden />}
            isOpen={isOpen('openingszin')}
            onToggle={() => toggle('openingszin')}
          >
            <Text style={reading}>{parsed.opening}</Text>
          </CollapsibleSection>
        </div>
      )}

      {parsed.sections.filter((section) => !HIDDEN_SECTIONS.has(section.key)).map(renderSection)}
    </div>
  );
};
