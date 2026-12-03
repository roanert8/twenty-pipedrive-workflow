export type NoteInline = { text: string; href?: string };
export type NoteBlock = { kind: 'heading' | 'bullet' | 'text'; inlines: NoteInline[] };

const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
const ESCAPED = /\\([\\`*_{}[\]()#+\-.!&<>~|])/g;

const clean = (text: string) => text.replace(/\*\*/g, '').replace(ESCAPED, '$1');

const BARE_URL = /https?:\/\/[^\s)<>\]]+/g;

// Kale URL's in lopende tekst worden ook klikbaar; leestekens aan het eind horen bij de zin.
const linkBareUrls = (text: string): NoteInline[] => {
  const parts: NoteInline[] = [];
  let position = 0;
  for (const match of text.matchAll(BARE_URL)) {
    const url = match[0].replace(/[.,;:!?]+$/, '');
    if (match.index > position) parts.push({ text: text.slice(position, match.index) });
    parts.push({ text: url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), href: url });
    position = match.index + url.length;
  }
  if (position < text.length) parts.push({ text: text.slice(position) });
  return parts;
};

const parseInlines = (line: string): NoteInline[] => {
  const inlines: NoteInline[] = [];
  let position = 0;
  for (const match of line.matchAll(LINK)) {
    if (match.index > position) inlines.push(...linkBareUrls(clean(line.slice(position, match.index))));
    inlines.push({ text: clean(match[1]), href: match[2] });
    position = match.index + match[0].length;
  }
  if (position < line.length) inlines.push(...linkBareUrls(clean(line.slice(position))));
  return inlines;
};

// Alleen wat notities echt gebruiken: koppen, opsommingen, tekst en http(s)-links.
export const parseNoteMarkdown = (markdown: string): NoteBlock[] =>
  markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => {
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      if (heading) return { kind: 'heading' as const, inlines: parseInlines(heading[1]) };
      const bullet = line.match(/^[-*]\s+(.*)$/);
      if (bullet) return { kind: 'bullet' as const, inlines: parseInlines(bullet[1]) };
      return { kind: 'text' as const, inlines: parseInlines(line) };
    });
