// #region Imports

import type { Signal } from '@angular/core';

// #endregion

/**
 * What the dialog of a new locale takes from Translations, which adds the locale and owns its state.
 */
export interface ITranslationsAddLocaleDialogData {
  /**
   * Gets what the base locale is called.
   *
   * @readonly
   */
  readonly baseName: Signal<string>;

  /**
   * Gets whether Translations is writing, so no locale can be added meanwhile.
   *
   * @readonly
   */
  readonly busy: Signal<boolean>;

  /**
   * Adds a validated locale as a change set.
   *
   * @param locale The locale tag, trimmed.
   * @returns Whether the dialog closes.
   */
  readonly add: (locale: string) => Promise<boolean>;
}
