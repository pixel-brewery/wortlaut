// #region Imports

import type { Signal } from '@angular/core';
import type { RulePackUpdate } from '@pixel-brewery/wortlaut-contracts';

// #endregion

/**
 * What Review update shows and how Rule packs answers it.
 */
export interface IRulePackUpdateDialogData {
  /**
   * Gets the update under review.
   *
   * @readonly
   */
  readonly update: RulePackUpdate;

  /**
   * Gets whether Rule packs is writing.
   *
   * @readonly
   */
  readonly busy: Signal<boolean>;

  /**
   * Gets whether Dry run keeps a change from being written.
   *
   * @readonly
   */
  readonly dryRun: Signal<boolean>;

  /**
   * Pins what the review shows. Rule packs closes the review once it is done.
   *
   * @returns When it is done.
   */
  readonly approve: () => Promise<void>;
}
