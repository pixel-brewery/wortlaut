// #region Imports

import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import {
  Cancel,
  DIALOG_REF,
  DIALOG_REF_DATA,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import type { ILocalePickerDialogData } from '../../contracts/ILocalePickerDialogData';
import { localePickerOptions, selectedLocaleCodes } from '../../utils/localePickerOptions';

// #endregion

/**
 * Owns Add target languages: the search, the checked languages and the confirmation. The opener owns the project's
 * locales and decides what to do with confirmed additions; closing or cancelling confirms nothing.
 */
@Injectable()
export class LocalePickerDialogViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _dialog = inject(DIALOG_REF) as IDialogRef<
    ILocalePickerDialogData,
    ReadonlyArray<string>
  >;
  private readonly _excludedCodes: ReadonlyArray<string>;
  private readonly _searchModel = signal({ text: '' });
  private readonly _selected = signal<ReadonlySet<string>>(new Set());
  private readonly _checkCommand = command<string>((code) => this.setSelected(code, true));
  private readonly _uncheckCommand = command<string>((code) => this.setSelected(code, false));
  private readonly _addCommand = command<void>(() => this.onExecuteAddCommand());
  private readonly _cancelCommand = command<void>(() => this.onExecuteCancelCommand());
  private _closing = false;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `LocalePickerDialogViewPresenter` class.
   */
  public constructor() {
    super();

    const data = inject<ILocalePickerDialogData | null>(DIALOG_REF_DATA, { optional: true });

    this._excludedCodes = data?.excludedCodes ?? [];

    // Escape closes through the dialog itself; a submit must not follow it.
    const attempts = this._dialog.closeAttempted.subscribe(() => {
      this._closing = true;
    });

    inject(DestroyRef).onDestroy(() => attempts.unsubscribe());
  }

  // #endregion

  // #region Properties

  /**
   * Gets the form of the search.
   *
   * @readonly
   */
  public readonly searchForm = form(this._searchModel);

  /**
   * Gets the languages that match the search.
   *
   * @readonly
   */
  public readonly visible = computed(() =>
    localePickerOptions(this._excludedCodes, this._searchModel().text),
  );

  /**
   * Gets the checked languages, kept across searches.
   *
   * @readonly
   */
  public readonly selected = this._selected.asReadonly();

  /**
   * Gets the checked languages that the project can still take.
   *
   * @readonly
   */
  public readonly selectedCodes = computed(() =>
    selectedLocaleCodes(this._selected(), this._excludedCodes),
  );

  /**
   * Gets the command that checks a language by its code.
   *
   * @readonly
   */
  public get checkCommand(): Command<string> {
    return this._checkCommand;
  }

  /**
   * Gets the command that unchecks a language by its code.
   *
   * @readonly
   */
  public get uncheckCommand(): Command<string> {
    return this._uncheckCommand;
  }

  /**
   * Gets the command that confirms the checked languages and closes the dialog.
   *
   * @readonly
   */
  public get addCommand(): Command<void> {
    return this._addCommand;
  }

  /**
   * Gets the command that closes the dialog without adding anything.
   *
   * @readonly
   */
  public get cancelCommand(): Command<void> {
    return this._cancelCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Keeps checked choices across searches, while refusing excluded identifiers.
   *
   * @param code The offered language identifier.
   * @param checked Whether the language is checked.
   */
  private setSelected(code: string, checked: boolean): void {
    if (
      this._closing ||
      !localePickerOptions(this._excludedCodes).some((language) => language.code === code)
    ) {
      return;
    }

    this._selected.update((previous) => {
      if (previous.has(code) === checked) {
        return previous;
      }

      const next = new Set(previous);

      if (checked) {
        next.add(code);
      } else {
        next.delete(code);
      }

      return next;
    });
  }

  /**
   * Confirms only allowed selections, then closes the dialog once.
   */
  private onExecuteAddCommand(): void {
    const codes = this.selectedCodes();

    if (this._closing || !codes.length) {
      return;
    }

    this._closing = true;
    this._dialog.close(Cancel.positive(codes));
  }

  /**
   * Cancels through the dialog's own close and focus lifecycle.
   */
  private onExecuteCancelCommand(): void {
    if (this._closing) {
      return;
    }

    this._closing = true;
    this._dialog.close(Cancel.negative());
  }

  // #endregion
}
