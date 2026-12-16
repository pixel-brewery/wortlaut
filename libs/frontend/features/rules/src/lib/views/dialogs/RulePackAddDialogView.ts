// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DialogActionsDirective,
  DialogContentDirective,
  DialogHeaderDirective,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  DialogActionsComponent,
  DialogHeaderComponent,
  DialogHeaderSubTextComponent,
  DialogHeaderTextComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/dialog';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/segment';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import {
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/table';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { DryRunNoticeComponent } from '@pixel-brewery/wortlaut-frontend-ui';
import { RulePackAddDialogViewPresenter } from '../../view-presenters/dialogs/RulePackAddDialogViewPresenter';

// #endregion

/**
 * Checks a pack from GitHub, npm or a folder without running anything, shows what it may do, and pins it.
 */
@Component({
  selector: 'wortlaut-rule-pack-add-dialog',
  imports: [
    ButtonComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderSubTextComponent,
    DialogHeaderTextComponent,
    DryRunNoticeComponent,
    FormFieldDirective,
    IconComponent,
    MessageComponent,
    SegmentComponent,
    SegmentItemComponent,
    SelectComponent,
    SelectItemComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TextBoxComponent,
  ],
  providers: [provideViewPresenter(RulePackAddDialogViewPresenter)],
  templateUrl: './RulePackAddDialogView.html',
  styleUrl: './RulePackAddDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulePackAddDialogView extends View<RulePackAddDialogViewPresenter> {}
