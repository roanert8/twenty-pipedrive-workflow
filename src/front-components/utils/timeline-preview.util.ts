import { clampNoteText } from 'src/front-components/utils/clamp-note-text.util';

// Dicht: alleen de eerste regel. Uitklappen kan zodra er meer is dan die regel.
export const timelinePreview = (detail: string | null): { firstLine: string; hasMore: boolean } => {
  if (!detail) return { firstLine: '', hasMore: false };
  const { preview, isLong } = clampNoteText(detail);
  const [first = '', ...rest] = preview.split('\n');
  const firstLine = first.replace(/…$/, '');
  return { firstLine, hasMore: isLong || rest.some((line) => line.trim() !== '') };
};
