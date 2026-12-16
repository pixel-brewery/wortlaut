// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { ProjectRow } from '@pixel-brewery/wortlaut-contracts';
import { projectKeys } from '../view-presenters/ProjectsViewPresenter';

// #endregion

/**
 * Writes the keys of a project row: the count, or a dash for a project that could not be read.
 */
@Pipe({ name: 'projectKeys' })
export class ProjectKeysPipe implements PipeTransform {
  // #region Methods

  /**
   * @param row The row.
   * @returns The keys.
   */
  public transform(row: Pick<ProjectRow, 'keys'>): string {
    return projectKeys(row);
  }

  // #endregion
}
