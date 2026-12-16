// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { WorkspaceRecent } from '@pixel-brewery/wortlaut-contracts';
import { describeRecentWorkspace } from '../view-presenters/WelcomeViewPresenter';

// #endregion

/**
 * Writes the line below a recent workspace, for example `1 project · 858 keys · English and German`.
 */
@Pipe({ name: 'recentWorkspaceDetail' })
export class RecentWorkspaceDetailPipe implements PipeTransform {
  // #region Methods

  /**
   * @param workspace The workspace.
   * @returns The line below it.
   */
  public transform(workspace: WorkspaceRecent): string {
    return describeRecentWorkspace(workspace);
  }

  // #endregion
}
