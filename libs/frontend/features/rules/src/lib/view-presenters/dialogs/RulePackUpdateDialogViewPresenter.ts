// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  Cancel,
  DIALOG_REF,
  DIALOG_REF_DATA,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import type { RulePackUpdate } from '@pixel-brewery/wortlaut-contracts';
import type { IRulePackUpdateDialogData } from '../../contracts/IRulePackUpdateDialogData';
import { shortHash } from '../../utils/shortHash';

// #endregion

/**
 * Writes the new pin of an update under review.
 *
 * @param update The update.
 * @returns The rows: the new commit or version, and the new content hash.
 */
export function reviewPinRows(update: RulePackUpdate): Array<{ label: string; value: string }> {
  const next = update.next;

  if (!next) {
    return [];
  }

  const isSameVersion = update.repositories.every(
    (repository) => repository.version === next.version,
  );

  return [
    ...(next.commit
      ? [{ label: 'New commit', value: next.commit.slice(0, 7) }]
      : next.version
        ? [{ label: isSameVersion ? 'Version' : 'New version', value: next.version }]
        : []),
    { label: 'New content hash', value: shortHash(next.hash) },
  ];
}

/**
 * Owns Review update: the new pin, the rule changes and the change to the lock file per repository. Approving hands the
 * update back to Rule packs, which writes it as a change set and closes the review.
 */
@Injectable()
export class RulePackUpdateDialogViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _ref = inject<IDialogRef<IRulePackUpdateDialogData, void>>(DIALOG_REF);
  private readonly _data = inject<IRulePackUpdateDialogData>(DIALOG_REF_DATA);
  private readonly _notNowCommand = command<void>(() => this._ref.close(Cancel.negative()));
  private readonly _approveCommand = command<void>(() => void this._data.approve());

  // #endregion

  // #region Properties

  /**
   * Gets the update under review.
   *
   * @readonly
   */
  public readonly update: RulePackUpdate = this._data.update;

  /**
   * Gets the new pin of the update.
   *
   * @readonly
   */
  public readonly pin = reviewPinRows(this._data.update);

  /**
   * Gets whether Rule packs is writing.
   *
   * @readonly
   */
  public readonly busy = this._data.busy;

  /**
   * Gets whether Dry run keeps the update from being written.
   *
   * @readonly
   */
  public readonly dryRun = this._data.dryRun;

  /**
   * Gets the command that closes the review without writing anything.
   *
   * @readonly
   */
  public get notNowCommand(): Command<void> {
    return this._notNowCommand;
  }

  /**
   * Gets the command that pins what the review shows. With Dry run on it waits in Review.
   *
   * @readonly
   */
  public get approveCommand(): Command<void> {
    return this._approveCommand;
  }

  // #endregion
}
