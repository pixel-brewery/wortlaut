// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { RunSummary } from '@pixel-brewery/wortlaut-contracts';
import { describeRunWhen } from '../view-presenters/RunsViewPresenter';

// #endregion

/**
 * Writes where and when a run happened, for example `Desktop app · dry run · 2 min ago`.
 */
@Pipe({ name: 'runWhen' })
export class RunWhenPipe implements PipeTransform {
  // #region Methods

  /**
   * @param run The run.
   * @param now The moment the history was read.
   * @returns Where and when it happened.
   */
  public transform(run: RunSummary, now: Date): string {
    return describeRunWhen(run, now);
  }

  // #endregion
}
