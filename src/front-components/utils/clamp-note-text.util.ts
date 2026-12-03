import { parseNoteMarkdown } from 'src/front-components/utils/parse-note-markdown.util';

const MAX_LINES = 3;
const MAX_CHARS = 240;

// De regelbreedte is in het widget niet te meten; daarom kort op regels en tekens,
// ongeveer drie regels. Markdown-tekens verdwijnen, zodat de voorvertoning leesbaar is.
export const clampNoteText = (text: string): { preview: string; isLong: boolean } => {
  const lines = parseNoteMarkdown(text).map((block) =>
    block.inlines.map((inline) => inline.text).join(''),
  );
  const visible = lines.slice(0, MAX_LINES).join('\n');
  if (lines.length <= MAX_LINES && visible.length <= MAX_CHARS) {
    return { preview: visible, isLong: false };
  }
  const cut = visible.length > MAX_CHARS ? visible.slice(0, MAX_CHARS).replace(/\s+\S*$/, '') : visible;
  return { preview: `${cut}…`, isLong: true };
};
