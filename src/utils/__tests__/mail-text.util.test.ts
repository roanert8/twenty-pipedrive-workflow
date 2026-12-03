import { describe, expect, it } from 'vitest';

import { fillTemplate } from 'src/utils/fill-template.util';
import { plainTextToHtml } from 'src/utils/plain-text-to-html.util';

describe('fillTemplate', () => {
  it('vult alle plekken in', () => {
    expect(
      fillTemplate('{voornaam} bij {bedrijf}, {voornaam}', { voornaam: 'Eva', bedrijf: 'Acme' }),
    ).toBe('Eva bij Acme, Eva');
  });
});

describe('plainTextToHtml', () => {
  it('maakt alinea-s en regeleindes en escapet html', () => {
    expect(plainTextToHtml('a <b>\nc\n\nd')).toBe('<p>a &lt;b&gt;<br>c</p><p>d</p>');
  });
});
