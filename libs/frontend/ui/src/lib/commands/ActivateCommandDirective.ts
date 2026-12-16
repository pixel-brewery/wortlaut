// #region Imports

import { Directive, input } from '@angular/core';
import type { Command } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * A key that activates an element.
 */
export type ActivationKey = 'Enter' | ' ';

/**
 * Says whether a key activates an element: one of the keys, pressed without a modifier, as Angular's key events match.
 *
 * @param event The key.
 * @param keys The keys that activate.
 * @returns The activating key, or `null`.
 */
export function activationKeyOf(
  event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
  keys: ReadonlyArray<ActivationKey>,
): ActivationKey | null {
  const key = event.key as ActivationKey;

  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !keys.includes(key)
    ? null
    : key;
}

/**
 * Executes a command when the keyboard activates its host: Enter, and Space unless only Enter is asked for.
 *
 * @remarks
 * Presenter's `CommandDirective` binds plain events and rejects modifier events such as `keydown.enter`, so this
 * directive owns the keyboard activation of rows and tiles that are no buttons. Like Angular's key events, a key held
 * with a modifier does not activate. Space does not scroll the page.
 *
 * @example
 * ```html
 * <div role="button" tabindex="0" [wortlautActivateCommand]="presenter.pickCommand" [wortlautActivateCommandParameter]="row.id"></div>
 * ```
 */
@Directive({
  selector: '[wortlautActivateCommand]',
  host: { '(keydown)': 'onKeydown($event)' },
})
export class ActivateCommandDirective {
  // #region Properties

  /**
   * Gets the command to execute.
   *
   * @readonly
   */
  public readonly command = input.required<Command<never>>({ alias: 'wortlautActivateCommand' });

  /**
   * Gets the parameter of the command.
   *
   * @readonly
   */
  public readonly parameter = input<unknown>(undefined, {
    alias: 'wortlautActivateCommandParameter',
  });

  /**
   * Gets the keys that activate the host.
   *
   * @readonly
   */
  public readonly keys = input<ReadonlyArray<ActivationKey>>(['Enter', ' '], {
    alias: 'wortlautActivateCommandKeys',
  });

  /**
   * Gets whether the key stops at the host, so a surrounding element does not answer it too.
   *
   * @readonly
   */
  public readonly stopPropagation = input(false, {
    alias: 'wortlautActivateCommandStopPropagation',
  });

  // #endregion

  // #region Methods

  /**
   * Executes the command for an activating key.
   *
   * @param event The key.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const key = activationKeyOf(event, this.keys());

    if (key === null) {
      return;
    }

    if (key === ' ') {
      event.preventDefault();
    }

    if (this.stopPropagation()) {
      event.stopPropagation();
    }

    const command = this.command() as Command<unknown>;

    if (command.canExecute()) {
      command.execute(this.parameter());
    }
  }

  // #endregion
}
