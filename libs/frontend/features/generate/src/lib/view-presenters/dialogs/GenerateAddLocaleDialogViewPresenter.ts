// #region Imports

import { computed, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import {
  Cancel,
  DIALOG_REF,
  DIALOG_REF_DATA,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Closeable, type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import type { IGenerateAddLocaleDialogData } from '../../contracts/IGenerateAddLocaleDialogData';

// #endregion

/**
 * What a locale tag looks like.
 */
const LOCALE_TAG = /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{2,8})*$/;

/**
 * Owns the dialog of a new locale in Generate: set up: the tag the user types and whether it reads as one. Generate:
 * set up adds it; the dialog closes when it was added and stays open when it failed.
 */
@Injectable()
export class GenerateAddLocaleDialogViewPresenter extends Closeable(ViewPresenter) {
  // #region Fields

  private readonly _dialog = inject<IDialogRef<IGenerateAddLocaleDialogData, string>>(DIALOG_REF);
  private readonly _data = inject<IGenerateAddLocaleDialogData>(DIALOG_REF_DATA);
  private readonly _model = signal({ code: '' });
  private readonly _addCommand = command<void>(() => void this.onExecuteAddCommand());

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `GenerateAddLocaleDialogViewPresenter` class.
   */
  public constructor() {
    super();
  }

  // #endregion

  // #region Properties

  /**
   * Gets the form of the new locale.
   *
   * @readonly
   */
  public readonly form = form(this._model);

  /**
   * Gets whether Generate: set up is busy.
   *
   * @readonly
   */
  public readonly busy = this._data.busy;

  /**
   * Gets whether the new locale reads as a locale tag and can be added now.
   *
   * @readonly
   */
  public readonly canAdd = computed(
    () => LOCALE_TAG.test(this._model().code.trim()) && !this._data.busy(),
  );

  /**
   * Gets the command that adds the locale.
   *
   * @readonly
   */
  public get addCommand(): Command<void> {
    return this._addCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Closes the dialog without adding a locale.
   *
   * @public
   * @override
   */
  public override onExecuteClose(): void {
    this._dialog.close(Cancel.negative());
  }

  /**
   * Adds the locale through Generate: set up and closes when it was added.
   *
   * @returns When it is done.
   */
  private async onExecuteAddCommand(): Promise<void> {
    const locale = this._model().code.trim();

    if (!this.canAdd()) {
      return;
    }

    if (await this._data.add(locale)) {
      this._dialog.close(Cancel.positive(locale));
    }
  }

  // #endregion
}
