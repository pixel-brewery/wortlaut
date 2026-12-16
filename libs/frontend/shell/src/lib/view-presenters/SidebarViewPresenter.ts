// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { AppShellViewPresenter } from './AppShellViewPresenter';

// #endregion

/**
 * Owns the sidebar: the navigation of the shell, whether Settings is active and the version.
 */
@Injectable()
export class SidebarViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _shell = inject(AppShellViewPresenter);

  // #endregion

  // #region Properties

  /**
   * Gets the groups of the navigation, with the active, disabled and counted items.
   *
   * @readonly
   */
  public readonly navigation = this._shell.navigation;

  /**
   * Gets whether a settings page is open.
   *
   * @readonly
   */
  public readonly settingsActive = this._shell.settingsActive;

  /**
   * Gets the name and the version of the app, once main told them.
   *
   * @readonly
   */
  public readonly versionLabel = this._shell.versionLabel;

  // #endregion
}
