// #region Imports

import { inject, Injectable } from '@angular/core';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { firstValueFrom } from 'rxjs';
import type { ILocalePickerDialogData } from '../contracts/ILocalePickerDialogData';
import { LocalePickerDialogView } from '../views/dialogs/LocalePickerDialogView';

// #endregion

type DialogConfig = NonNullable<Parameters<DialogService['show']>[1]>;

/**
 * The width of the dialog, bounded by the window. Mosaik's length type has no `min()`, which its CSS accepts. The
 * height follows the content, which the view bounds by the window.
 */
const SIZE = {
  width: 'min(calc(var(--mosaik-layout-space) * 72), calc(100vw - var(--mosaik-layout-space) * 4))',
} as unknown as DialogConfig['size'];

/**
 * The largest size of the dialog, a margin inside the window.
 */
const MAX_SIZE = {
  width: 'calc(100vw - var(--mosaik-layout-space) * 4)',
  height: 'calc(100dvh - var(--mosaik-layout-space) * 4)',
} as unknown as DialogConfig['maxSize'];

/**
 * Opens Add target languages: a searchable, cancelable selection of ISO languages.
 */
@Injectable({ providedIn: 'root' })
export class LocalePicker {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows Add target languages. Escape closes it, a click outside does not.
   *
   * @param excludedCodes The base and target identifiers of the project, which it does not offer again.
   * @returns The confirmed languages, or `null` when it was cancelled or closed.
   */
  public async pick(excludedCodes: ReadonlyArray<string>): Promise<ReadonlyArray<string> | null> {
    const reference = this._dialogs.show<ILocalePickerDialogData, ReadonlyArray<string>>(
      LocalePickerDialogView,
      {
        data: { excludedCodes },
        hasBackdrop: true,
        backdropStrategy: 'own',
        pressEscapeToClose: true,
        clickOutsideToClose: false,
        size: SIZE,
        maxSize: MAX_SIZE,
      },
    );
    const outcome = await firstValueFrom(reference.closed);

    return outcome.reason === 'positive' ? (outcome.result ?? null) : null;
  }

  // #endregion
}
