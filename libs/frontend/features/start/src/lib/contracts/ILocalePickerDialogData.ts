/**
 * What the add-language dialog starts with.
 */
export interface ILocalePickerDialogData {
  /**
   * Gets the base and target identifiers of the project, which the dialog does not offer again.
   *
   * @readonly
   */
  readonly excludedCodes: ReadonlyArray<string>;
}
