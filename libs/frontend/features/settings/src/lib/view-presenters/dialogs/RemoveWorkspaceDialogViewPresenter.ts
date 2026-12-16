// #region Imports

import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  Cancel,
  DIALOG_REF,
  DIALOG_REF_DATA,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { DesktopApi } from '@pixel-brewery/wortlaut-frontend-core';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * What the question about removing a workspace is opened with.
 */
export interface IRemoveWorkspaceDialogData {
  /**
   * Gets the workspace to remove.
   *
   * @readonly
   */
  readonly workspaceId: string;
}

/**
 * What became of a confirmed removal.
 */
export interface IRemoveWorkspaceOutcome {
  /**
   * Gets why the workspace could not be removed, or `null` once it is gone.
   *
   * @readonly
   */
  readonly error: string | null;
}

/**
 * Owns the question before a workspace goes from Wortlaut. The user's files stay where they are. A confirmed removal
 * leaves for the list of workspaces and closes positive; a failed one closes positive with its reason for the page.
 */
@Injectable()
export class RemoveWorkspaceDialogViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _api = inject(DesktopApi);
  private readonly _router = inject(Router);
  private readonly _dialog =
    inject<IDialogRef<IRemoveWorkspaceDialogData, IRemoveWorkspaceOutcome>>(DIALOG_REF);
  private readonly _workspaceId = (inject(DIALOG_REF_DATA) as IRemoveWorkspaceDialogData)
    .workspaceId;
  private readonly _busy = signal(false);
  private readonly _keepCommand = command<void>(() => this._dialog.close(Cancel.negative()));
  private readonly _removeCommand = command<void>(() => void this.onExecuteRemoveCommand());

  // #endregion

  // #region Properties

  /**
   * Gets whether the removal is going on.
   *
   * @readonly
   */
  public readonly busy = this._busy.asReadonly();

  /**
   * Gets the command that keeps the workspace.
   *
   * @readonly
   */
  public get keepCommand(): Command<void> {
    return this._keepCommand;
  }

  /**
   * Gets the command that removes the workspace from Wortlaut.
   *
   * @readonly
   */
  public get removeCommand(): Command<void> {
    return this._removeCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Removes the workspace and goes to the list of workspaces. The question closes either way.
   *
   * @returns When it is done.
   */
  private async onExecuteRemoveCommand(): Promise<void> {
    let error: string | null = null;

    this._busy.set(true);

    try {
      await this._api.request('workspace.remove', { workspaceId: this._workspaceId });
      await this._router.navigate(['/workspaces']);
    } catch (failure) {
      error = failure instanceof Error ? failure.message : String(failure);
    } finally {
      this._busy.set(false);
      this._dialog.close(Cancel.positive({ error }));
    }
  }

  // #endregion
}
