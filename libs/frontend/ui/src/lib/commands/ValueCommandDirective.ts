// #region Imports

import { Directive, effect, ElementRef, inject, input } from '@angular/core';
import type { Command } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * A value an element reported, with the key of the item it belongs to.
 *
 * @typeParam TKey The key of the item.
 */
export interface IValueChange<TKey = undefined> {
  /**
   * Gets the key of the item, for example the locale of an instructions field.
   *
   * @readonly
   */
  readonly key: TKey;

  /**
   * Gets the value: the `detail` of a custom event, otherwise the `value` of the event's target.
   *
   * @readonly
   */
  readonly value: unknown;
}

/**
 * Reads the value an event reports: the `detail` of a custom event, otherwise the `value` of its target.
 *
 * @param event The event.
 * @returns The value.
 */
export function eventValueOf(event: Event): unknown {
  const target = event.target as { value?: unknown } | null;

  return event instanceof CustomEvent ? event.detail : target?.value;
}

/**
 * Executes a command with the value an event of its host reports, together with a key of the item.
 *
 * @remarks
 * Presenter's `CommandDirective` passes one parameter: the bound one or the event's. A field in a list needs both,
 * the item and what was typed, so this directive reads the value from the event, as a custom event's `detail` or as
 * the `value` of its target, and executes the command with `{ key, value }`. It neither prevents nor stops the event.
 *
 * @example
 * ```html
 * <mosaik-textbox [wortlautValueCommand]="presenter.setInstructionsCommand" [wortlautValueCommandKey]="locale.code" />
 * ```
 */
@Directive({
  selector: '[wortlautValueCommand]',
})
export class ValueCommandDirective {
  // #region Fields

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `ValueCommandDirective` class.
   */
  public constructor() {
    effect((onCleanup) => {
      const name = this.event();
      const listener = (event: Event): void => this.execute(event);

      this._host.addEventListener(name, listener);
      onCleanup(() => this._host.removeEventListener(name, listener));
    });
  }

  // #endregion

  // #region Properties

  /**
   * Gets the command to execute.
   *
   * @readonly
   */
  public readonly command = input.required<Command<IValueChange<never>>>({
    alias: 'wortlautValueCommand',
  });

  /**
   * Gets the key of the item.
   *
   * @readonly
   */
  public readonly key = input<unknown>(undefined, { alias: 'wortlautValueCommandKey' });

  /**
   * Gets the name of the DOM event that reports the value, `input` unless named, for example `selectionChanged`.
   *
   * @readonly
   */
  public readonly event = input('input', {
    alias: 'wortlautValueCommandEvent',
  });

  // #endregion

  // #region Methods

  /**
   * Executes the command with the value of the event.
   *
   * @param event The event.
   */
  private execute(event: Event): void {
    const command = this.command() as Command<IValueChange<unknown>>;
    if (command.canExecute()) {
      command.execute({ key: this.key(), value: eventValueOf(event) });
    }
  }

  // #endregion
}
