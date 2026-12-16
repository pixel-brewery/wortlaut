// #region Imports

import { inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * Owns the empty state of a product area that is not built: its title and its description from the route.
 */
@Injectable()
export class NotAvailableViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _data = inject(ActivatedRoute).snapshot.data as {
    title: string;
    description: string;
  };

  // #endregion

  // #region Properties

  /**
   * Gets the name of the area.
   *
   * @readonly
   */
  public readonly title = this._data.title;

  /**
   * Gets what the area will do.
   *
   * @readonly
   */
  public readonly description = this._data.description;

  // #endregion
}
