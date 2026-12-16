// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { ProjectState } from '@pixel-brewery/wortlaut-contracts';
import { projectStateBadge } from '../view-presenters/ProjectsViewPresenter';

// #endregion

/**
 * Writes the state badge of a project: its label and its variant.
 */
@Pipe({ name: 'projectStateBadge' })
export class ProjectStateBadgePipe implements PipeTransform {
  // #region Methods

  /**
   * @param state The state.
   * @returns The label and the variant of its badge.
   */
  public transform(state: ProjectState): ReturnType<typeof projectStateBadge> {
    return projectStateBadge(state);
  }

  // #endregion
}
