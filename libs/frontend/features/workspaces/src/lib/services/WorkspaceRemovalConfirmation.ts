// #region Imports

import { inject, Injectable } from '@angular/core';
import { MessageBoxService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { firstValueFrom } from 'rxjs';

// #endregion

/**
 * The answer of the removal confirmation.
 */
export type WorkspaceRemovalAnswer = 'ok' | 'cancel';

/**
 * The automation identifier of the confirmation, which the desktop acceptance check uses.
 */
const TEST_ID = 'workspace-remove-confirmation';

/**
 * Asks for the second, explicit confirmation before a workspace leaves this computer.
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceRemovalConfirmation {
  // #region Fields

  private readonly _messageBoxes = inject(MessageBoxService);

  // #endregion

  // #region Methods

  /**
   * Shows the confirmation with Cancel focused. Escape cancels, a click outside does nothing.
   *
   * @param name The name of the workspace.
   * @returns `ok` only for Remove workspace, otherwise `cancel`, once the message box has closed and given focus back.
   */
  public async confirm(name: string): Promise<WorkspaceRemovalAnswer> {
    const reference = this._messageBoxes.show({
      header: `Remove ${name}?`,
      message:
        'This removes the workspace from Wortlaut on this computer. Your repository folders and their files stay where they are.',
      variant: 'danger',
      buttons: 'okCancel',
      initialResult: 'cancel',
      intl: { okLabel: 'Remove workspace', cancelLabel: 'Cancel' },
      hasBackdrop: true,
      pressEscapeToClose: true,
      clickOutsideToClose: false,
    });
    const detached = firstValueFrom(reference.overlayRef.detachments());

    reference.element.setAttribute('test-id', TEST_ID);

    // Escape only reports a negative result to the reference; the message box itself still has to close.
    const attempts = reference.closeAttempted.subscribe(() => void reference.element.close());

    try {
      const [outcome] = await Promise.all([firstValueFrom(reference.closed), detached]);

      return outcome.reason === 'positive' && outcome.result === 'ok' ? 'ok' : 'cancel';
    } finally {
      attempts.unsubscribe();
    }
  }

  // #endregion
}
