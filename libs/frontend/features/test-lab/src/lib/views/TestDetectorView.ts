// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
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
  PaneSizeDirective,
  TextWindowComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { TestDetectorViewPresenter } from '../view-presenters/TestDetectorViewPresenter';

// #endregion

/**
 * Shows what the real detector finds in a sample or in pasted code.
 */
@Component({
  selector: 'wortlaut-test-detector',
  host: { class: 'page-content' },
  imports: [
    CommandDirective,
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    LoadingStateComponent,
    MessageComponent,
    PaneSizeDirective,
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
  ],
  providers: [provideViewPresenter(TestDetectorViewPresenter)],
  templateUrl: './TestDetectorView.html',
  styleUrl: './TestDetectorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestDetectorView extends View<TestDetectorViewPresenter> {}
