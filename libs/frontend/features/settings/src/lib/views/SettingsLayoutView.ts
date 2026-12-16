// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MenuItemComponent } from '@pixel-brewery/mosaik-elements-angular/components/menu';
import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SettingsLayoutViewPresenter } from '../view-presenters/SettingsLayoutViewPresenter';

// #endregion

/**
 * The frame of the settings: their sections and the open one.
 */
@Component({
  selector: 'wortlaut-settings-layout',
  host: { class: 'page-frame' },
  imports: [MenuItemComponent, RouterLink, RouterLinkActive, RouterOutlet],
  providers: [provideViewPresenter(SettingsLayoutViewPresenter)],
  templateUrl: './SettingsLayoutView.html',
  styleUrl: './SettingsLayoutView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsLayoutView extends View<SettingsLayoutViewPresenter> {}
