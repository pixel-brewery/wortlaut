// #region Imports

import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';
import type { IRemovalFocusRequest } from '../view-presenters/WorkspacesViewPresenter';

// #endregion

/**
 * The controls that take focus after a removal, in their order: the hold-to-remove control of the workspace, else the
 * first enabled Open, else Create workspace, else the name field.
 *
 * @param workspaceId The workspace whose control started the confirmation.
 * @returns The selectors in their order.
 */
export function removalFocusSelectors(workspaceId: string): ReadonlyArray<string> {
  return [
    `mosaik-press-button[test-id="workspace-remove-${workspaceId}"]`,
    '[test-id^="workspace-open-"]:not([disabled])',
    '[test-id="create-workspace"]:not([disabled])',
    '[test-id="workspace-name"]',
  ];
}

/**
 * Gives focus back after a removal confirmation closed: to the hold-to-remove control that started it, or, when that
 * workspace is gone, to the next safe control inside the host.
 *
 * @remarks
 * Each new request moves focus once, after Angular rendered its result and Mosaik re-enabled the control. A request
 * that arrives while another confirmation or removal is going on leaves focus where it is.
 *
 * @example
 * ```html
 * <main [wortlautRemovalFocus]="presenter.focusRequest()" [wortlautRemovalFocusBlocked]="presenter.removingId() !== null"></main>
 * ```
 */
@Directive({
  selector: '[wortlautRemovalFocus]',
})
export class RemovalFocusDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private _handled: IRemovalFocusRequest | null = null;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `RemovalFocusDirective` class.
   */
  public constructor() {
    afterRenderEffect(() => {
      const request = this.request();

      if (!request || request === this._handled) {
        return;
      }

      this._handled = request;

      const target = this.resolve(request.workspaceId);

      if (target) {
        void this.focusAfterRender(target);
      }
    });
  }

  // #endregion

  // #region Properties

  /**
   * Gets the latest request to give focus back.
   *
   * @readonly
   */
  public readonly request = input<IRemovalFocusRequest | null>(null, {
    alias: 'wortlautRemovalFocus',
  });

  /**
   * Gets whether another confirmation or removal is going on, which keeps focus where it is.
   *
   * @readonly
   */
  public readonly blocked = input(false, { alias: 'wortlautRemovalFocusBlocked' });

  // #endregion

  // #region Methods

  /**
   * Finds the control that takes focus.
   *
   * @param workspaceId The workspace whose control started the confirmation.
   * @returns The control, or `null`.
   */
  private resolve(workspaceId: string): HTMLElement | null {
    for (const selector of removalFocusSelectors(workspaceId)) {
      const target = this._host.querySelector<HTMLElement>(selector);

      if (target?.isConnected) {
        return target;
      }
    }

    return null;
  }

  /**
   * Waits for Mosaik to re-enable the control before forwarding focus into its native control.
   *
   * @param target The control.
   * @returns When it is focused.
   */
  private async focusAfterRender(target: HTMLElement): Promise<void> {
    if ('updateComplete' in target && target.updateComplete instanceof Promise) {
      await target.updateComplete;
    }

    if (target.isConnected && !this.blocked()) {
      target.focus();
    }
  }

  // #endregion
}
