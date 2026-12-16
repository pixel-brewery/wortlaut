// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ClickableComponent } from '@pixel-brewery/mosaik-elements-angular/components/clickable';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import {
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
  TableHeaderCellComponent,
  TableHeaderComponent,
  TableHeaderRowComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/table';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import { CommandDirective, View, VIEW_PRESENTER } from '@pixel-brewery/presenter-angular';
import {
  ActivateCommandDirective,
  DryRunNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  PaneSizeDirective,
  ValueCommandDirective,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { RulePacksViewPresenter } from '../view-presenters/RulePacksViewPresenter';

// #endregion

/**
 * The rule packs of a workspace: their rules with what those are worth, where they come from and what they may do, and an update
 * as a change someone reviews.
 */
@Component({
  selector: 'wortlaut-rule-packs',
  host: { class: 'page-frame' },
  imports: [
    ActivateCommandDirective,
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    ClickableComponent,
    CommandDirective,
    DryRunNoticeComponent,
    FailureStateComponent,
    LoadingStateComponent,
    PaneSizeDirective,
    MessageComponent,
    SplitComponent,
    RouterLink,
    RouterOutlet,
    SelectComponent,
    SelectItemComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
    ToggleSwitchComponent,
    ValueCommandDirective,
    WriteResultComponent,
  ],
  // Add a rule pack, a child route, shows what it installed through this presenter.
  providers: [
    RulePacksViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: RulePacksViewPresenter },
  ],
  templateUrl: './RulePacksView.html',
  styleUrl: './RulePacksView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulePacksView extends View<RulePacksViewPresenter> {}
