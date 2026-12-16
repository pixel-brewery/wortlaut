// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { WorkspaceCard } from '@pixel-brewery/wortlaut-contracts';
import type { IWorkspaceTag } from '../contracts/IWorkspaceCardModels';
import { workspaceTags } from '../view-presenters/WorkspacesViewPresenter';

// #endregion

/**
 * Writes the tags of a workspace card, from the last known state.
 */
@Pipe({ name: 'workspaceTags' })
export class WorkspaceTagsPipe implements PipeTransform {
  // #region Methods

  /**
   * @param workspace The workspace.
   * @returns The tags.
   */
  public transform(workspace: WorkspaceCard): Array<IWorkspaceTag> {
    return workspaceTags(workspace);
  }

  // #endregion
}
