// #region Imports

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DesktopApi, ShellSession } from '@pixel-brewery/wortlaut-frontend-core';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHELL_NAVIGATION } from '../contracts/shellTokens';
import { AppShellViewPresenter } from './AppShellViewPresenter';
import { SearchPaletteViewPresenter } from './SearchPaletteViewPresenter';
import { TitlebarViewPresenter } from './TitlebarViewPresenter';

// #endregion

const STATE = {
  workspace: { id: 'w1', code: 'AC', color: 'teal', name: 'Acme' },
  project: { id: 'p1', name: 'Shop' },
  provider: 'Claude Code · local',
  dryRun: true,
  pendingChanges: 0,
};

function setUp() {
  const request = vi.fn((method: string, payload?: { dryRun?: boolean }) =>
    Promise.resolve(
      method === 'app.setDryRun' ? { ...STATE, dryRun: payload?.dryRun ?? true } : STATE,
    ),
  );

  TestBed.configureTestingModule({
    providers: [
      AppShellViewPresenter,
      SearchPaletteViewPresenter,
      TitlebarViewPresenter,
      { provide: Router, useValue: { url: '/overview', events: new Subject() } },
      { provide: SHELL_NAVIGATION, useValue: [] },
      { provide: DesktopApi, useValue: { request, onEvent: () => () => undefined } },
    ],
  });

  return {
    presenter: TestBed.inject(TitlebarViewPresenter),
    palette: TestBed.inject(SearchPaletteViewPresenter),
    session: TestBed.inject(ShellSession),
    request,
  };
}

describe('TitlebarViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('shows the workspace, the project, the provider and what dry run means', async () => {
    const { presenter, session } = setUp();

    await session.refresh();

    expect(presenter.workspace()?.name).toBe('Acme');
    expect(presenter.project()?.name).toBe('Shop');
    expect(presenter.providerLabel()).toBe('Claude Code · local');
    expect(presenter.dryRunTitle()).toBe(
      'Dry run is on: changes wait in Review and nothing is written',
    );
  });

  it('opens the search palette', async () => {
    const { presenter, palette, session } = setUp();

    await session.refresh();
    presenter.openSearchCommand.execute();

    expect(palette.isOpen()).toBe(true);
  });

  it('turns dry run off and on through main', async () => {
    const { presenter, session, request } = setUp();

    await session.refresh();
    presenter.turnDryRunOffCommand.execute();
    await vi.waitFor(() => expect(presenter.dryRun()).toBe(false));
    presenter.turnDryRunOnCommand.execute();
    await vi.waitFor(() => expect(presenter.dryRun()).toBe(true));

    expect(request).toHaveBeenCalledWith('app.setDryRun', { dryRun: false });
    expect(request).toHaveBeenCalledWith('app.setDryRun', { dryRun: true });
  });
});
