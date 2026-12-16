// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ColorBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/color-box';
import {
  ColorSwatchComponent,
  ColorSwatchGroupComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/color-swatch';
import { FileBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/file-box';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { PressButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/press-button';
import {
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/segment';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  FailureStateComponent,
  LoadingStateComponent,
  PaneSizeDirective,
  ValueCommandDirective,
  WorkspaceTileComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { RemovalFocusDirective } from '../directives/RemovalFocusDirective';
import { WorkspaceFactsPipe } from '../pipes/WorkspaceFactsPipe';
import { WorkspaceTagsPipe } from '../pipes/WorkspaceTagsPipe';
import { WorkspacesViewPresenter } from '../view-presenters/WorkspacesViewPresenter';

// #endregion

/**
 * Groups workspace identity, project state and actions beside the form for a new one.
 */
@Component({
  selector: 'wortlaut-workspaces',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    ColorBoxComponent,
    ColorSwatchComponent,
    ColorSwatchGroupComponent,
    CommandDirective,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    FileBoxComponent,
    LoadingStateComponent,
    PaneSizeDirective,
    MessageComponent,
    PressButtonComponent,
    RemovalFocusDirective,
    SplitComponent,
    SegmentComponent,
    SegmentItemComponent,
    TextBoxComponent,
    ValueCommandDirective,
    WorkspaceFactsPipe,
    WorkspaceTagsPipe,
    WorkspaceTileComponent,
  ],
  providers: [provideViewPresenter(WorkspacesViewPresenter)],
  templateUrl: './WorkspacesView.html',
  styleUrl: './WorkspacesView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspacesView extends View<WorkspacesViewPresenter> {}
