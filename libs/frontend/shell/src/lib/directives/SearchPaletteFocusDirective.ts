// #region Imports

import { afterRenderEffect, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';

// #endregion

/**
 * Moves the focus into the open search palette and gives it back to the element it came from when the palette
 * closes. It keeps the active result in view. It sits on the palette's layer, which exists only while it is open.
 */
@Directive({
  selector: '[wortlautSearchPaletteFocus]',
})
export class SearchPaletteFocusDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private _opener: HTMLElement | null = null;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `SearchPaletteFocusDirective` class.
   */
  public constructor() {
    const opener = this._host.ownerDocument.activeElement;

    this._opener = opener instanceof HTMLElement ? opener : null;

    // The field's own render can follow Angular's, so retry focus on the next frame.
    afterRenderEffect((onCleanup) => {
      this.focusSearchField();

      const frame = requestAnimationFrame(() => this.focusSearchField());

      onCleanup(() => cancelAnimationFrame(frame));
    });

    afterRenderEffect(() => {
      if (this.activeId()) {
        this._host.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
      }
    });

    inject(DestroyRef).onDestroy(() => this.restoreFocus());
  }

  // #endregion

  // #region Properties

  /**
   * Gets the id of the active result, which stays in view.
   *
   * @readonly
   */
  public readonly activeId = input<string | null>(null, { alias: 'wortlautSearchPaletteFocus' });

  // #endregion

  // #region Methods

  private focusSearchField(): void {
    this._host.querySelector<HTMLElement>('mosaik-searchbox')?.focus();
  }

  private restoreFocus(): void {
    const opener = this._opener;

    this._opener = null;

    if (opener?.isConnected) {
      opener.focus();
    }
  }

  // #endregion
}
