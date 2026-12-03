import { Text } from 'twenty-ui/primitives/typography';
import { useTheme } from 'twenty-ui/theme';

import {
  type NoteInline,
  parseNoteMarkdown,
} from 'src/front-components/utils/parse-note-markdown.util';

export const NoteMarkdown = ({ markdown }: { markdown: string }) => {
  const theme = useTheme();

  const renderInlines = (inlines: NoteInline[]) =>
    inlines.map((inline, index) =>
      inline.href ? (
        <a
          key={index}
          href={inline.href}
          target="_blank"
          rel="noreferrer"
          style={{ color: theme.font.color.secondary }}
        >
          {inline.text}
        </a>
      ) : (
        <span key={index}>{inline.text}</span>
      ),
    );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing[1] }}>
      {parseNoteMarkdown(markdown).map((block, index) => {
        if (block.kind === 'heading') {
          return (
            <Text
              key={index}
              style={{
                fontWeight: theme.font.weight.medium,
                marginTop: index === 0 ? undefined : theme.spacing[2],
              }}
            >
              {renderInlines(block.inlines)}
            </Text>
          );
        }
        if (block.kind === 'bullet') {
          return (
            <div
              key={index}
              style={{
                display: 'grid',
                gap: theme.spacing[1],
                gridTemplateColumns: 'auto minmax(0, 1fr)',
              }}
            >
              <Text aria-hidden style={{ color: theme.font.color.tertiary }}>
                •
              </Text>
              <Text style={{ overflowWrap: 'anywhere' }}>{renderInlines(block.inlines)}</Text>
            </div>
          );
        }
        return (
          <Text key={index} style={{ overflowWrap: 'anywhere' }}>
            {renderInlines(block.inlines)}
          </Text>
        );
      })}
    </div>
  );
};
