// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  TabStripComponent,
  TabStripItemComponent,
} from '@pixel-brewery/mosaik-elements-angular/components/tab-strip';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { TestLabLayoutViewPresenter } from '../view-presenters/TestLabLayoutViewPresenter';

// #endregion

/**
 * The frame of the test lab.
 */
@Component({
  selector: 'wortlaut-test-lab',
  host: { class: 'page-frame' },
  imports: [CommandDirective, RouterOutlet, TabStripComponent, TabStripItemComponent],
  providers: [provideViewPresenter(TestLabLayoutViewPresenter)],
  templateUrl: './TestLabLayoutView.html',
  styleUrl: './TestLabLayoutView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestLabLayoutView extends View<TestLabLayoutViewPresenter> {}
