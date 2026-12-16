// #region Imports

import { inject, Injectable } from '@angular/core';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { map, type Observable, take } from 'rxjs';
import type {
  IRemoveWorkspaceDialogData,
  IRemoveWorkspaceOutcome,
} from '../view-presenters/dialogs/RemoveWorkspaceDialogViewPresenter';
import { RemoveWorkspaceDialogView } from '../views/dialogs/RemoveWorkspaceDialogView';

// #endregion

/**
 * Asks before a workspace goes from Wortlaut, and removes it when the user confirms.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class RemoveWorkspaceDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Opens the question for a workspace.
   *
   * @param workspaceId The workspace.
   * @returns What became of a confirmed removal, or `null` when the workspace was kept.
   */
  public show(workspaceId: string): Observable<IRemoveWorkspaceOutcome | null> {
    const reference = this._dialogs.show<IRemoveWorkspaceDialogData, IRemoveWorkspaceOutcome>(
      RemoveWorkspaceDialogView,
      {
        data: { workspaceId },
        hasBackdrop: true,
        backdropStrategy: 'own',
        pressEscapeToClose: true,
        clickOutsideToClose: false,
      },
    );

    return reference.closed.pipe(
      take(1),
      map((outcome) => (outcome.reason === 'positive' ? (outcome.result ?? null) : null)),
    );
  }

  // #endregion
}
