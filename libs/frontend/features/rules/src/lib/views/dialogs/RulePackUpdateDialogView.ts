// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DialogActionsDirective,
  DialogContentDirective,
  DialogHeaderDirective,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import {
  DialogActionsComponent,
  DialogHeaderComponent,
  DialogHeaderSubTextComponent,
  DialogHeaderTextComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/dialog';
import {
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
  TableHeaderCellComponent,
  TableHeaderComponent,
  TableHeaderRowComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/table';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { DryRunNoticeComponent, FileDiffComponent } from '@pixel-brewery/wortlaut-frontend-ui';
import { RuleChangeBadgePipe } from '../../pipes/RuleChangeBadgePipe';
import { RulePackUpdateDialogViewPresenter } from '../../view-presenters/dialogs/RulePackUpdateDialogViewPresenter';

// #endregion

/**
 * Review update: what a new version of a pack changes, as a change to the lock file someone approves.
 */
@Component({
  selector: 'wortlaut-rule-pack-update-dialog',
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderSubTextComponent,
    DialogHeaderTextComponent,
    DryRunNoticeComponent,
    FileDiffComponent,
    RuleChangeBadgePipe,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
  ],
  providers: [provideViewPresenter(RulePackUpdateDialogViewPresenter)],
  templateUrl: './RulePackUpdateDialogView.html',
  styleUrl: './RulePackUpdateDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulePackUpdateDialogView extends View<RulePackUpdateDialogViewPresenter> {}
