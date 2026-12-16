// #region Imports

import { computed, inject, Injectable } from '@angular/core';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { AppShellViewPresenter } from './AppShellViewPresenter';
import { SearchPaletteViewPresenter } from './SearchPaletteViewPresenter';

// #endregion

/**
 * Owns the title bar: where the user is, the search, the active AI provider and the dry run switch.
 */
@Injectable()
export class TitlebarViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _shell = inject(AppShellViewPresenter);
  private readonly _palette = inject(SearchPaletteViewPresenter);
  private readonly _openSearchCommand = command<void>(() => this._palette.openCommand.execute());
  private readonly _turnDryRunOnCommand = command<void>(
    () => void this._shell.session.setDryRun(true),
  );
  private readonly _turnDryRunOffCommand = command<void>(
    () => void this._shell.session.setDryRun(false),
  );

  // #endregion

  // #region Properties

  /**
   * Gets the open workspace.
   *
   * @readonly
   */
  public readonly workspace = this._shell.session.workspace;

  /**
   * Gets the open project, or `null` on a view about the workspace.
   *
   * @readonly
   */
  public readonly project = this._shell.project;

  /**
   * Gets the label of the active AI provider.
   *
   * @readonly
   */
  public readonly providerLabel = this._shell.session.providerLabel;

  /**
   * Gets whether dry run is on.
   *
   * @readonly
   */
  public readonly dryRun = this._shell.session.dryRun;

  /**
   * Gets what the dry run switch says about itself.
   *
   * @readonly
   */
  public readonly dryRunTitle = computed(() =>
    this.dryRun()
      ? 'Dry run is on: changes wait in Review and nothing is written'
      : 'Dry run is off: controls write to your repository',
  );

  /**
   * Gets the placeholder of the search, with the shortcut of this platform.
   *
   * @readonly
   */
  public readonly searchPlaceholder = this._palette.placeholder;

  /**
   * Gets the command that opens the search palette.
   *
   * @readonly
   */
  public get openSearchCommand(): Command<void> {
    return this._openSearchCommand;
  }

  /**
   * Gets the command that turns dry run on.
   *
   * @readonly
   */
  public get turnDryRunOnCommand(): Command<void> {
    return this._turnDryRunOnCommand;
  }

  /**
   * Gets the command that turns dry run off.
   *
   * @readonly
   */
  public get turnDryRunOffCommand(): Command<void> {
    return this._turnDryRunOffCommand;
  }

  // #endregion
}
