// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DialogService,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type { IRulePackAddDialogData } from '../contracts/IRulePackAddDialogData';
import { RulePackAddDialogView } from '../views/dialogs/RulePackAddDialogView';

// #endregion

/**
 * Opens Add a rule pack: it checks a pack without running anything and pins it.
 */
@Injectable({ providedIn: 'root' })
export class RulePackAdder {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows Add a rule pack. Neither Escape nor a click outside closes it.
   *
   * @param data Where it starts and how Rule packs learns what it installed.
   * @returns The open dialog. It closes positively after Install and pin, negatively on Cancel.
   */
  public add(data: IRulePackAddDialogData): IDialogRef<IRulePackAddDialogData, void> {
    return this._dialogs.show<IRulePackAddDialogData, void>(RulePackAddDialogView, {
      data,
      hasBackdrop: true,
      backdropStrategy: 'own',
      pressEscapeToClose: false,
      clickOutsideToClose: false,
      size: { width: '720px' },
    });
  }

  // #endregion
}
