// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { MenuItemComponent } from '@pixel-brewery/mosaik-elements-angular/components/menu';
import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SidebarViewPresenter } from '../view-presenters/SidebarViewPresenter';

// #endregion

/**
 * The sidebar. The active item follows the route, and the footer shows the real version.
 */
@Component({
  selector: 'wortlaut-sidebar',
  imports: [BadgeComponent, MenuItemComponent, RouterLink],
  providers: [provideViewPresenter(SidebarViewPresenter)],
  templateUrl: './SidebarView.html',
  styleUrl: './SidebarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarView extends View<SidebarViewPresenter> {}
