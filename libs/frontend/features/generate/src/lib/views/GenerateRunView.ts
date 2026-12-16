// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { CheckboxComponent } from '@pixel-brewery/mosaik-elements-angular/components/check-box';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { ProgressBarComponent } from '@pixel-brewery/mosaik-elements-angular/components/progress-bar';
import {
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/segment';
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
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
  LocaleLabelComponent,
  PaneSizeDirective,
  TextWindowComponent,
  ValueCommandDirective,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { GenerateRunViewPresenter } from '../view-presenters/GenerateRunViewPresenter';

// #endregion

/**
 * Generate: run and review. It follows a run that lives in main and reviews what it translated.
 */
@Component({
  selector: 'wortlaut-generate-run',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CheckboxComponent,
    CommandDirective,
    FailureStateComponent,
    IconComponent,
    LoadingStateComponent,
    LocaleFlagPipe,
    LocaleLabelComponent,
    MessageComponent,
    PaneSizeDirective,
    ProgressBarComponent,
    SegmentComponent,
    SegmentItemComponent,
    SplitComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
    TextBoxComponent,
    TextWindowComponent,
    ValueCommandDirective,
    WriteResultComponent,
  ],
  providers: [provideViewPresenter(GenerateRunViewPresenter)],
  templateUrl: './GenerateRunView.html',
  styleUrl: './GenerateRunView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerateRunView extends View<GenerateRunViewPresenter> {}
