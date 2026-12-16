// #region Imports

import { inject, Injectable } from '@angular/core';
import { Cancel, DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Observable, take } from 'rxjs';
import type { IGenerateAddLocaleDialogData } from '../contracts/IGenerateAddLocaleDialogData';
import { GenerateAddLocaleDialogView } from '../views/dialogs/GenerateAddLocaleDialogView';

// #endregion

/**
 * Opens the dialog of a new locale in Generate: set up.
 */
@Injectable({ providedIn: 'root' })
export class GenerateAddLocaleDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Opens the dialog when subscribed and closes it when the subscription ends first, for example with its view.
   *
   * @param data What the dialog takes from Generate: set up.
   * @returns The added locale, or `null` when the dialog was dismissed.
   */
  public open(data: IGenerateAddLocaleDialogData): Observable<string | null> {
    return new Observable<string | null>((subscriber) => {
      const reference = this._dialogs.show<IGenerateAddLocaleDialogData, string>(
        GenerateAddLocaleDialogView,
        {
          data,
          hasBackdrop: true,
          backdropStrategy: 'own',
          pressEscapeToClose: true,
        },
      );
      let isClosed = false;
      const subscription = reference.closed.pipe(take(1)).subscribe((outcome) => {
        isClosed = true;
        subscriber.next(outcome.reason === 'positive' ? (outcome.result ?? null) : null);
        subscriber.complete();
      });

      return () => {
        subscription.unsubscribe();

        if (!isClosed) {
          reference.close(Cancel.none());
        }
      };
    });
  }

  // #endregion
}
