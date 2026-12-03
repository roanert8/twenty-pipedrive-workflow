import { describe, expect, it } from 'vitest';

import { stepSuggestion } from 'src/utils/step-suggestion.util';

describe('stepSuggestion', () => {
  it('stelt per soort een titel voor', () => {
    expect(stepSuggestion('BELLEN', 'Sanne Visser')).toBe('Bellen met Sanne Visser');
    expect(stepSuggestion('EMAIL', 'Sanne Visser')).toBe('E-mail aan Sanne Visser');
    expect(stepSuggestion('TAAK', '')).toBe('Opvolgen: contact');
  });
});
