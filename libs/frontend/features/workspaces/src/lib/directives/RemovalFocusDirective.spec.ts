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

  it('finds the fallback when the workspace is gone', () => {
    document.body.innerHTML = `
      <mosaik-button test-id="workspace-open-w2" disabled></mosaik-button>
      <mosaik-button test-id="workspace-open-w3"></mosaik-button>
    `;

    const target = removalFocusSelectors('w1')
      .map((selector) => document.querySelector(selector))
      .find((element) => element !== null);

    expect(target?.getAttribute('test-id')).toBe('workspace-open-w3');
    document.body.innerHTML = '';
  });
});
