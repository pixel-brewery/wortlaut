// #region Imports

import { describe, expect, it } from 'vitest';
import { removalFocusSelectors } from './RemovalFocusDirective';

// #endregion

describe('removalFocusSelectors', () => {
  it('prefers the control that started the confirmation, then the next safe one', () => {
    const selectors = removalFocusSelectors('w1');

    expect(selectors).toEqual([
      'mosaik-press-button[test-id="workspace-remove-w1"]',
      '[test-id^="workspace-open-"]:not([disabled])',
      '[test-id="create-workspace"]:not([disabled])',
      '[test-id="workspace-name"]',
    ]);
  });
});
