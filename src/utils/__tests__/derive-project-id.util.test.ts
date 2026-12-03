import { describe, expect, it } from 'vitest';

import { deriveProjectId } from 'src/utils/derive-project-id.util';

describe('deriveProjectId', () => {
  const id = 'ed718a2a-73f9-472c-9ff2-de2866dfd58e';

  it('is deterministisch en verschilt van het deal-id', () => {
    expect(deriveProjectId(id)).toBe(deriveProjectId(id));
    expect(deriveProjectId(id)).not.toBe(id);
  });

  it('blijft een geldig uuid', () => {
    expect(deriveProjectId(id)).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
