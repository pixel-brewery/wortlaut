// #region Imports

import { TestBed } from '@angular/core/testing';
import { DIALOG_REF, DIALOG_REF_DATA } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type { WorkspaceImportPreview } from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi } from '@pixel-brewery/wortlaut-frontend-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ImportWorkspaceDialogViewPresenter,
  importFactsOf,
} from './ImportWorkspaceDialogViewPresenter';

// #endregion

// The overlays of Mosaik pull in web components; the presenter needs only the tokens of its dialog and `Cancel`.
vi.mock('@pixel-brewery/mosaik-elements-angular/cdk/overlays', async () => {
  const { InjectionToken } = await import('@angular/core');

  return {
    DIALOG_REF: new InjectionToken('DIALOG_REF'),
    DIALOG_REF_DATA: new InjectionToken('DIALOG_REF_DATA'),
    Cancel: {
      positive: (result?: unknown) => ({ reason: 'positive', result }),
      negative: (result?: unknown) => ({ reason: 'negative', result }),
    },
  };
});

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const PREVIEW: WorkspaceImportPreview = {
  importId: 'i1',
  fileName: 'acme.wortlaut-workspace.json',
  name: 'Acme',
  code: 'AC',
  color: 'teal',
  scanForProjects: true,
  defaults: { baseLocale: 'en', targetLocales: ['de', 'fr'], preset: 'angular' },
  repositories: [{ name: 'shop' }, { name: 'admin' }],
  packs: [],
  nameTaken: false,
};

const RESULT = { workspaceId: 'w2', discovered: 1, packs: [] };

function setUp(answers: Record<string, unknown> = {}) {
  const close = vi.fn();
  const request = vi.fn((method: string, _payload: unknown): Promise<unknown> => {
    const value = answers[method];

    return value instanceof Error ? Promise.reject(value) : Promise.resolve(value);
  });

  TestBed.configureTestingModule({
    providers: [
      ImportWorkspaceDialogViewPresenter,
      { provide: DesktopApi, useValue: { request, onEvent: () => () => undefined } },
      { provide: DIALOG_REF, useValue: { close } },
      { provide: DIALOG_REF_DATA, useValue: { preview: PREVIEW } },
    ],
  });

  return { presenter: TestBed.inject(ImportWorkspaceDialogViewPresenter), request, close };
}

describe('importFactsOf', () => {
  it('reads the file as the question shows it', () => {
    expect(importFactsOf(PREVIEW)).toEqual([
      { label: 'Short code', value: 'AC' },
      { label: 'Base locale', value: 'en' },
      { label: 'Target locales', value: 'de, fr' },
      { label: 'Framework preset', value: 'Angular' },
      { label: 'Scan for projects', value: 'On' },
    ]);
    expect(
      importFactsOf({
        ...PREVIEW,
        scanForProjects: false,
        defaults: { baseLocale: null, targetLocales: [], preset: null },
      }).map((fact) => fact.value),
    ).toEqual(['AC', 'Not set', 'None', 'Not set', 'Off']);
  });
});

describe('ImportWorkspaceDialogViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('imports with the folders the user chose and closes with what the import did', async () => {
    // arrange
    const { presenter, request, close } = setUp({
      'dialog.chooseFolder': { folder: { token: 't2', displayPath: '~/admin' } },
      'workspace.import': RESULT,
    });

    // act
    presenter.chooseFolderCommand.execute(1);
    await settle();

    // assert
    expect(presenter.repositories()).toEqual([
      { index: 0, name: 'shop', folder: null },
      { index: 1, name: 'admin', folder: '~/admin' },
    ]);

    // act
    presenter.importCommand.execute();
    await settle();

    // assert
    expect(request).toHaveBeenCalledWith('workspace.import', {
      importId: 'i1',
      folderTokens: ['t2'],
    });
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'positive', result: RESULT }),
    );
    expect(presenter.importing()).toBe(false);
  });

  it('keeps the question open with the reason when the import fails', async () => {
    // arrange
    const { presenter, close } = setUp({
      'workspace.import': new Error('The file changed.'),
    });

    // act
    presenter.importCommand.execute();
    await settle();

    // assert
    expect(presenter.message()).toBe('The file changed.');
    expect(close).not.toHaveBeenCalled();
  });

  it('says why a folder could not be chosen', async () => {
    // arrange
    const { presenter } = setUp({ 'dialog.chooseFolder': new Error('No access.') });

    // act
    presenter.chooseFolderCommand.execute(0);
    await settle();

    // assert
    expect(presenter.message()).toBe('No access.');
  });

  it('closes without changing anything', () => {
    // arrange
    const { presenter, request, close } = setUp();

    // act
    presenter.cancelCommand.execute();

    // assert
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ reason: 'negative' }));
    expect(request).not.toHaveBeenCalled();
  });
});
