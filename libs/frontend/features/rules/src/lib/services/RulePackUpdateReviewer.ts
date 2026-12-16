// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DialogService,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type { IRulePackUpdateDialogData } from '../contracts/IRulePackUpdateDialogData';
import { RulePackUpdateDialogView } from '../views/dialogs/RulePackUpdateDialogView';

// #endregion

/**
 * Opens Review update. Nothing is written until the review is approved.
 */
@Injectable({ providedIn: 'root' })
export class RulePackUpdateReviewer {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows an update for review. Neither Escape nor a click outside closes it.
   *
   * @param data The update and how Rule packs answers it.
   * @returns The open dialog, which Rule packs closes once the update is written.
   */
  public review(data: IRulePackUpdateDialogData): IDialogRef<IRulePackUpdateDialogData, void> {
    return this._dialogs.show<IRulePackUpdateDialogData, void>(RulePackUpdateDialogView, {
      data,
      hasBackdrop: true,
      backdropStrategy: 'own',
      pressEscapeToClose: false,
      clickOutsideToClose: false,
      size: { width: '800px' },
    });
  }

  // #endregion
}
