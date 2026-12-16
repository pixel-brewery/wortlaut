// #region Imports

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { WorkspaceCard } from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi, ShellSession } from '@pixel-brewery/wortlaut-frontend-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  type WorkspaceRemovalAnswer,
  WorkspaceRemovalConfirmation,
} from '../services/WorkspaceRemovalConfirmation';
import {
  customColorOf,
  workspaceFacts,
  workspaceTags,
  WorkspacesViewPresenter,
} from './WorkspacesViewPresenter';

// #endregion

vi.mock('../services/WorkspaceRemovalConfirmation', () => ({
  WorkspaceRemovalConfirmation: class WorkspaceRemovalConfirmation {},
}));

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Executes a command and lets what it started settle.
 */
async function run<T>(command: { execute(parameter: T): void }, parameter?: T): Promise<void> {
  command.execute(parameter as T);
  await settle();
}

const FOLDER = {
  token: '6f1b1c1e-0d3a-4f5e-9a2b-1c2d3e4f5a6b',
  displayPath: '~/shop',
  name: 'shop',
};
const CARD: WorkspaceCard = {
  id: 'w1',
  code: 'AC',
  color: 'teal',
  name: 'Acme',
  projectCount: 1,
  keyCount: 858,
  locales: ['en', 'de'],
  folderMissing: false,
  folder: '~/shop',
  nxTarget: null,
  provider: null,
  failingProjects: 0,
};

function setUp(request: (method: string, payload: unknown) => Promise<unknown>) {
  const navigate = vi.fn(() => Promise.resolve(true));
  const api = { request: vi.fn(request) };
  const refresh = vi.fn(() => Promise.resolve(null));
  const answers: Array<(answer: WorkspaceRemovalAnswer) => void> = [];
  const confirm = vi.fn(
    (_name: string) =>
      new Promise<WorkspaceRemovalAnswer>((resolve) => {
        answers.push(resolve);
      }),
  );
  const answer = async (value: WorkspaceRemovalAnswer) => {
    answers.shift()?.(value);
    await settle();
  };

  TestBed.configureTestingModule({
    providers: [
      WorkspacesViewPresenter,
      { provide: DesktopApi, useValue: api },
      { provide: Router, useValue: { navigate } },
      { provide: ShellSession, useValue: { refresh } },
      { provide: WorkspaceRemovalConfirmation, useValue: { confirm } },
    ],
  });

  return {
    presenter: TestBed.inject(WorkspacesViewPresenter),
    navigate,
    api,
    refresh,
    confirm,
    answer,
  };
}

