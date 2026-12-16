// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { CheckboxComponent } from '@pixel-brewery/mosaik-elements-angular/components/check-box';
import { ChipComponent } from '@pixel-brewery/mosaik-elements-angular/components/chip';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { IconComponent } from '@pixel-brewery/mosaik-elements-angular/components/icon';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import {
  DryRunNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
  WriteResultComponent,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { SettingsProjectViewPresenter } from '../view-presenters/SettingsProjectViewPresenter';

// #endregion

/**
 * The settings of the open project. Saving builds a change set against the file each value comes from.
 */
@Component({
  selector: 'wortlaut-settings-project',
  host: { class: 'page-frame' },
  imports: [
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CheckboxComponent,
    ChipComponent,
    CommandDirective,
    DryRunNoticeComponent,
    EmptyStateComponent,
    FailureStateComponent,
    FormFieldDirective,
    IconComponent,
    LoadingStateComponent,
    LocaleFlagPipe,
    MessageComponent,
    SelectComponent,
    SelectItemComponent,
    TextBoxComponent,
    WriteResultComponent,
  ],
  providers: [provideViewPresenter(SettingsProjectViewPresenter)],
  templateUrl: './SettingsProjectView.html',
  styleUrl: './SettingsProjectView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsProjectView extends View<SettingsProjectViewPresenter> {}
