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
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { WorkspaceTileComponent } from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ImportWorkspaceDialogViewPresenter } from '../../view-presenters/dialogs/ImportWorkspaceDialogViewPresenter';

// #endregion

/**
 * The question whether a checked workspace file is imported, with a folder for each of its repositories.
 */
@Component({
  selector: 'wortlaut-import-workspace-dialog',
  imports: [
    ButtonComponent,
    CommandDirective,
    DialogActionsComponent,
    DialogActionsDirective,
    DialogContentDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DialogHeaderTextComponent,
    MessageComponent,
    WorkspaceTileComponent,
  ],
  providers: [provideViewPresenter(ImportWorkspaceDialogViewPresenter)],
  templateUrl: './ImportWorkspaceDialogView.html',
  styleUrl: './ImportWorkspaceDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImportWorkspaceDialogView extends View<ImportWorkspaceDialogViewPresenter> {}
