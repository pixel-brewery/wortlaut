// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import { CardComponent } from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import {
  ListComponent,
  ListItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/list';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  TabStripComponent,
  TabStripItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/tab-strip';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import {
  CodexFileAccessNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  PaneSizeDirective,
  RunProgressComponent,
  TextWindowComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { RunStateBadgePipe } from '../pipes/RunStateBadgePipe';
import { RunWhenPipe } from '../pipes/RunWhenPipe';
import { RunsViewPresenter } from '../view-presenters/RunsViewPresenter';

// #endregion

/**
 * Every run of the open project, with its log, its changes and its configuration.
 */
@Component({
  selector: 'wortlaut-runs',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CodexFileAccessNoticeComponent,
    CommandDirective,
    EmptyStateComponent,
    FailureStateComponent,
    ListComponent,
    ListItemComponent,
    LoadingStateComponent,
    PaneSizeDirective,
    MessageComponent,
    SplitComponent,
    RunProgressComponent,
    RunStateBadgePipe,
    RunWhenPipe,
    TabStripComponent,
    TabStripItemComponent,
    TextWindowComponent,
  ],
  providers: [provideViewPresenter(RunsViewPresenter)],
  templateUrl: './RunsView.html',
  styleUrl: './RunsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RunsView extends View<RunsViewPresenter> {}
