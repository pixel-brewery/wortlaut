// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { SearchBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/search-box';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  ActivateCommandDirective,
  WorkspaceTileComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { TitlebarViewPresenter } from '../view-presenters/TitlebarViewPresenter';
import { SearchPaletteView } from './SearchPaletteView';

// #endregion

/**
 * The title bar: where the user is, the search, the active AI provider and the dry run switch.
 */
@Component({
  selector: 'wortlaut-titlebar',
  imports: [
    ActivateCommandDirective,
    ButtonComponent,
    CommandDirective,
    IconComponent,
    RouterLink,
    SearchBoxComponent,
    SearchPaletteView,
    ToggleSwitchComponent,
    WorkspaceTileComponent,
  ],
  providers: [provideViewPresenter(TitlebarViewPresenter)],
  templateUrl: './TitlebarView.html',
  styleUrl: './TitlebarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TitlebarView extends View<TitlebarViewPresenter> {}
