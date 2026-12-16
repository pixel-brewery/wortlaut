// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { AiProviderId } from '@pixel-brewery/wortlaut-contracts';
import { providerIcon } from '../view-presenters/SetupViewPresenter';

// #endregion

/**
 * Names the registered Mosaik brand icon of an AI provider.
 */
@Pipe({ name: 'providerIcon' })
export class ProviderIconPipe implements PipeTransform {
  // #region Methods

  /**
   * @param id The provider.
   * @returns The name of its icon.
   */
  public transform(id: AiProviderId): string {
    return providerIcon(id);
  }

  // #endregion
}
