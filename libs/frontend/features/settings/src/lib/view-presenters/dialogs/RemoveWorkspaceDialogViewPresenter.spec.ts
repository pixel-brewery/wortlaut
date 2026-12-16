// #region Imports

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DIALOG_REF, DIALOG_REF_DATA } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { DesktopApi } from '@pixel-brewery/wortlaut-frontend-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RemoveWorkspaceDialogViewPresenter } from './RemoveWorkspaceDialogViewPresenter';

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

function setUp(failure: Error | null = null) {
  const close = vi.fn();
  const navigate = vi.fn(() => Promise.resolve(true));
  const request = vi.fn((_method: string, _payload: unknown): Promise<unknown> =>
    failure ? Promise.reject(failure) : Promise.resolve({}),
  );

  TestBed.configureTestingModule({
    providers: [
      RemoveWorkspaceDialogViewPresenter,
      { provide: DesktopApi, useValue: { request, onEvent: () => () => undefined } },
      { provide: Router, useValue: { navigate } },
      { provide: DIALOG_REF, useValue: { close } },
      { provide: DIALOG_REF_DATA, useValue: { workspaceId: 'w1' } },
    ],
  });

  return {
    presenter: TestBed.inject(RemoveWorkspaceDialogViewPresenter),
    request,
    navigate,
    close,
  };
}

describe('RemoveWorkspaceDialogViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('removes the workspace, goes to the list of workspaces and closes', async () => {
    // arrange
    const { presenter, request, navigate, close } = setUp();

    // act
    presenter.removeCommand.execute();

    // assert
    expect(presenter.busy()).toBe(true);

    await settle();

    expect(request).toHaveBeenCalledWith('workspace.remove', { workspaceId: 'w1' });
    expect(navigate).toHaveBeenCalledWith(['/workspaces']);
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'positive', result: { error: null } }),
    );
    expect(presenter.busy()).toBe(false);
  });

  it('closes with the reason when the workspace could not go', async () => {
    // arrange
    const { presenter, navigate, close } = setUp(new Error('The profile cannot be written.'));

    // act
    presenter.removeCommand.execute();
    await settle();

    // assert
    expect(navigate).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'positive',
        result: { error: 'The profile cannot be written.' },
      }),
    );
  });

  it('keeps the workspace', () => {
    // arrange
    const { presenter, request, close } = setUp();

    // act
    presenter.keepCommand.execute();

    // assert
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ reason: 'negative' }));
    expect(request).not.toHaveBeenCalled();
  });
});
