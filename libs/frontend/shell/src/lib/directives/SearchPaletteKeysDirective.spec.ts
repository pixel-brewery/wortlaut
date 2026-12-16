// #region Imports

import { describe, expect, it } from 'vitest';
import { searchPaletteKeyAction } from './SearchPaletteKeysDirective';

// #endregion

describe('searchPaletteKeyAction', () => {
  it('closes, keeps the focus, walks and opens', () => {
    expect(searchPaletteKeyAction({ key: 'Escape', isComposing: false })).toBe('close');
    expect(searchPaletteKeyAction({ key: 'Tab', isComposing: false })).toBe('focus');
    expect(searchPaletteKeyAction({ key: 'ArrowDown', isComposing: false })).toBe('next');
    expect(searchPaletteKeyAction({ key: 'ArrowUp', isComposing: false })).toBe('previous');
    expect(searchPaletteKeyAction({ key: 'Enter', isComposing: false })).toBe('choose');
  });

  it('leaves other keys and a composition alone', () => {
    expect(searchPaletteKeyAction({ key: 'a', isComposing: false })).toBeNull();
    expect(searchPaletteKeyAction({ key: 'Enter', isComposing: true })).toBeNull();
  });
});
