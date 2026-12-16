// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { ReviewItem } from '@pixel-brewery/wortlaut-contracts';
import { titleOf } from '../view-presenters/ReviewViewPresenter';

// #endregion

/**
 * Writes the name of a change set, for example `Sort keys`.
 */
@Pipe({ name: 'reviewTitle' })
export class ReviewTitlePipe implements PipeTransform {
  // #region Methods

  /**
   * @param item The change set.
   * @returns Its name.
   */
  public transform(item: Pick<ReviewItem, 'command'>): string {
    return titleOf(item);
  }

  // #endregion
}
