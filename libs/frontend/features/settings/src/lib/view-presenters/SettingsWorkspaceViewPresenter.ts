// #region Imports

import { computed, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import type {
  WorkspaceColor,
  WorkspaceDetail,
  WorkspaceImportResult,
} from '@pixel-brewery/wortlaut-contracts';
import {
  AsyncValue,
  countOf,
  DesktopApi,
  presetName,
  ShellSession,
  WORKSPACE_COLORS,
} from '@pixel-brewery/wortlaut-frontend-core';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ImportWorkspaceDialog } from '../services/ImportWorkspaceDialog';
import { RemoveWorkspaceDialog } from '../services/RemoveWorkspaceDialog';

// #endregion

/**
 * The presets a workspace can start new projects from.
 */
const PRESETS = ['angular', 'lit', 'react', 'stencil', 'vue'] as const;

/**
 * What a short code looks like.
 */
const CODE = /^[\p{Lu}\p{Nd}]{1,3}$/u;

/**
 * Says what became of a pack of an imported file.
 *
 * @param pack The pack.
 * @returns The text.
 */
export function describePackImport(pack: WorkspaceImportResult['packs'][number]): string {
  const words = {
    pinned: 'already pinned',
    written: 'pinned',
    pending: 'waits in Review',
    skipped: 'not added',
    refused: 'refused',
  };

  return pack.detail ? `${words[pack.state]}. ${pack.detail}` : words[pack.state];
}

/**
 * The chip of a repository: an existing one by its position, or a folder that was just added by its token.
 */
export interface IRepositoryChip {
  /**
   * Gets the position of an existing repository, `-1` for a folder that was just added.
   *
   * @readonly
   */
  readonly index: number;

  /**
   * Gets the token of a folder that was just added, `null` for an existing repository.
   *
   * @readonly
   */
  readonly token: string | null;
}

/**
 * Owns Settings: workspace. Its values live in the user's profile, so saving touches no repository. New projects start from
 * the shared defaults, which never join the resolution of a project's configuration.
 */
