// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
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
import {
  CodexFileAccessNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
  LocaleLabelComponent,
  PaneSizeDirective,
  ValueCommandDirective,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { TestTranslationViewPresenter } from '../view-presenters/TestTranslationViewPresenter';

// #endregion

/**
 * Test lab: translation. It compares two setups on a sample and writes nothing.
 */
@Component({
  selector: 'wortlaut-test-translation',
  host: { class: 'page-content' },
  imports: [
    CommandDirective,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CodexFileAccessNoticeComponent,
    FailureStateComponent,
    FormFieldDirective,
    IconComponent,
    LoadingStateComponent,
    LocaleFlagPipe,
    LocaleLabelComponent,
    MessageComponent,
    PaneSizeDirective,
    SelectComponent,
    SelectItemComponent,
    SplitComponent,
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
  providers: [provideViewPresenter(TestTranslationViewPresenter)],
  templateUrl: './TestTranslationView.html',
  styleUrl: './TestTranslationView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestTranslationView extends View<TestTranslationViewPresenter> {}
