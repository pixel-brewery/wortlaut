// #region Imports

import { Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * A section of the settings in their navigation.
 */
export interface ISettingsSection {
  /**
   * Gets the name of the section.
   *
   * @readonly
   */
  readonly label: string;

  /**
   * Gets the icon of the section.
   *
   * @readonly
   */
  readonly icon: string;

  /**
   * Gets the route of the section.
   *
   * @readonly
   */
  readonly route: string;
}

/**
 * The sections of the settings in their order.
 */
const SECTIONS: ReadonlyArray<ISettingsSection> = [
  { label: 'Workspace', icon: 'folder', route: '/settings/workspace' },
  { label: 'Project', icon: 'folderOpen', route: '/settings/project' },
  { label: 'AI', icon: 'sparkle', route: '/settings/ai' },
  { label: 'Application', icon: 'settings', route: '/settings/application' },
];

/**
 * Owns the frame of the settings: their sections.
 */
@Injectable()
export class SettingsLayoutViewPresenter extends ViewPresenter {
  // #region Properties

  /**
   * Gets the sections.
   *
   * @readonly
   */
  public readonly sections = SECTIONS;

  // #endregion
}
