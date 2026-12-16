// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { BackdropComponent } from '@pixel-brewery/mosaik-elements-angular/components/backdrop';
import { CardComponent } from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ClickableComponent } from '@pixel-brewery/mosaik-elements-angular/components/clickable';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { KbdComponent } from '@pixel-brewery/mosaik-elements-angular/components/kbd';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { SearchBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/search-box';
import { CommandDirective, View, VIEW_PRESENTER } from '@pixel-brewery/presenter-angular';
import { ActivateCommandDirective } from '@pixel-brewery/wortlaut-frontend-ui';
import { SearchPaletteFocusDirective } from '../directives/SearchPaletteFocusDirective';
import { SearchPaletteKeysDirective } from '../directives/SearchPaletteKeysDirective';
import { SearchPaletteViewPresenter } from '../view-presenters/SearchPaletteViewPresenter';

// #endregion

/**
 * The search of the title bar: type, walk the results with the arrow keys, and open one with Enter. Its presenter
 * comes from the shell, because the title bar and the shortcut open it too.
 */
@Component({
  selector: 'wortlaut-search-palette',
  imports: [
    ActivateCommandDirective,
    BackdropComponent,
    CardComponent,
    ClickableComponent,
    CommandDirective,
    EmptyStateComponent,
    FormFieldDirective,
    IconComponent,
    KbdComponent,
    MessageComponent,
    SearchBoxComponent,
    SearchPaletteFocusDirective,
    SearchPaletteKeysDirective,
  ],
  providers: [{ provide: VIEW_PRESENTER, useExisting: SearchPaletteViewPresenter }],
  templateUrl: './SearchPaletteView.html',
  styleUrl: './SearchPaletteView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPaletteView extends View<SearchPaletteViewPresenter> {}
