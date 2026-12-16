// #region Imports

import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import type { AppInfo, AppSettingsView, ColorMode } from '@pixel-brewery/wortlaut-contracts';
import {
  AsyncValue,
  DesktopApi,
  ShellSession,
  ShortcutCenter,
  type ShortcutAction,
} from '@pixel-brewery/wortlaut-frontend-core';
import type { IValueChange } from '@pixel-brewery/wortlaut-frontend-ui';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';

// #endregion

/**
 * The line the app gives the command line.
 */
const INSTALL_COMMAND = 'yarn add @pixel-brewery/wortlaut-app';

/**
 * The shortcuts of the app.
 */
const SHORTCUTS: ReadonlyArray<{ action: ShortcutAction; label: string }> = [
  { action: 'search', label: 'Search keys, files and commands' },
  { action: 'run', label: 'Run the current command' },
  { action: 'suggest', label: 'Suggest with AI' },
  { action: 'next', label: 'Next open finding' },
];

/**
 * A switch of Running commands.
 */
export type AppSwitch = 'startInDryRun' | 'verboseLog' | 'cacheResults';

/**
 * A choice of the color mode: one of the modes, or `system` to follow the operating system.
 */
export type ColorModeChoice = ColorMode | 'system';

/**
 * Writes a size in bytes for the environment table.
 *
 * @param bytes The bytes.
 * @returns The text.
 */
export function formatMemory(bytes: number): string {
  return `${Math.round(bytes / 1024 ** 3)} GB`;
}

/**
 * Writes what a bug report wants to know about this computer. It holds no path, no key and nothing of a repository.
 *
 * @param info What the app says about itself.
 * @returns The text.
 */
export function bugReportOf(info: AppInfo): string {
  return [
    `${info.name} ${info.version}`,
    `Platform: ${info.platform}`,
    `Arch: ${info.arch}`,
    `Cpus: ${info.cpus}`,
    `Ram: ${formatMemory(info.totalMemory)}`,
  ].join('\n');
}

/**
 * Owns Settings: application. A change applies immediately, so there is no Save.
 */
