// #region Imports

import { inject, Injectable } from '@angular/core';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type {
  WorkspaceImportPreview,
  WorkspaceImportResult,
} from '@pixel-brewery/wortlaut-contracts';
import { map, type Observable, take } from 'rxjs';
import type { IImportWorkspaceDialogData } from '../view-presenters/dialogs/ImportWorkspaceDialogViewPresenter';
import { ImportWorkspaceDialogView } from '../views/dialogs/ImportWorkspaceDialogView';

// #endregion

/**
 * Asks whether a checked workspace file is imported. Nothing changes until the user imports it.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class ImportWorkspaceDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Opens the question for a checked file.
   *
   * @param preview What the file would add.
   * @returns What the import did, or `null` when the question was closed without one.
   */
  public show(preview: WorkspaceImportPreview): Observable<WorkspaceImportResult | null> {
    const reference = this._dialogs.show<IImportWorkspaceDialogData, WorkspaceImportResult>(
      ImportWorkspaceDialogView,
      {
        data: { preview },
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
