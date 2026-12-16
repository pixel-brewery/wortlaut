// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ChipComponent } from '@pixel-brewery/mosaik-elements-angular/components/chip';
import { ColorSwatchComponent } from '@pixel-brewery/mosaik-elements-angular/components/color-swatch';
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
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import {
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SettingsWorkspaceViewPresenter } from '../view-presenters/SettingsWorkspaceViewPresenter';

// #endregion

/**
 * The settings of the open workspace. They live in the user's profile, so saving touches no repository.
 */
@Component({
  selector: 'wortlaut-settings-workspace',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    ChipComponent,
    ColorSwatchComponent,
    CommandDirective,
    FailureStateComponent,
    FormFieldDirective,
    IconComponent,
    LoadingStateComponent,
    LocaleFlagPipe,
    MessageComponent,
    RouterLink,
    SegmentComponent,
    SegmentItemComponent,
    SelectComponent,
    SelectItemComponent,
    TextBoxComponent,
    ToggleSwitchComponent,
  ],
  providers: [provideViewPresenter(SettingsWorkspaceViewPresenter)],
  templateUrl: './SettingsWorkspaceView.html',
  styleUrl: './SettingsWorkspaceView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsWorkspaceView extends View<SettingsWorkspaceViewPresenter> {}
