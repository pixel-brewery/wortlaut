// #region Imports

import { describe, expect, it } from 'vitest';
import { eventValueOf } from './ValueCommandDirective';

// #endregion

describe('eventValueOf', () => {
  it('reads the value of the target', () => {
    const input = document.createElement('input');
    const event = new Event('input');

    input.value = 'Formal';
    input.addEventListener('input', (received) => expect(eventValueOf(received)).toBe('Formal'));
    input.dispatchEvent(event);

    expect.assertions(1);
  });

  it('reads the detail of a custom event', () => {
    expect(
      eventValueOf(new CustomEvent('selectionChanged', { detail: { newValue: 'error' } })),
    ).toEqual({ newValue: 'error' });
  });
});