@Injectable()
export class SettingsWorkspaceViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _api = inject(DesktopApi);
  private readonly _shell = inject(ShellSession);
  private readonly _router = inject(Router);
  private readonly _importDialog = inject(ImportWorkspaceDialog);
  private readonly _removeDialog = inject(RemoveWorkspaceDialog);
  private readonly _model = signal({
    name: '',
    code: '',
    baseLocale: '',
    preset: '',
    targetLocales: '',
  });
  private readonly _color = signal<WorkspaceColor>('teal');
  private readonly _scan = signal(true);
  private readonly _removed = signal<ReadonlySet<number>>(new Set());
  private readonly _added = signal<ReadonlyArray<{ token: string; displayPath: string }>>([]);
  private readonly _message = signal<string | null>(null);
  private readonly _saved = signal(false);
  private readonly _busy = signal(false);
  private readonly _exported = signal<string | null>(null);
  private readonly _importResult = signal<WorkspaceImportResult | null>(null);
  private readonly _reloadCommand = command<void>(() => void this.load());
  private readonly _discardCommand = command<void>(() => this.discard());
  private readonly _saveCommand = command<void>(() => void this.onExecuteSaveCommand());
  private readonly _pickColorCommand = command<WorkspaceColor>((color) => this._color.set(color));
  private readonly _enableScanCommand = command<void>(() => this._scan.set(true));
  private readonly _disableScanCommand = command<void>(() => this._scan.set(false));
  private readonly _addFolderCommand = command<void>(() => void this.onExecuteAddFolderCommand());
  private readonly _removeRepositoryCommand = command<IRepositoryChip>((repository) =>
    this.onExecuteRemoveRepositoryCommand(repository),
  );
  private readonly _exportCommand = command<void>(() => void this.onExecuteExportCommand());
  private readonly _chooseImportCommand = command<void>(
    () => void this.onExecuteChooseImportCommand(),
  );
  private readonly _openImportedCommand = command<void>(
    () => void this.onExecuteOpenImportedCommand(),
  );
  private readonly _askRemoveCommand = command<void>(() => this.onExecuteAskRemoveCommand());

  // #endregion

  // #region Properties

  /**
   * Gets the open workspace.
   *
   * @readonly
   */
  public readonly workspace = new AsyncValue<WorkspaceDetail>(() => {
    const workspace = this._shell.workspace();

    if (!workspace) {
      throw new Error('No workspace is open.');
    }

    return this._api.request('workspace.get', { workspaceId: workspace.id });
  });

  /**
   * Gets the form of the values.
   *
   * @readonly
   */
  public readonly form = form(this._model);

  /**
   * Gets the presets with their names.
   *
   * @readonly
   */
  public readonly presets = PRESETS.map((id) => ({ id, name: presetName(id) }));

  /**
   * Gets the colors with the workspace's one.
   *
   * @readonly
   */
  public readonly colors = computed(() =>
    WORKSPACE_COLORS.map((color) => ({ ...color, isChecked: color.id === this._color() })),
  );

  /**
   * Gets whether the scan for projects is on.
   *
   * @readonly
   */
  public readonly scanForProjects = this._scan.asReadonly();

  /**
   * Gets the repositories to show.
   *
   * @readonly
   */
  public readonly repositories = computed(() => [
    ...(this.workspace.value()?.repositories ?? []).flatMap((repository, index) =>
      this._removed().has(index)
        ? []
        : [
            {
              id: `existing-${index}`,
              label: repository.displayPath,
              missing: repository.missing,
              index,
              token: null,
            },
          ],
    ),
    ...this._added().map((folder) => ({
      id: folder.token,
      label: folder.displayPath,
      missing: false,
      index: -1,
      token: folder.token,
    })),
  ]);

  /**
   * Gets the AI assistant for showing.
   *
   * @readonly
   */
  public readonly provider = computed(
    () => this.workspace.value()?.defaults.provider ?? 'Not set up',
  );

  /**
   * Gets the rule packs for showing.
   *
   * @readonly
   */
  public readonly rulePacks = computed(() => {
    const count = this.workspace.value()?.rulePackCount ?? 0;

    return count === 0 ? 'No packs enabled' : `${countOf(count, 'pack')} enabled`;
  });

  /**
   * Gets why the short code cannot be saved.
   *
   * @readonly
   */
  public readonly codeError = computed(() =>
    CODE.test(this._model().code) ? null : 'One to three capital letters or digits.',
  );

  /**
   * Gets whether anything changed.
   *
   * @readonly
   */
  public readonly isDirty = computed(() => {
    const workspace = this.workspace.value();
    const model = this._model();

    return (
      workspace !== null &&
      (model.name !== workspace.name ||
        model.code !== workspace.code ||
        this._color() !== workspace.color ||
        this._scan() !== workspace.scanForProjects ||
        model.baseLocale !== (workspace.defaults.baseLocale ?? '') ||
        model.preset !== (workspace.defaults.preset ?? '') ||
        model.targetLocales !== workspace.defaults.targetLocales.join(', ') ||
        this._removed().size > 0 ||
        this._added().length > 0)
    );
  });

  /**
   * Gets whether the values can be saved.
   *
   * @readonly
   */
  public readonly canSave = computed(
    () =>
      this.isDirty() &&
      this.codeError() === null &&
      this._model().name.trim().length > 0 &&
      !this._busy(),
  );

  /**
   * Gets why the last action failed.
   *
   * @readonly
   */
  public readonly message = this._message.asReadonly();

  /**
   * Gets whether the last save went through.
   *
   * @readonly
   */
  public readonly saved = this._saved.asReadonly();

  /**
   * Gets whether a save is going on.
   *
   * @readonly
   */
  public readonly busy = this._busy.asReadonly();

  /**
   * Gets where the last export went.
   *
   * @readonly
   */
  public readonly exported = this._exported.asReadonly();

  /**
   * Gets what the last import did.
   *
   * @readonly
   */
  public readonly importResult = this._importResult.asReadonly();

  /**
   * Gets what the last import did, one line per pack.
   *
   * @readonly
   */
  public readonly importResultLines = computed(() =>
    (this._importResult()?.packs ?? []).map((pack) => `${pack.name}: ${describePackImport(pack)}`),
  );

  // #endregion

  /**
   * Gets the command that reads the workspace again and starts from its values.
   *
   * @readonly
   */
  public get reloadCommand(): Command<void> {
    return this._reloadCommand;
  }

  /**
   * Gets the command that goes back to the values of the workspace.
   *
   * @readonly
   */
  public get discardCommand(): Command<void> {
    return this._discardCommand;
  }

  /**
   * Gets the command that saves what changed, in the user's profile.
   *
   * @readonly
   */
  public get saveCommand(): Command<void> {
    return this._saveCommand;
  }

  /**
   * Gets the command that picks the color.
   *
   * @readonly
   */
  public get pickColorCommand(): Command<WorkspaceColor> {
    return this._pickColorCommand;
  }

  /**
   * Gets the command that turns the scan for projects on.
   *
   * @readonly
   */
  public get enableScanCommand(): Command<void> {
    return this._enableScanCommand;
  }

  /**
   * Gets the command that turns the scan for projects off.
   *
   * @readonly
   */
  public get disableScanCommand(): Command<void> {
    return this._disableScanCommand;
  }

  /**
   * Gets the command that adds a folder through a native dialog.
   *
   * @readonly
   */
  public get addFolderCommand(): Command<void> {
    return this._addFolderCommand;
  }

  /**
   * Gets the command that takes a repository out of the workspace. Its files stay where they are.
   *
   * @readonly
   */
  public get removeRepositoryCommand(): Command<IRepositoryChip> {
    return this._removeRepositoryCommand;
  }

  /**
   * Gets the command that saves the settings and the pinned packs of the workspace to a file of the user's choice.
   * Keys and logins stay here.
   *
   * @readonly
   */
  public get exportCommand(): Command<void> {
    return this._exportCommand;
  }

  /**
   * Gets the command that asks for a workspace file, checks it in main and asks whether to import it.
   *
   * @readonly
   */
  public get chooseImportCommand(): Command<void> {
    return this._chooseImportCommand;
  }

  /**
   * Gets the command that opens the workspace that was just imported.
   *
   * @readonly
   */
  public get openImportedCommand(): Command<void> {
    return this._openImportedCommand;
  }

  /**
   * Gets the command that asks before the workspace goes.
   *
   * @readonly
   */
  public get askRemoveCommand(): Command<void> {
    return this._askRemoveCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Loads the workspace when the view opens.
   *
   * @public
   * @override
   */
  public override initialize(): void {
    super.initialize();
    void this.load();
  }

  /**
   * Saves the settings and the pinned packs of the workspace to a file of the user's choice. Keys and logins stay here.
   *
   * @returns When it is done.
   */
  private async onExecuteExportCommand(): Promise<void> {
    const workspace = this.workspace.value();

    if (!workspace) {
      return;
    }

    this._message.set(null);
    this._exported.set(null);

    try {
      this._exported.set(
        (await this._api.request('workspace.export', { workspaceId: workspace.id })).file,
      );
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Asks for a file, checks it in main and asks whether to import it. Nothing changes yet.
   *
   * @returns When the question is open.
   */
  private async onExecuteChooseImportCommand(): Promise<void> {
    this._message.set(null);
    this._importResult.set(null);

    try {
      const { preview } = await this._api.request('workspace.chooseImport', {});

      if (preview) {
        this._importDialog.show(preview).subscribe((result) => {
          if (result) {
            this._importResult.set(result);
          }
        });
      }
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Opens the workspace that was just imported.
   *
   * @returns When it is open.
   */
  private async onExecuteOpenImportedCommand(): Promise<void> {
    const workspaceId = this._importResult()?.workspaceId;

    if (workspaceId) {
      const { next } = await this._api.request('workspace.open', { workspaceId });

      await this._shell.refresh();
      await this._router.navigate([next === 'overview' ? '/overview' : '/projects']);
    }
  }

  /**
   * Loads the workspace and starts from its values.
   *
   * @returns When it is loaded.
   */
  private async load(): Promise<void> {
    await this.workspace.reload();
    this.discard();
  }

  /**
   * Goes back to the values of the workspace.
   */
  private discard(): void {
    const workspace = this.workspace.value();

    if (workspace) {
      this._model.set({
        name: workspace.name,
        code: workspace.code,
        baseLocale: workspace.defaults.baseLocale ?? '',
        preset: workspace.defaults.preset ?? '',
        targetLocales: workspace.defaults.targetLocales.join(', '),
      });
      this._color.set(workspace.color);
      this._scan.set(workspace.scanForProjects);
      this._removed.set(new Set());
      this._added.set([]);
    }
  }

  /**
   * Saves what changed, in the user's profile.
   *
   * @returns When it is done.
   */
  private async onExecuteSaveCommand(): Promise<void> {
    const workspace = this.workspace.value();

    if (!workspace || !this.canSave()) {
      return;
    }

    const model = this._model();

    this._busy.set(true);
    this._message.set(null);
    this._saved.set(false);

    try {
      await this._api.request('workspace.update', {
        workspaceId: workspace.id,
        name: model.name,
        code: model.code,
        color: this._color(),
        scanForProjects: this._scan(),
        defaults: {
          baseLocale: model.baseLocale.trim() || null,
          targetLocales: model.targetLocales
            .split(',')
            .map((locale) => locale.trim())
            .filter((locale) => locale.length > 0),
          preset: (model.preset || null) as WorkspaceDetail['defaults']['preset'],
        },
        removeRepositories: Array.from(this._removed()),
        addRepositoryTokens: this._added().map((folder) => folder.token),
      });
      await this._shell.refresh();
      await this.load();
      this._saved.set(true);
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._busy.set(false);
    }
  }

  /**
   * Adds a folder through a native dialog.
   *
   * @returns When it is done.
   */
  private async onExecuteAddFolderCommand(): Promise<void> {
    this._message.set(null);

    try {
      const { folder } = await this._api.request('dialog.chooseFolder', { insideToken: null });

      if (folder) {
        this._added.update((folders) => [...folders, folder]);
      }
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Takes a repository out of the workspace. Its files stay where they are.
   *
   * @param repository The chip of the repository.
   */
  private onExecuteRemoveRepositoryCommand(repository: IRepositoryChip): void {
    if (repository.token) {
      this._added.update((folders) =>
        folders.filter((folder) => folder.token !== repository.token),
      );
    } else {
      this._removed.update((removed) => new Set([...removed, repository.index]));
    }
  }

  /**
   * Asks before the workspace goes. A confirmed removal leaves for the list of workspaces; why one failed shows here.
   */
  private onExecuteAskRemoveCommand(): void {
    const workspace = this.workspace.value();

    if (!workspace) {
      return;
    }

    this._removeDialog.show(workspace.id).subscribe((outcome) => {
      if (outcome?.error) {
        this._message.set(outcome.error);
      }
    });
  }

  // #endregion
}
