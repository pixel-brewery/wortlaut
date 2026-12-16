// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import type { RulePackRuleChange } from '@pixel-brewery/wortlaut-contracts';

// #endregion

/**
 * Writes the badge of what changes for a rule in an update.
 *
 * @param change What changes.
 * @returns The label and its variant.
 */
export function ruleChangeBadge(change: RulePackRuleChange['change']): {
  label: string;
  variant: 'success' | 'info' | 'warning';
} {
  switch (change) {
    case 'added':
      return { label: 'New', variant: 'success' };
    case 'changed':
      return { label: 'Changed', variant: 'info' };
    default:
      return { label: 'Removed', variant: 'warning' };
  }
}

/**
 * Writes the badge of what changes for a rule in an update: its label and its variant.
 */
@Pipe({ name: 'ruleChangeBadge' })
export class RuleChangeBadgePipe implements PipeTransform {
  // #region Methods

  /**
   * @param change What changes.
   * @returns The label and the variant of its badge.
   */
  public transform(change: RulePackRuleChange['change']): ReturnType<typeof ruleChangeBadge> {
    return ruleChangeBadge(change);
  }

  // #endregion
}