describe('WorkspacesViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('bounds workspace cards and keeps the final workspace reachable', async () => {
    // arrange
    const cards = Array.from({ length: 76 }, (_, index) => ({ ...CARD, id: `workspace-${index}` }));
    const { presenter } = setUp(() => Promise.resolve(cards));
    await presenter.workspaces.reload();
    expect(presenter.cards()).toHaveLength(50);

    // act
    presenter.showMoreCommand.execute();

    // assert
    expect(presenter.cards().at(-1)?.id).toBe('workspace-75');
    expect(presenter.hasMore()).toBe(false);
  });

  it('reads the workspaces when the view opens', async () => {
    const { presenter } = setUp(() => Promise.resolve([CARD]));

    presenter.initialize();
    await settle();

    expect(presenter.workspaces.value()).toEqual([CARD]);
  });

  it('writes facts and tags from the last known state', () => {
    expect(workspaceFacts(CARD)).toEqual([
      { label: 'Projects', value: '1' },
      { label: 'Keys', value: '858' },
      { label: 'Locales', value: 'en, de' },
      { label: 'AI', value: 'Not set up' },
    ]);
    expect(workspaceTags(CARD)).toEqual([{ label: 'This computer', variant: 'neutral' }]);
    expect(workspaceFacts({ ...CARD, locales: [] })[2].value).toBe('None yet');
  });

  it('names the Nx target and what is wrong', () => {
    const card = {
      ...CARD,
      projectCount: 26,
      nxTarget: 'intl',
      failingProjects: 2,
      folderMissing: true,
    };

    expect(workspaceFacts(card)[0].value).toBe('26 from Nx');
    expect(workspaceTags(card)).toEqual([
      { label: 'This computer', variant: 'neutral' },
      { label: 'Nx target intl', variant: 'info' },
      { label: 'The folder is gone', variant: 'danger' },
      { label: '2 projects with open problems', variant: 'warning' },
    ]);
  });

  it('lets the short code follow the name', () => {
    const { presenter } = setUp(() => Promise.resolve(null));

    presenter.form.name().value.set('Pixel Brewery');

    expect(presenter.code()).toBe('PB');
  });

  it('keeps Create workspace disabled until name and folder are set', async () => {
    const { presenter } = setUp(() => Promise.resolve({ folder: FOLDER }));

    expect(presenter.canCreate()).toBe(false);

    presenter.form.name().value.set('Acme');
    expect(presenter.canCreate()).toBe(false);

    await run(presenter.chooseFolderCommand);
    expect(presenter.canCreate()).toBe(true);

    presenter.form.name().value.set('   ');
    expect(presenter.canCreate()).toBe(false);
  });

  it('keeps the chosen folder when the dialog is cancelled', async () => {
    const answers = [{ folder: FOLDER }, { folder: null }];
    const { presenter } = setUp(() => Promise.resolve(answers.shift()));

    await run(presenter.chooseFolderCommand);
    await run(presenter.chooseFolderCommand);

    expect(presenter.folder()).toEqual(FOLDER);
  });

  it('creates with the token and goes on to Project setup', async () => {
    const { presenter, api, navigate } = setUp((method) =>
      Promise.resolve(
        method === 'dialog.chooseFolder'
          ? { folder: FOLDER }
          : { workspaceId: 'w9', discovered: 0, next: 'setup' },
      ),
    );

    presenter.form.name().value.set('Acme');
    presenter.pickColorCommand.execute('orange');
    await run(presenter.chooseFolderCommand);
    await run(presenter.createCommand);

    expect(api.request).toHaveBeenCalledWith('workspace.create', {
      name: 'Acme',
      code: 'AC',
      color: 'orange',
      folderToken: FOLDER.token,
    });
    expect(navigate).toHaveBeenCalledWith(['/setup'], {
      queryParams: { folder: FOLDER.token, workspace: 'w9' },
    });
  });

  it('goes to the projects a repository brought along', async () => {
    const { presenter, navigate } = setUp((method) =>
      Promise.resolve(
        method === 'dialog.chooseFolder'
          ? { folder: FOLDER }
          : { workspaceId: 'w9', discovered: 3, next: 'projects' },
      ),
    );

    presenter.form.name().value.set('Acme');
    await run(presenter.chooseFolderCommand);
    await run(presenter.createCommand);

    expect(navigate).toHaveBeenCalledWith(['/projects']);
  });

  it('does nothing without a folder', async () => {
    const { presenter, api } = setUp(() => Promise.resolve(null));

    presenter.form.name().value.set('Acme');
    await run(presenter.createCommand);

    expect(api.request).not.toHaveBeenCalled();
  });

  it('stays with a message when creating fails', async () => {
    const { presenter, navigate } = setUp((method) =>
      method === 'dialog.chooseFolder'
        ? Promise.resolve({ folder: FOLDER })
        : Promise.reject(new Error('The workspace list cannot be read.')),
    );

    presenter.form.name().value.set('Acme');
    await run(presenter.chooseFolderCommand);
    await run(presenter.createCommand);

    expect(presenter.message()).toBe('The workspace list cannot be read.');
    expect(navigate).not.toHaveBeenCalled();
    expect(presenter.busy()).toBe(false);
  });

  it('opens a workspace, or its settings', async () => {
    const { presenter, navigate } = setUp(() => Promise.resolve({ next: 'projects' }));

    await run(presenter.openCommand, 'w1');
    expect(navigate).toHaveBeenLastCalledWith(['/projects']);

    await run(presenter.openSettingsCommand, 'w1');
    expect(navigate).toHaveBeenLastCalledWith(['/settings/workspace']);
  });

  it('marks the picked color', () => {
    const { presenter } = setUp(() => Promise.resolve(null));

    presenter.pickColorCommand.execute('green');

    expect(
      presenter
        .colors()
        .filter((color) => color.isChecked)
        .map((color) => color.id),
    ).toEqual(['green']);
  });

  it('creates with a normalized custom color and preserves it when the editor sends an incomplete value', async () => {
    const { presenter, api } = setUp((method) =>
      Promise.resolve(
        method === 'dialog.chooseFolder'
          ? { folder: FOLDER }
          : { workspaceId: 'w9', discovered: 0, next: 'setup' },
      ),
    );
    presenter.form.name().value.set('Custom workspace');
    await run(presenter.chooseFolderCommand);

    presenter.pickCustomColorCommand.execute({ key: undefined, value: '#aB12ef' });
    presenter.pickCustomColorCommand.execute({ key: undefined, value: '#ab' });
    await run(presenter.createCommand);

    expect(presenter.colorValue()).toBe('#AB12EF');
    expect(presenter.colors().some((color) => color.isChecked)).toBe(false);
    expect(api.request).toHaveBeenCalledWith('workspace.create', {
      name: 'Custom workspace',
      code: 'CW',
      color: '#AB12EF',
      folderToken: FOLDER.token,
    });
  });

  it.each(['rgb(171 205 239)', 'rgb(171, 205, 239)'])(
    'persists actual Mosaik editor output %s as opaque RGB hex',
    async (value) => {
      const { presenter, api } = setUp((method) =>
        Promise.resolve(
          method === 'dialog.chooseFolder'
            ? { folder: FOLDER }
            : { workspaceId: 'w9', discovered: 0, next: 'setup' },
        ),
      );
      presenter.form.name().value.set('Custom workspace');
      await run(presenter.chooseFolderCommand);

      presenter.pickCustomColorCommand.execute({ key: undefined, value: value });
      presenter.pickCustomColorCommand.execute({ key: undefined, value: 'rgb(171 205 239 / 0.5)' });
      await run(presenter.createCommand);

      expect(presenter.colorValue()).toBe('#ABCDEF');
      expect(api.request).toHaveBeenCalledWith('workspace.create', {
        name: 'Custom workspace',
        code: 'CW',
        color: '#ABCDEF',
        folderToken: FOLDER.token,
      });
    },
  );

  it('reads ColorBox output as raw text or as its color detail, and nothing else', () => {
    expect(customColorOf('#AB12EF')).toBe('#AB12EF');
    expect(customColorOf({ color: 'rgb(1 2 3)' })).toBe('rgb(1 2 3)');
    expect(customColorOf({ color: 3 })).toBeUndefined();
    expect(customColorOf(null)).toBeUndefined();
  });

  it('opens one removal confirmation for one captured workspace and cancellation leaves every entry', async () => {
    // arrange
    const other = { ...CARD, id: 'w2', name: 'Other' };
    const { presenter, api, confirm, answer } = setUp(() => Promise.resolve([CARD, other]));
    await presenter.workspaces.reload();

    // act
    await run(presenter.requestRemovalCommand, CARD.id);
    await run(presenter.requestRemovalCommand, other.id);

    // assert
    expect(confirm).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledWith('Acme');
    expect(presenter.removalTarget()).toEqual({ id: CARD.id, name: CARD.name });
    expect(presenter.focusRequest()).toBeNull();

    // act
    await answer('cancel');

    // assert
    expect(presenter.removalTarget()).toBeNull();
    expect(presenter.workspaces.value()).toEqual([CARD, other]);
    expect(api.request).not.toHaveBeenCalledWith('workspace.remove', expect.anything());
    expect(presenter.focusRequest()).toEqual({ workspaceId: CARD.id });
  });

  it('removes the captured ID once after explicit confirmation and refreshes list and active shell state', async () => {
    // arrange
    const other = { ...CARD, id: 'w2', name: 'Other' };
    let finishRemoval: (() => void) | undefined;
    let removed = false;
    const { presenter, api, refresh, confirm, answer } = setUp((method) => {
      if (method === 'workspace.remove') {
        return new Promise((resolve) => {
          finishRemoval = () => {
            removed = true;
            resolve({});
          };
        });
      }

      return Promise.resolve(removed ? [other] : [CARD, other]);
    });
    await presenter.workspaces.reload();
    await run(presenter.requestRemovalCommand, CARD.id);

    // act
    await answer('ok');
    await run(presenter.requestRemovalCommand, other.id);

    // assert
    expect(presenter.removingId()).toBe(CARD.id);
    expect(presenter.removalTarget()).toBeNull();
    expect(confirm).toHaveBeenCalledOnce();

    // act
    finishRemoval?.();
    await settle();

    // assert
    expect(api.request.mock.calls.filter(([method]) => method === 'workspace.remove')).toEqual([
      ['workspace.remove', { workspaceId: CARD.id }],
    ]);
    expect(presenter.workspaces.value()).toEqual([other]);
    expect(refresh).toHaveBeenCalledOnce();
    expect(presenter.removingId()).toBeNull();
    expect(presenter.focusRequest()).toEqual({ workspaceId: CARD.id });
  });

  it('does not ask about an unknown workspace or while a workspace is being created', async () => {
    // arrange
    let finishCreate: (() => void) | undefined;
    const { presenter, api, confirm } = setUp((method) => {
      if (method === 'dialog.chooseFolder') {
        return Promise.resolve({ folder: FOLDER });
      }

      if (method === 'workspace.create') {
        return new Promise((resolve) => {
          finishCreate = () => resolve({ workspaceId: 'w9', discovered: 0, next: 'setup' });
        });
      }

      return Promise.resolve([CARD]);
    });
    await presenter.workspaces.reload();

    // act
    await run(presenter.requestRemovalCommand, 'unknown');
    presenter.form.name().value.set('Acme');
    await run(presenter.chooseFolderCommand);
    await run(presenter.createCommand);
    await run(presenter.requestRemovalCommand, CARD.id);
    finishCreate?.();
    await settle();

    // assert
    expect(confirm).not.toHaveBeenCalled();
    expect(presenter.removalTarget()).toBeNull();
    expect(api.request).not.toHaveBeenCalledWith('workspace.remove', expect.anything());
  });

  it('keeps the entry visible and reports a failed removal without refreshing the shell', async () => {
    // arrange
    const { presenter, refresh, answer } = setUp((method) =>
      method === 'workspace.remove'
        ? Promise.reject(new Error('The profile could not be saved.'))
        : Promise.resolve([CARD]),
    );
    await presenter.workspaces.reload();
    await run(presenter.requestRemovalCommand, CARD.id);

    // act
    await answer('ok');

    // assert
    expect(presenter.workspaces.value()).toEqual([CARD]);
    expect(presenter.message()).toBe('The profile could not be saved.');
    expect(presenter.removingId()).toBeNull();
    expect(refresh).not.toHaveBeenCalled();
  });
});
