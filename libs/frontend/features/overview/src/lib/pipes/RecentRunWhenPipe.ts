// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { RunSummary } from '@pixel-brewery/wortlaut-contracts';
import { describeRecentRun } from '../view-presenters/OverviewViewPresenter';

// #endregion

/**
 * Writes when and how a recent run happened, for example `Dry run · 2 min ago`.
 */
@Pipe({ name: 'recentRunWhen' })
export class RecentRunWhenPipe implements PipeTransform {
  // #region Methods

  /**
   * @param run The run.
   * @param now The moment the runs were read.
   * @returns When and how it happened.
   */
  public transform(run: Pick<RunSummary, 'dryRun' | 'forReview' | 'startedAt'>, now: Date): string {
    return describeRecentRun(run, now);
  }

  // #endregion
}
