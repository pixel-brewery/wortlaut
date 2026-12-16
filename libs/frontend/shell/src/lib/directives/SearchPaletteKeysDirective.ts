// #region Imports

import { Directive, ElementRef, inject, input } from '@angular/core';
import type { Command } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * What a key does in the search palette.
 */
export type SearchPaletteKeyAction = 'close' | 'focus' | 'next' | 'previous' | 'choose' | null;

/**
 * Says what a key does in the search palette.
 *
 * @param event The key.
 * @returns Its action, or `null` for a key the palette leaves alone.
 */
export function searchPaletteKeyAction(
  event: Pick<KeyboardEvent, 'key' | 'isComposing'>,
): SearchPaletteKeyAction {
  if (event.isComposing) {
    return null;
  }

  switch (event.key) {
    case 'Escape':
      return 'close';
    case 'Tab':
      return 'focus';
    case 'ArrowDown':
      return 'next';
    case 'ArrowUp':
      return 'previous';
    case 'Enter':
      return 'choose';
    default:
      return null;
  }
}

/**
 * Answers the keys of the search palette: Escape closes it, Tab keeps the focus in its field, the arrow keys walk the
 * results and Enter opens the active one. None of these keys reaches the view behind the palette.
 */
@Directive({
  selector: '[wortlautSearchPaletteKeys]',
  host: { '(keydown)': 'onKeydown($event)' },
})
export class SearchPaletteKeysDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Properties

  /**
   * Gets the command that closes the palette.
   *
   * @readonly
   */
  public readonly close = input.required<Command<void>>({ alias: 'wortlautSearchPaletteKeys' });

  /**
   * Gets the command that walks the results.
   *
   * @readonly
   */
  public readonly move = input.required<Command<1 | -1>>({
    alias: 'wortlautSearchPaletteKeysMove',
  });

  /**
   * Gets the command that opens the active result.
   *
   * @readonly
   */
  public readonly choose = input.required<Command<void>>({
    alias: 'wortlautSearchPaletteKeysChoose',
  });

  // #endregion

  // #region Methods

  /**
   * Answers a key.
   *
   * @param event The key.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const action = searchPaletteKeyAction(event);

    if (action === null) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    switch (action) {
      case 'close':
        this.close().execute();
        break;
      case 'focus':
        this._host.querySelector<HTMLElement>('mosaik-searchbox')?.focus();
        break;
      case 'next':
      case 'previous':
        this.move().execute(action === 'next' ? 1 : -1);
        break;
      default:
        this.choose().execute();
        break;
    }
  }

  // #endregion
}
