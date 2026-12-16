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
  DialogHeaderTextComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/dialog';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { RemoveWorkspaceDialogViewPresenter } from '../../view-presenters/dialogs/RemoveWorkspaceDialogViewPresenter';

// #endregion

/**
 * The question before a workspace goes from Wortlaut. The user's repositories and files stay where they are.
 */
@Component({
  selector: 'wortlaut-remove-workspace-dialog',
  imports: [
    ButtonComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderTextComponent,
  ],
  providers: [provideViewPresenter(RemoveWorkspaceDialogViewPresenter)],
  templateUrl: './RemoveWorkspaceDialogView.html',
  styleUrl: './RemoveWorkspaceDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemoveWorkspaceDialogView extends View<RemoveWorkspaceDialogViewPresenter> {}
