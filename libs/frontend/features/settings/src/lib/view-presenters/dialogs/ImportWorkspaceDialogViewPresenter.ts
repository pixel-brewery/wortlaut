// #region Imports

import { computed, inject, Injectable, signal } from '@angular/core';
import {
  Cancel,
  DIALOG_REF,
  DIALOG_REF_DATA,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type {
  WorkspaceImportPreview,
  WorkspaceImportResult,
} from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi, presetName } from '@pixel-brewery/wortlaut-frontend-core';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * What the question about an import is opened with.
 */
export interface IImportWorkspaceDialogData {
  /**
   * Gets what the checked file would add.
   *
   * @readonly
   */
  readonly preview: WorkspaceImportPreview;
}

/**
 * Lists what a workspace file holds besides its repositories and packs, as it reads.
 *
 * @param preview What the checked file would add.
 * @returns The facts with their labels.
 */
export function importFactsOf(
  preview: WorkspaceImportPreview,
): Array<{ label: string; value: string }> {
  return [
    { label: 'Short code', value: preview.code },
    { label: 'Base locale', value: preview.defaults.baseLocale ?? 'Not set' },
    { label: 'Target locales', value: preview.defaults.targetLocales.join(', ') || 'None' },
    {
      label: 'Framework preset',
      value: preview.defaults.preset ? presetName(preview.defaults.preset) : 'Not set',
    },
    { label: 'Scan for projects', value: preview.scanForProjects ? 'On' : 'Off' },
  ];
}

/**
 * Owns the question whether a checked workspace file is imported. The file names no folder, so the user chooses the
 * folder of each repository here; nothing changes until the import. The dialog closes positive with what the import
 * did.
 */
@Injectable()
export class ImportWorkspaceDialogViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _api = inject(DesktopApi);
  private readonly _dialog =
    inject<IDialogRef<IImportWorkspaceDialogData, WorkspaceImportResult>>(DIALOG_REF);
  private readonly _preview = signal<WorkspaceImportPreview>(
    (inject(DIALOG_REF_DATA) as IImportWorkspaceDialogData).preview,
  );
  private readonly _folders = signal<
    Readonly<Record<number, { token: string; displayPath: string }>>
  >({});
  private readonly _importing = signal(false);
  private readonly _message = signal<string | null>(null);
  private readonly _chooseFolderCommand = command<number>(
    (index) => void this.onExecuteChooseFolderCommand(index),
  );
  private readonly _cancelCommand = command<void>(() => this._dialog.close(Cancel.negative()));
  private readonly _importCommand = command<void>(() => void this.onExecuteImportCommand());

  // #endregion

  // #region Properties

  /**
   * Gets what the checked file would add.
   *
   * @readonly
   */
  public readonly preview = this._preview.asReadonly();

  /**
   * Gets the repositories of the file with the folders chosen for them.
   *
   * @readonly
   */
  public readonly repositories = computed(() =>
    this._preview().repositories.map((repository, index) => ({
      index,
      name: repository.name,
      folder: this._folders()[index]?.displayPath ?? null,
    })),
  );

  /**
   * Gets what the file holds besides its repositories and packs, as it reads.
   *
   * @readonly
   */
  public readonly facts = computed(() => importFactsOf(this._preview()));

  /**
   * Gets whether the file is being added.
   *
   * @readonly
   */
  public readonly importing = this._importing.asReadonly();

  /**
   * Gets why a folder could not be chosen or the file could not be added.
   *
   * @readonly
   */
  public readonly message = this._message.asReadonly();

  /**
   * Gets the command that chooses the folder of a repository of the file, by its position, through a native dialog.
   *
   * @readonly
   */
  public get chooseFolderCommand(): Command<number> {
    return this._chooseFolderCommand;
  }

  /**
   * Gets the command that closes the question without changing anything.
   *
   * @readonly
   */
  public get cancelCommand(): Command<void> {
    return this._cancelCommand;
  }

  /**
   * Gets the command that adds the file as a new workspace, with the folders the user chose.
   *
   * @readonly
   */
  public get importCommand(): Command<void> {
    return this._importCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Chooses the folder of a repository of the file. The file itself names no path.
   *
   * @param index The repository.
   * @returns When it is done.
   */
  private async onExecuteChooseFolderCommand(index: number): Promise<void> {
    this._message.set(null);

    try {
      const { folder } = await this._api.request('dialog.chooseFolder', { insideToken: null });

      if (folder) {
        this._folders.update((folders) => ({ ...folders, [index]: folder }));
      }
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Adds the file as a new workspace and closes with what the import did. A failure stays in the question.
   *
   * @returns When it is done.
   */
  private async onExecuteImportCommand(): Promise<void> {
    this._importing.set(true);
    this._message.set(null);

    try {
      const result = await this._api.request('workspace.import', {
        importId: this._preview().importId,
        folderTokens: Object.values(this._folders()).map((folder) => folder.token),
      });

      this._dialog.close(Cancel.positive(result));
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._importing.set(false);
    }
  }

  // #endregion
}
