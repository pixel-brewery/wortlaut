// #region Imports

import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Cancel, type IDialogRef } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { take } from 'rxjs';
import type { IRulePackAddDialogData } from '../contracts/IRulePackAddDialogData';
import { RulePackAdder } from '../services/RulePackAdder';
import { RulePacksViewPresenter } from './RulePacksViewPresenter';

// #endregion

/**
 * Owns the route of Add a rule pack: the dialog is open while the route is, and closing it goes back to Rule packs, which
 * says what became of an installed pack.
 */
@Injectable()
export class RulePackAddViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _packs = inject(RulePacksViewPresenter);
  private readonly _adder = inject(RulePackAdder);
  private _dialog: IDialogRef<IRulePackAddDialogData, void> | null = null;

  // #endregion

  // #region Methods

  /**
   * Opens the dialog with the route, filled in with a pack of Available when the route names one.
   *
   * @public
   * @override
   */
  public override initialize(): void {
    super.initialize();

    const dialog = this._adder.add({
      source: this._route.snapshot.queryParamMap.get('source'),
      installed: (write) => this._packs.showWrite(write),
    });

    this._dialog = dialog;
    dialog.closed.pipe(take(1)).subscribe(() => {
      if (this._dialog === dialog) {
        this._dialog = null;
        void this._router.navigate(['/rule-packs']);
      }
    });
  }

  /**
   * Closes the dialog when the route goes elsewhere.
   *
   * @public
   * @override
   */
  public override dispose(): void {
    const dialog = this._dialog;

    this._dialog = null;
    dialog?.close(Cancel.none());
    super.dispose();
  }

  // #endregion
}
