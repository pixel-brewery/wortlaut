// #region Imports

import { describe, expect, it } from 'vitest';
import { activationKeyOf } from './ActivateCommandDirective';

// #endregion

function key(value: string, modifiers: Partial<KeyboardEventInit> = {}): KeyboardEvent {
  return new KeyboardEvent('keydown', { key: value, ...modifiers });
}

describe('activationKeyOf', () => {
  it('activates on Enter and Space', () => {
    expect(activationKeyOf(key('Enter'), ['Enter', ' '])).toBe('Enter');
    expect(activationKeyOf(key(' '), ['Enter', ' '])).toBe(' ');
  });

  it('ignores other keys, keys it is not given and keys held with a modifier', () => {
    expect(activationKeyOf(key('a'), ['Enter', ' '])).toBeNull();
    expect(activationKeyOf(key(' '), ['Enter'])).toBeNull();
    expect(activationKeyOf(key('Enter', { shiftKey: true }), ['Enter'])).toBeNull();
    expect(activationKeyOf(key('Enter', { metaKey: true }), ['Enter'])).toBeNull();
    expect(activationKeyOf(key('Enter', { ctrlKey: true }), ['Enter'])).toBeNull();
    expect(activationKeyOf(key('Enter', { altKey: true }), ['Enter'])).toBeNull();
  });
});
