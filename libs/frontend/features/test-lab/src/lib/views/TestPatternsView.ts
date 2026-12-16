// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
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
} from '@pixel-brewery/mosaik-elements-angular/components/table';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { FailureStateComponent, PaneSizeDirective } from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { TestPatternsViewPresenter } from '../view-presenters/TestPatternsViewPresenter';

// #endregion

/**
 * Shows which keys of the project a pattern covers.
 */
@Component({
  selector: 'wortlaut-test-patterns',
  host: { class: 'page-content' },
  imports: [
    CommandDirective,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    IconComponent,
    MessageComponent,
    PaneSizeDirective,
    SegmentComponent,
    SegmentItemComponent,
    SplitComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TextBoxComponent,
  ],
  providers: [provideViewPresenter(TestPatternsViewPresenter)],
  templateUrl: './TestPatternsView.html',
  styleUrl: './TestPatternsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestPatternsView extends View<TestPatternsViewPresenter> {}
