// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { WorkspaceCard } from '@pixel-brewery/wortlaut-contracts';
import type { IWorkspaceFact } from '../contracts/IWorkspaceCardModels';
import { workspaceFacts } from '../view-presenters/WorkspacesViewPresenter';

// #endregion

/**
 * Writes the facts of a workspace card, from the last known state.
 */
@Pipe({ name: 'workspaceFacts' })
export class WorkspaceFactsPipe implements PipeTransform {
  // #region Methods

  /**
   * @param workspace The workspace.
   * @returns The facts.
   */
  public transform(workspace: WorkspaceCard): Array<IWorkspaceFact> {
    return workspaceFacts(workspace);
  }

  // #endregion
}
