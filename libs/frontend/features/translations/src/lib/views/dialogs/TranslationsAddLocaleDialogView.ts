// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DialogActionsDirective,
  DialogContentDirective,
  DialogHeaderDirective,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  DialogActionsComponent,
  DialogHeaderComponent,
  DialogHeaderTextComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/dialog';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { TranslationsAddLocaleDialogViewPresenter } from '../../view-presenters/dialogs/TranslationsAddLocaleDialogViewPresenter';

// #endregion

/**
 * Adds a locale to the project as a copy of the base locale, for every catalog of it.
 */
@Component({
  selector: 'wortlaut-translations-add-locale-dialog',
  imports: [
    ButtonComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderTextComponent,
    FormFieldDirective,
    TextBoxComponent,
  ],
  providers: [provideViewPresenter(TranslationsAddLocaleDialogViewPresenter)],
  templateUrl: './TranslationsAddLocaleDialogView.html',
  styleUrl: './TranslationsAddLocaleDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TranslationsAddLocaleDialogView extends View<TranslationsAddLocaleDialogViewPresenter> {}
