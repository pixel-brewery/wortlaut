// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { RulePackAddViewPresenter } from '../view-presenters/RulePackAddViewPresenter';

// #endregion

/**
 * The route of Add a rule pack over Rule packs. It opens the dialog and goes back to Rule packs when the dialog closes.
 */
@Component({
  selector: 'wortlaut-rule-pack-add',
  template: '',
  providers: [provideViewPresenter(RulePackAddViewPresenter)],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulePackAddView extends View<RulePackAddViewPresenter> {}
