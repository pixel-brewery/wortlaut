// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { RunSummary } from '@pixel-brewery/wortlaut-contracts';
import { runStateBadge } from '../view-presenters/RunsViewPresenter';

// #endregion

/**
 * Writes the state badge of a run: its label and its variant.
 */
@Pipe({ name: 'runStateBadge' })
export class RunStateBadgePipe implements PipeTransform {
  // #region Methods

  /**
   * @param run The run.
   * @returns The label and the variant of its badge.
   */
  public transform(
    run: Pick<RunSummary, 'state' | 'failedRules'>,
  ): ReturnType<typeof runStateBadge> {
    return runStateBadge(run);
  }

  // #endregion
}
