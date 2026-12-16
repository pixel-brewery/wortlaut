// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { ReviewItem } from '@pixel-brewery/wortlaut-contracts';
import { describeReviewWhen } from '../view-presenters/ReviewViewPresenter';

// #endregion

/**
 * Writes where and when a change set came from, for example `shop · Desktop app · 2 min ago`.
 */
@Pipe({ name: 'reviewWhen' })
export class ReviewWhenPipe implements PipeTransform {
  // #region Methods

  /**
   * @param item The change set.
   * @param now The moment the list was read.
   * @returns Where and when it came from.
   */
  public transform(
    item: Pick<ReviewItem, 'projectName' | 'surface' | 'createdAt'>,
    now: Date,
  ): string {
    return describeReviewWhen(item, now);
  }

  // #endregion
}
