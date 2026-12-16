// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import {
  ListComponent,
  ListItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/list';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { PaginatorComponent } from '@pixel-brewery/mosaik-elements-angular/components/paginator';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import {
  DryRunNoticeComponent,
  FailureStateComponent,
  FileDiffComponent,
  LoadingStateComponent,
  PaneSizeDirective,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ScrollToTopDirective } from '../directives/ScrollToTopDirective';
import { ReviewFilesPipe } from '../pipes/ReviewFilesPipe';
import { ReviewTitlePipe } from '../pipes/ReviewTitlePipe';
import { ReviewWhenPipe } from '../pipes/ReviewWhenPipe';
import { ReviewViewPresenter } from '../view-presenters/ReviewViewPresenter';

// #endregion

/**
 * The change sets that wait for a decision, each with its diff.
 */
@Component({
  selector: 'wortlaut-review',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CommandDirective,
    DryRunNoticeComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FileDiffComponent,
    ListComponent,
    ListItemComponent,
    LoadingStateComponent,
    PaneSizeDirective,
    MessageComponent,
    PaginatorComponent,
    ReviewFilesPipe,
    ReviewTitlePipe,
    ReviewWhenPipe,
    ScrollToTopDirective,
    SplitComponent,
    WriteResultComponent,
  ],
  providers: [provideViewPresenter(ReviewViewPresenter)],
  templateUrl: './ReviewView.html',
  styleUrl: './ReviewView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewView extends View<ReviewViewPresenter> {}
