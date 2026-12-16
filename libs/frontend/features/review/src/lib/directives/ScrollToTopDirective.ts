// #region Imports

import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';

// #endregion

/**
 * Scrolls its host back to the top after a render in which its key changed, and when it appears.
 *
 * @example
 * ```html
 * <div [wortlautScrollToTop]="`${presenter.selectedId()}:${presenter.filePage()}`"></div>
 * ```
 */
@Directive({
  selector: '[wortlautScrollToTop]',
})
export class ScrollToTopDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `ScrollToTopDirective` class.
   */
  public constructor() {
    afterRenderEffect(() => {
      this.key();
      this._host.scrollTop = 0;
    });
  }

  // #endregion

  // #region Properties

  /**
   * Gets the key whose change opens the host at its beginning, for example the selected item and its page.
   *
   * @readonly
   */
  public readonly key = input<unknown>(undefined, { alias: 'wortlautScrollToTop' });

  // #endregion
}
