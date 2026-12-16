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
import { GenerateAddLocaleDialogViewPresenter } from '../../view-presenters/dialogs/GenerateAddLocaleDialogViewPresenter';

// #endregion

/**
 * Adds a target locale to the project, as a change set, and to the run being set up.
 */
@Component({
  selector: 'wortlaut-generate-add-locale-dialog',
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
  providers: [provideViewPresenter(GenerateAddLocaleDialogViewPresenter)],
  templateUrl: './GenerateAddLocaleDialogView.html',
  styleUrl: './GenerateAddLocaleDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerateAddLocaleDialogView extends View<GenerateAddLocaleDialogViewPresenter> {}
