import { describe, expect, it } from 'vitest';

import { escapeLike } from 'src/utils/escape-like.util';
import { normalizeName } from 'src/utils/normalize-name.util';
import { normalizeUrl } from 'src/utils/normalize-url.util';

describe('lead matching', () => {
  it('maakt wildcards letterlijk', () => {
    expect(escapeLike('50%_x')).toBe('50\\%\\_x');
  });

  it('negeert hoofdletters en dubbele spaties in namen', () => {
    expect(normalizeName('  Foo   "BV", Bar ')).toBe('foo "bv", bar');
  });

  it('maakt linkedin-urls vergelijkbaar', () => {
    expect(normalizeUrl('https://www.LinkedIn.com/in/Jan/')).toBe('linkedin.com/in/jan');
    expect(normalizeUrl('')).toBeNull();
  });
});
