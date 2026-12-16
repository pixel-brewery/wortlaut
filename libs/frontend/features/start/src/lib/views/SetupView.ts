// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ChipComponent } from '@pixel-brewery/mosaik-elements-angular/components/chip';
import {
  ChoiceComponent,
  ChoiceGroupComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/choice';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { FileBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/file-box';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { PasswordBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/password-box';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import {
  StepperComponent,
  StepperItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/stepper';
import {
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
  TableHeaderCellComponent,
  TableHeaderComponent,
  TableHeaderRowComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/table';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
  ValueCommandDirective,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CatalogFormatPipe } from '../pipes/CatalogFormatPipe';
import { ProviderIconPipe } from '../pipes/ProviderIconPipe';
import { SetupViewPresenter } from '../view-presenters/SetupViewPresenter';

// #endregion

/**
 * Project setup: catalogs, locales and AI provider, outside the shell.
 */
@Component({
  selector: 'wortlaut-setup',
  host: { class: 'page-frame' },
  imports: [
    ButtonComponent,
    CardComponent,
    CatalogFormatPipe,
    CardHeaderComponent,
    ChipComponent,
    ChoiceComponent,
    ChoiceGroupComponent,
    CommandDirective,
    EmptyStateComponent,
    FailureStateComponent,
    FileBoxComponent,
    FormFieldDirective,
    IconComponent,
    LocaleFlagPipe,
    LoadingStateComponent,
    MessageComponent,
    PasswordBoxComponent,
    ProviderIconPipe,
    SelectComponent,
    SelectItemComponent,
    StepperComponent,
    StepperItemComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
    TextBoxComponent,
    ValueCommandDirective,
  ],
  providers: [provideViewPresenter(SetupViewPresenter)],
  templateUrl: './SetupView.html',
  styleUrl: './SetupView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetupView extends View<SetupViewPresenter> {}
