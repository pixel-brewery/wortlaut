// #region Imports

import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { type Command, command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import type { WorkspaceRecent } from '@pixel-brewery/wortlaut-contracts';
import { AsyncValue, countOf, DesktopApi, localeList } from '@pixel-brewery/wortlaut-frontend-core';

// #endregion

/**
 * What the product does, as static copy of the start screen.
 */
const FEATURES: ReadonlyArray<{ title: string; text: string; icon: string }> = [
  {
    title: 'Detect',
    text: 'Finds hard-coded strings in Angular, Lit, React, Vue and Stencil code.',
    icon: 'search',
  },
  {
    title: 'Analyze',
    text: 'Reports missing, duplicate, empty and unused translations.',
    icon: 'clipboardTask',
  },
  {
    title: 'Generate',
    text: 'Translates with AI, and you review the result before it is written.',
    icon: 'sparkle',
  },
  {
    title: 'Transform',
    text: 'Sorts catalogs and converts them to JSON, RESX, TypeScript and PO.',
    icon: 'sync',
  },
];

/**
 * Writes the line below a recent workspace.
 *
 * @param workspace The workspace.
 * @returns For example `1 project · 858 keys · English and German`.
 */
export function describeRecentWorkspace(workspace: WorkspaceRecent): string {
  if (workspace.folderMissing) {
    return 'The folder is gone';
  }

  return [
    countOf(workspace.projectCount, 'project'),
    countOf(workspace.keyCount, 'key'),
    workspace.locales.length > 0 ? localeList(workspace.locales) : 'No locales yet',
  ].join(' · ');
}

/**
 * Owns the start screen: choosing or dropping a folder and the recent workspaces.
 */
@Injectable()
export class WelcomeViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _api = inject(DesktopApi);
  private readonly _router = inject(Router);
  private readonly _message = signal<string | null>(null);
  private readonly _chooseFolderCommand = command<void>(
    () => void this.onExecuteChooseFolderCommand(),
  );
  private readonly _openCommand = command<string>((id) => void this.onExecuteOpenCommand(id));

  // #endregion

  // #region Ctor

  /**
   * Constructs a new instance of the `WelcomeViewPresenter` class.
   */
  public constructor() {
    super();

    const stop = this._api.onEvent((event) => {
      if (event.type === 'folder.dropped') {
        void this._router.navigate(['/setup'], { queryParams: { folder: event.folder.token } });
      } else if (event.type === 'folder.dropFailed') {
        this._message.set(event.message);
      }
    });

    inject(DestroyRef).onDestroy(stop);
  }

  // #endregion

  // #region Properties

  /**
   * Gets the recent workspaces.
   *
   * @readonly
   */
  public readonly recent = new AsyncValue(() => this._api.request('workspace.recent', {}));

  /**
   * Gets what went wrong with a chosen or dropped folder.
   *
   * @readonly
   */
  public readonly message = this._message.asReadonly();

  /**
   * Gets what the product does, as static copy.
   *
   * @readonly
   */
  public readonly features = FEATURES;

  /**
   * Gets the command that opens the native dialog and goes on to Project setup. A cancelled dialog stays here.
   *
   * @readonly
   */
  public get chooseFolderCommand(): Command<void> {
    return this._chooseFolderCommand;
  }

  /**
   * Gets the command that opens a recent workspace by its id: one project goes to Overview, anything else to Projects.
   *
   * @readonly
   */
  public get openCommand(): Command<string> {
    return this._openCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Reads the recent workspaces when the view opens.
   *
   * @public
   * @override
   */
  public override initialize(): void {
    super.initialize();
    void this.recent.reload();
  }

  /**
   * Opens the native dialog and goes on to Project setup. A cancelled dialog stays here.
   *
   * @returns When it is done.
   */
  private async onExecuteChooseFolderCommand(): Promise<void> {
    this._message.set(null);

    try {
      const { folder } = await this._api.request('dialog.chooseFolder', { insideToken: null });

      if (folder) {
        await this._router.navigate(['/setup'], { queryParams: { folder: folder.token } });
      }
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Opens a recent workspace: one project goes to Overview, anything else to Projects.
   *
   * @param id The workspace.
   * @returns When it is done.
   */
  private async onExecuteOpenCommand(id: string): Promise<void> {
    this._message.set(null);

    try {
      const { next } = await this._api.request('workspace.open', { workspaceId: id });

      await this._router.navigate([`/${next}`]);
    } catch (error) {
      this._message.set(error instanceof Error ? error.message : String(error));
    }
  }

  // #endregion
}
