// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyStateComponent } from '@pixel-brewery/mosaik-elements-angular/components/empty';
import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { NotAvailableViewPresenter } from '../view-presenters/NotAvailableViewPresenter';

// #endregion

/**
 * What a sidebar entry shows while its feature is not built yet.
 */
@Component({
  selector: 'wortlaut-not-available',
  imports: [EmptyStateComponent],
  providers: [provideViewPresenter(NotAvailableViewPresenter)],
  templateUrl: './NotAvailableView.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotAvailableView extends View<NotAvailableViewPresenter> {}
