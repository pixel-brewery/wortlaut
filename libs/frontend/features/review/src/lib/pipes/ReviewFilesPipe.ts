// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { ReviewItem } from '@pixel-brewery/wortlaut-contracts';
import { describeReviewFiles } from '../view-presenters/ReviewViewPresenter';

// #endregion

/**
 * Writes how many files a change set holds, for example `2 files`.
 */
@Pipe({ name: 'reviewFiles' })
export class ReviewFilesPipe implements PipeTransform {
  // #region Methods

  /**
   * @param item The change set.
   * @returns How many files it holds.
   */
  public transform(item: Pick<ReviewItem, 'fileCount'>): string {
    return describeReviewFiles(item);
  }

  // #endregion
}
