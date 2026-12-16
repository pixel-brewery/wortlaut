// #region Imports

import type { Signal } from '@angular/core';

// #endregion

/**
 * What the dialog of a new locale takes from Generate: set up, which adds the locale and owns its state.
 */
export interface IGenerateAddLocaleDialogData {
  /**
   * Gets whether Generate: set up is busy, so no locale can be added meanwhile.
   *
   * @readonly
   */
  readonly busy: Signal<boolean>;

  /**
   * Adds a validated locale to the project, as a change set, and to this run.
   *
   * @param locale The locale tag, trimmed.
   * @returns Whether it was added, so the dialog closes.
   */
  readonly add: (locale: string) => Promise<boolean>;
}
