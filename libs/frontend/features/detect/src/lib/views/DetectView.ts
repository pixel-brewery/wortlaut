// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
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
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  ActivateCommandDirective,
  DryRunNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  PaneSizeDirective,
  RunProgressComponent,
  ValueCommandDirective,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { DetectViewPresenter } from '../view-presenters/DetectViewPresenter';

// #endregion

/**
 * Finds the strings of the sources that still need a key, and replaces them in the source and the catalog.
 */
@Component({
  selector: 'wortlaut-detect',
  host: { class: 'page-frame' },
  imports: [
    ActivateCommandDirective,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CommandDirective,
    DryRunNoticeComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    LoadingStateComponent,
    MessageComponent,
    PaneSizeDirective,
    RunProgressComponent,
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
    ToggleSwitchComponent,
    ValueCommandDirective,
    WriteResultComponent,
  ],
  providers: [provideViewPresenter(DetectViewPresenter)],
  templateUrl: './DetectView.html',
  styleUrl: './DetectView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetectView extends View<DetectViewPresenter> {}
