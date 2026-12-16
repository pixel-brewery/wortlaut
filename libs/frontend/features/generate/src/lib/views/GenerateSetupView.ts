// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormFieldDirective } from '@pixel-brewery/mosaik-elements-angular/runtime';
import { AnchorComponent } from '@pixel-brewery/mosaik-elements-angular/components/anchor';
import { ButtonComponent } from '@pixel-brewery/mosaik-elements-angular/components/button';
import {
  CardComponent,
  CardHeaderComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/card';
import { ChipComponent } from '@pixel-brewery/mosaik-elements-angular/components/chip';
import {
  ChoiceComponent,
  ChoiceGroupComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/choice';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { ExpanderComponent } from '@pixel-brewery/mosaik-elements-angular/components/expander';
import { MessageComponent } from '@pixel-brewery/mosaik-elements-angular/components/message';
import {
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/segment';
import {
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/select';
import { SliderComponent } from '@pixel-brewery/mosaik-elements-angular/components/slider';
import { SplitComponent } from '@pixel-brewery/mosaik-elements-angular/components/split';
import { TextBoxComponent } from '@pixel-brewery/mosaik-elements-angular/components/text-box';
import { ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular/components/toggle-switch';
import {
  CodexFileAccessNoticeComponent,
  FailureStateComponent,
  LoadingStateComponent,
  LocaleFlagPipe,
  LocaleLabelComponent,
  PaneSizeDirective,
} from '@pixel-brewery/wortlaut-frontend-ui';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { GenerateSetupViewPresenter } from '../view-presenters/GenerateSetupViewPresenter';

// #endregion

/**
 * Generate: set up. It chooses locales, keys, provider and instructions, and says what the run would take.
 */
@Component({
  selector: 'wortlaut-generate-setup',
  host: { class: 'page-frame' },
  imports: [
    AnchorComponent,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    ChipComponent,
    ChoiceComponent,
    ChoiceGroupComponent,
    CodexFileAccessNoticeComponent,
    CommandDirective,
    EmptyStateComponent,
    ExpanderComponent,
    FailureStateComponent,
    FormFieldDirective,
    LoadingStateComponent,
    LocaleFlagPipe,
    LocaleLabelComponent,
    MessageComponent,
    PaneSizeDirective,
    SegmentComponent,
    SegmentItemComponent,
    SelectComponent,
    SelectItemComponent,
    SliderComponent,
    SplitComponent,
    TextBoxComponent,
    ToggleSwitchComponent,
  ],
  providers: [provideViewPresenter(GenerateSetupViewPresenter)],
  templateUrl: './GenerateSetupView.html',
  styleUrl: './GenerateSetupView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerateSetupView extends View<GenerateSetupViewPresenter> {}
