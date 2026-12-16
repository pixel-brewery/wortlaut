// #region Imports

import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import { ErrorStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/error-state';

// #endregion

/**
 * The state of a view whose data could not be loaded, with the true reason and a way to try again. Its texts go through
 * the slots, because the element does not render header and content properties that change after its first render.
 */
@Component({
  selector: 'wortlaut-failure-state',
  imports: [ButtonComponent, ErrorStateComponent],
  template: `
    <div class="state-frame">
      <mosaik-error-state>
        <span slot="header" class="state-title">{{ header() }}</span>
        <span class="muted">{{ message() }}</span>
        <mosaik-button
          slot="actions"
          label="Try again"
          variant="neutral"
          appearance="outline"
          (click)="requestRetry()"
        />
      </mosaik-error-state>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FailureStateComponent {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Properties

  /**
   * Says what failed.
   *
   * @readonly
   */
  public readonly header = input('This could not be loaded');

  /**
   * Gives the reason.
   *
   * @readonly
   */
  public readonly message = input<string | null>(null);

  // #endregion

  // #region Methods

  /**
   * Asks to load it again through a DOM `retry` event on the host, so a view binds it like the events of Mosaik's
   * elements, for example with `[presenterCommand]="{ retry: presenter.reloadCommand }"`.
   */
  protected requestRetry(): void {
    this._host.dispatchEvent(new CustomEvent('retry'));
  }

  // #endregion
}
