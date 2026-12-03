import { describe, expect, it } from 'vitest';

import { projectNeedsAttention } from 'src/utils/project-needs-attention.util';
import { projectProgress } from 'src/utils/project-progress.util';

const now = new Date('2026-11-09T10:00:00.000Z');

describe('projectNeedsAttention', () => {
  it('is vals bij op koers zonder te late taken', () => {
    expect(projectNeedsAttention('OP_KOERS', ['2026-11-09T08:00:00.000Z', null], now)).toBe(false);
  });

  it('is waar bij een te late open taak of afwijkende gezondheid', () => {
    expect(projectNeedsAttention('OP_KOERS', ['2026-11-08T08:00:00.000Z'], now)).toBe(true);
    expect(projectNeedsAttention('RISICO', [], now)).toBe(true);
  });
});

describe('projectProgress', () => {
  it('rekent afgeronde taken om naar procenten', () => {
    expect(projectProgress(1, 3)).toBe(33);
    expect(projectProgress(0, 0)).toBe(0);
    expect(projectProgress(2, 2)).toBe(100);
  });
});
