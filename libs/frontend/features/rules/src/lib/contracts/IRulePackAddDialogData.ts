// #region Imports

import type { RulePackWrite } from '@pixel-brewery/wortlaut-contracts';

// #endregion

/**
 * Where Add a rule pack starts and how Rule packs learns what it installed.
 */
export interface IRulePackAddDialogData {
  /**
   * Gets the source of a pack that ships with Wortlaut, which Available filled in, or `null`.
   *
   * @readonly
   */
  readonly source: string | null;

  /**
   * Shows what Install and pin did on Rule packs. The dialog closes once it is shown.
   *
   * @param write What it did.
   * @returns When Rule packs is up to date.
   */
  readonly installed: (write: RulePackWrite) => Promise<void>;
}
