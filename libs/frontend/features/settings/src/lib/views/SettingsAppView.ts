// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { KbdComponent } from '@pixel-brewery/mosaik-elements-angular/components/kbd';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { PasswordBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/password-box';
import {
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/segment';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import {
  FailureStateComponent,
  LoadingStateComponent,
  ValueCommandDirective,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SettingsAppViewPresenter } from '../view-presenters/SettingsAppViewPresenter';

// #endregion

/**
 * The settings of the app on this computer. They apply immediately.
 */
@Component({
  selector: 'wortlaut-settings-app',
  host: { class: 'page-frame' },
  imports: [
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CommandDirective,
    FailureStateComponent,
    KbdComponent,
    LoadingStateComponent,
    MessageComponent,
    PasswordBoxComponent,
    RouterLink,
    SegmentComponent,
    SegmentItemComponent,
    TextBoxComponent,
    ToggleSwitchComponent,
    ValueCommandDirective,
  ],
  providers: [provideViewPresenter(SettingsAppViewPresenter)],
  templateUrl: './SettingsAppView.html',
  styleUrl: './SettingsAppView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsAppView extends View<SettingsAppViewPresenter> {}