@Injectable()
export class SettingsAppViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _api = inject(DesktopApi);
  private readonly _shell = inject(ShellSession);
  private readonly _shortcuts = inject(ShortcutCenter);
  private readonly _message = signal<string | null>(null);
  private readonly _note = signal<string | null>(null);
  private readonly _current = signal<AppSettingsView | null>(null);
  private readonly _githubTokenDraft = signal('');
  private readonly _githubTokenSaving = signal(false);
  private readonly _githubTokenConfigured = signal<boolean | null>(null);
  private readonly _reloadCommand = command<void>(() => void this.load());
  private readonly _switchOnCommand = command<AppSwitch>((name) => void this.switch(name, true));
  private readonly _switchOffCommand = command<AppSwitch>((name) => void this.switch(name, false));
  private readonly _pickColorModeCommand = command<ColorModeChoice>(
    (choice) => void this.change({ colorMode: choice === 'system' ? null : choice }),
  );
  private readonly _typeGithubTokenCommand = command<IValueChange>(({ value }) =>
    // The password box hands over its value as the detail of its event; the stored token never comes back.
    this._githubTokenDraft.set(String(value)),
  );
  private readonly _saveGithubTokenCommand = command<void>(() => void this.saveGithubToken(false));
  private readonly _clearGithubTokenCommand = command<void>(() => void this.saveGithubToken(true));
  private readonly _copyInstallCommand = command<void>(
    () => void this.copy(INSTALL_COMMAND, 'Copied the command.'),
  );
  private readonly _copyBugReportCommand = command<void>(
    () => void this.onExecuteCopyBugReportCommand(),
  );
  private readonly _exportRunConfigurationCommand = command<void>(
    () => void this.onExecuteExportRunConfigurationCommand(),
  );

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `SettingsAppViewPresenter` class.
   */
  public constructor() {
    super();

    // The mode can change without this view: the system decides until the user picks one.
    const media = globalThis.matchMedia?.('(prefers-color-scheme: dark)') as
      MediaQueryList | undefined;
    const followMode = (event: MediaQueryListEvent): void => {
      this._current.update(
        (current) => current && { ...current, activeColorMode: event.matches ? 'dark' : 'light' },
      );
    };

    media?.addEventListener('change', followMode);
    inject(DestroyRef).onDestroy(() => {
      media?.removeEventListener('change', followMode);
    });
  }

  // #endregion

  // #region Properties

  /**
   * Gets the settings as main has them.
   *
   * @readonly
   */
  public readonly settings = new AsyncValue<AppSettingsView>(async () => {
    const settings = await this._api.request('app.getSettings', {});

    this._current.set(settings);

    return settings;
  });

  /**
   * Gets the settings as they are right now, after the last change.
   *
   * @readonly
   */
  public readonly values = this._current.asReadonly();

  /** The GitHub credential status; the saved token is never returned by main. */
  public readonly githubTokenConfigured = this._githubTokenConfigured.asReadonly();

  /** The token entered for the next save. */
  public readonly githubTokenDraft = this._githubTokenDraft.asReadonly();

  /** Whether a credential change is in flight. */
  public readonly githubTokenSaving = this._githubTokenSaving.asReadonly();

  /**
   * Gets what the app says about this computer.
   *
   * @readonly
   */
  public readonly environment = computed(() => {
    const info = this._shell.info();

    return info
      ? [
          { label: 'Wortlaut', value: info.version },
          { label: 'Platform', value: info.platform },
          { label: 'Arch', value: info.arch },
          { label: 'Cpus', value: String(info.cpus) },
          { label: 'Ram', value: formatMemory(info.totalMemory) },
        ]
      : [];
  });

  /**
   * Gets the shortcuts as they read on this platform.
   *
   * @readonly
   */
  public readonly shortcuts = computed(() => {
    this._shell.info();

    return SHORTCUTS.map(({ action, label }) => ({ label, keys: this._shortcuts.labelOf(action) }));
  });

  /**
   * Gets the line that adds the command line to a project.
   *
   * @readonly
   */
  public readonly installCommand = INSTALL_COMMAND;

  /**
   * Gets why the last action failed.
   *
   * @readonly
   */
  public readonly message = this._message.asReadonly();

  /**
   * Gets what the last action did.
   *
   * @readonly
   */
  public readonly note = this._note.asReadonly();

  /**
   * Gets the command that reads the settings again.
   *
   * @readonly
   */
  public get reloadCommand(): Command<void> {
    return this._reloadCommand;
  }

  /**
   * Gets the command that turns a switch of Running commands on. The dry run of the title bar stays as it is until the
   * next start.
   *
   * @readonly
   */
  public get switchOnCommand(): Command<AppSwitch> {
    return this._switchOnCommand;
  }

  /**
   * Gets the command that turns a switch of Running commands off.
   *
   * @readonly
   */
  public get switchOffCommand(): Command<AppSwitch> {
    return this._switchOffCommand;
  }

  /**
   * Gets the command that picks the color mode, or `system` to follow the operating system.
   *
   * @readonly
   */
  public get pickColorModeCommand(): Command<ColorModeChoice> {
    return this._pickColorModeCommand;
  }

  /**
   * Gets the command that updates the unsaved GitHub token.
   *
   * @readonly
   */
  public get typeGithubTokenCommand(): Command<IValueChange> {
    return this._typeGithubTokenCommand;
  }

  /**
   * Gets the command that saves the typed GitHub token in the system keychain.
   *
   * @readonly
   */
  public get saveGithubTokenCommand(): Command<void> {
    return this._saveGithubTokenCommand;
  }

  /**
   * Gets the command that clears the GitHub token from the system keychain.
   *
   * @readonly
   */
  public get clearGithubTokenCommand(): Command<void> {
    return this._clearGithubTokenCommand;
  }

  /**
   * Gets the command that copies the line that adds the command line to a project.
   *
   * @readonly
   */
  public get copyInstallCommand(): Command<void> {
    return this._copyInstallCommand;
  }

  /**
   * Gets the command that copies what a bug report wants to know.
   *
   * @readonly
   */
  public get copyBugReportCommand(): Command<void> {
    return this._copyBugReportCommand;
  }

  /**
   * Gets the command that saves the effective settings to a file of the user's choice, without secrets.
   *
   * @readonly
   */
  public get exportRunConfigurationCommand(): Command<void> {
    return this._exportRunConfigurationCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Loads the view when it opens.
   *
   * @public
   * @override
   */
  public override initialize(): void {
    super.initialize();
    void this.load();
  }

  /**
   * Loads the view.
   *
   * @returns When it is loaded.
   */
  private async load(): Promise<void> {
    await Promise.all([this.settings.reload(), this._shell.loadInfo(), this.loadGithubToken()]);
  }

  /**
   * Saves the new token in the system keychain or clears it.
   *
   * @param clear Whether to clear it.
   * @returns When it is done.
   */
  private async saveGithubToken(clear: boolean): Promise<void> {
    const token = clear ? null : this._githubTokenDraft().trim();

    if (this._githubTokenSaving() || token === '') {
      return;
    }

    this._githubTokenSaving.set(true);
    this._message.set(null);
    this._note.set(null);

    try {
      const { configured } = await this._api.request('app.setGithubToken', { token });

      this._githubTokenConfigured.set(configured);
      this._githubTokenDraft.set('');
      this._note.set(configured ? 'GitHub token saved.' : 'GitHub token cleared.');
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._githubTokenSaving.set(false);
    }
  }

  /**
   * Copies what a bug report wants to know.
   *
   * @returns When it is copied.
   */
  private async onExecuteCopyBugReportCommand(): Promise<void> {
    const info = this._shell.info();

    if (info) {
      await this.copy(bugReportOf(info), 'Copied for a bug report.');
    }
  }

  /**
   * Saves the effective settings to a file of the user's choice, without secrets: of the open project, or else of all projects.
   *
   * @returns When it is done.
   */
  private async onExecuteExportRunConfigurationCommand(): Promise<void> {
    const workspace = this._shell.workspace();

    if (!workspace) {
      return;
    }

    this._message.set(null);
    this._note.set(null);

    try {
      const { file } = await this._api.request('config.exportRun', {
        workspaceId: workspace.id,
        projectId: this._shell.project()?.id ?? null,
      });

      this._note.set(file ? `Saved to ${file}` : null);
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * @private
   */
  private async copy(text: string, note: string): Promise<void> {
    this._message.set(null);

    try {
      await this._api.request('clipboard.writeText', { text });
      this._note.set(note);
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /** Reads just the presence of a GitHub token. */
  private async loadGithubToken(): Promise<void> {
    try {
      const { configured } = await this._api.request('app.githubTokenStatus', {});

      this._githubTokenConfigured.set(configured);
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Sets a switch of Running commands.
   *
   * @param name The switch.
   * @param value The new value.
   * @returns When main knows.
   */
  private switch(name: AppSwitch, value: boolean): Promise<void> {
    const change: Partial<Pick<AppSettingsView, AppSwitch>> = { [name]: value };

    return this.change(change);
  }

  /**
   * A switch also reports the state it was bound to, so a value that did not change goes nowhere.
   *
   * @private
   */
  private async change(
    change: Partial<
      Pick<AppSettingsView, 'startInDryRun' | 'verboseLog' | 'cacheResults' | 'colorMode'>
    >,
  ): Promise<void> {
    const current = this._current();

    if (
      !current ||
      Object.entries(change).every(
        ([name, value]) => current[name as keyof AppSettingsView] === value,
      )
    ) {
      return;
    }

    this._message.set(null);

    const { startInDryRun, verboseLog, cacheResults, colorMode } = { ...current, ...change };

    try {
      this._current.set(
        await this._api.request('app.saveSettings', {
          startInDryRun,
          verboseLog,
          cacheResults,
          colorMode,
        }),
      );
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  // #endregion
}
