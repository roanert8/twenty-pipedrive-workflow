import { describe, expect, it } from 'vitest';

import { timelinePreview } from 'src/front-components/utils/timeline-preview.util';

describe('timelinePreview', () => {
  it('toont de eerste regel en meldt dat er meer is', () => {
    expect(timelinePreview('Ha Sanne,\nM’n geheugen\nGroet')).toEqual({ firstLine: 'Ha Sanne,', hasMore: true });
  });

  it('kan een korte notitie van één regel niet uitklappen', () => {
    expect(timelinePreview('Teruggebeld, geen interesse')).toEqual({
      firstLine: 'Teruggebeld, geen interesse',
      hasMore: false,
    });
  });

  it('kan een lange enkele regel wel uitklappen', () => {
    const long = 'woord '.repeat(80).trim();
    expect(timelinePreview(long).hasMore).toBe(true);
  });

  it('geeft niets zonder inhoud', () => {
    expect(timelinePreview(null)).toEqual({ firstLine: '', hasMore: false });
  });
});
