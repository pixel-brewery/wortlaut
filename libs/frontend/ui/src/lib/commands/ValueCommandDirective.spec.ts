// #region Imports

import { describe, expect, it } from 'vitest';
import { eventValueOf } from './ValueCommandDirective';

// #endregion

describe('eventValueOf', () => {
  it('reads the value of the target', () => {
    const event = new Event('input');

    Object.defineProperty(event, 'target', { value: { value: 'Formal' } });

    expect(eventValueOf(event)).toBe('Formal');
  });

  it('reads the detail of a custom event', () => {
    expect(
      eventValueOf(new CustomEvent('selectionChanged', { detail: { newValue: 'error' } })),
    ).toEqual({ newValue: 'error' });
  });
});
