// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import { View, VIEW_PRESENTER } from '@pixel-brewery/presenter-angular';
import { PaneSizeDirective } from '@pixel-brewery/wortlaut-frontend-ui';
import { AppShellViewPresenter } from '../view-presenters/AppShellViewPresenter';
import { SearchPaletteViewPresenter } from '../view-presenters/SearchPaletteViewPresenter';
import { SidebarView } from './SidebarView';
import { TitlebarView } from './TitlebarView';

// #endregion

/**
 * The frame of every view after the start screens: title bar, sidebar and the view. Its presenter and the search
 * palette's are provided here once, so the title bar, the sidebar and the palette share them.
 */
@Component({
  selector: 'wortlaut-app-shell',
  imports: [RouterOutlet, SidebarView, TitlebarView, SplitComponent, PaneSizeDirective],
  providers: [
    AppShellViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: AppShellViewPresenter },
    SearchPaletteViewPresenter,
  ],
  templateUrl: './AppShellView.html',
  styleUrl: './AppShellView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellView extends View<AppShellViewPresenter> {}
