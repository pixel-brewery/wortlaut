// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AnchorComponent } from '@pixel-brewery/mosaik-elements-angular/components/anchor';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { DropZoneComponent } from '@pixel-brewery/mosaik-elements-angular/components/drop-zone';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import {
  ListComponent,
  ListItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/list';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { LogoComponent, WorkspaceTileComponent } from '@pixel-brewery/wortlaut-frontend-ui';
import { RecentWorkspaceDetailPipe } from '../pipes/RecentWorkspaceDetailPipe';
import { WelcomeViewPresenter } from '../view-presenters/WelcomeViewPresenter';

// #endregion

/**
 * The start screen when no project is open.
 */
@Component({
  selector: 'wortlaut-welcome',
  host: { class: 'page-frame' },
  imports: [
    AnchorComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CommandDirective,
    DropZoneComponent,
    IconComponent,
    ListComponent,
    ListItemComponent,
    LogoComponent,
    MessageComponent,
    RecentWorkspaceDetailPipe,
    WorkspaceTileComponent,
  ],
  providers: [provideViewPresenter(WelcomeViewPresenter)],
  templateUrl: './WelcomeView.html',
  styleUrl: './WelcomeView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeView extends View<WelcomeViewPresenter> {}
