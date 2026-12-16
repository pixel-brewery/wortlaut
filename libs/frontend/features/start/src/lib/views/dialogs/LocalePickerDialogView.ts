// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DialogActionsDirective,
  DialogContentDirective,
  DialogHeaderDirective,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import { CheckboxComponent } from '@pixel-brewery/mosaik-elements-angular/components/check-box';
import {
  DialogActionsComponent,
  DialogHeaderComponent,
  DialogHeaderTextComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/dialog';
import { SearchBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/search-box';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { LocaleLabelComponent } from '@pixel-brewery/wortlaut-frontend-ui';
import { InitialFocusDirective } from '../../directives/InitialFocusDirective';
import { LocalePickerDialogViewPresenter } from '../../view-presenters/dialogs/LocalePickerDialogViewPresenter';

// #endregion

/**
 * Adds ISO languages through a searchable, cancelable selection dialog.
 * The opener owns the project's locales and decides what to do with confirmed additions.
 */
@Component({
  selector: 'wortlaut-locale-picker-dialog',
  imports: [
    ButtonComponent,
    CheckboxComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderTextComponent,
    FormFieldDirective,
    InitialFocusDirective,
    LocaleLabelComponent,
    SearchBoxComponent,
  ],
  providers: [provideViewPresenter(LocalePickerDialogViewPresenter)],
  templateUrl: './LocalePickerDialogView.html',
  styleUrl: './LocalePickerDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocalePickerDialogView extends View<LocalePickerDialogViewPresenter> {}
