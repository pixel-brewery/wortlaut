// #region Imports

import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

// #endregion

/**
 * Focuses its host once it has rendered, for example the search field of a dialog that just opened.
 *
 * @remarks
 * A Mosaik control renders its own input asynchronously, so the directive waits for the control's definition and
 * update before it forwards focus into it, and leaves focus alone when the host has gone in the meantime.
 *
 * @example
 * ```html
 * <mosaik-searchbox wortlautInitialFocus />
 * ```
 */
@Directive({
  selector: '[wortlautInitialFocus]',
})
export class InitialFocusDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `InitialFocusDirective` class.
   */
  public constructor() {
    afterNextRender(() => void this.focus());
  }

  // #endregion

  // #region Methods

  /**
   * Waits for the control to render, then focuses it.
   *
   * @returns When it is focused.
   */
  private async focus(): Promise<void> {
    const host = this._host as HTMLElement & { updateComplete?: unknown };
    const tag = host.localName;

    // A dialog's first opening can render the control before its element is defined.
    if (tag.includes('-')) {
      await customElements.whenDefined(tag);
    }

    if (host.updateComplete instanceof Promise) {
      await host.updateComplete;
    }

    if (host.isConnected) {
      host.focus();
    }
  }

  // #endregion
}
