// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { BadgeComponent } from '@pixel-brewery/mosaik-elements-angular/components/badge';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import { PasswordBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/password-box';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import {
  CodexFileAccessNoticeComponent,
  DryRunNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  LocaleLabelComponent,
  ValueCommandDirective,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SettingsAiViewPresenter } from '../view-presenters/SettingsAiViewPresenter';

// #endregion

/**
 * Settings: AI. The assistants and API keys of this computer, and the starting values of a run.
 */
@Component({
  selector: 'wortlaut-settings-ai',
  host: { class: 'page-frame' },
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CodexFileAccessNoticeComponent,
    CommandDirective,
    DryRunNoticeComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    LoadingStateComponent,
    LocaleLabelComponent,
    MessageComponent,
    PasswordBoxComponent,
    SelectComponent,
    SelectItemComponent,
    TextBoxComponent,
    ToggleSwitchComponent,
    ValueCommandDirective,
    WriteResultComponent,
  ],
  providers: [provideViewPresenter(SettingsAiViewPresenter)],
  templateUrl: './SettingsAiView.html',
  styleUrl: './SettingsAiView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsAiView extends View<SettingsAiViewPresenter> {}
