import type { NoteInline } from 'src/front-components/utils/parse-note-markdown.util';
import type { BriefingItem } from 'src/types/briefing';
import { shortUrl } from 'src/utils/link-format.util';

const MAX_LABEL = 48;

// Alle bronlinks van een categorie, één keer per adres, met een kort leesbaar label voor de voet.
export const collectSectionSources = (items: BriefingItem[]): NoteInline[] => {
  const seen = new Set<string>();
  const sources: NoteInline[] = [];
  for (const item of items) {
    for (const source of item.sources) {
      if (!source.href || seen.has(source.href)) continue;
      seen.add(source.href);
      const label = shortUrl(source.href).replace(/[?#].*$/, '');
      sources.push({
        ...source,
        text: label.length > MAX_LABEL ? `${label.slice(0, MAX_LABEL - 1)}…` : label,
      });
    }
  }
  return sources;
};
