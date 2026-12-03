import type { NoteInline } from 'src/front-components/utils/parse-note-markdown.util';

export type BriefingLayout = 'list' | 'groups' | 'rows';

export type BriefingItem = {
  label: string | null;
  inlines: NoteInline[];
  sources: NoteInline[];
};

export type BriefingSection = {
  key: string;
  title: string;
  layout: BriefingLayout;
  items: BriefingItem[];
};

export type ParsedBriefing = {
  opening: string | null;
  disclaimer: string | null;
  sections: BriefingSection[];
};
