// #region Imports

import { TestBed } from '@angular/core/testing';
import type { OutputRow, TransformOverview } from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi, ShellSession } from '@pixel-brewery/wortlaut-frontend-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeState, TransformViewPresenter } from './TransformViewPresenter';

// #endregion

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  if (vi.isFakeTimers()) {
    await vi.advanceTimersByTimeAsync(0);
  } else {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/**
 * Opens the view the way its View does, and lets it load.
 *
 * @param presenter The presenter.
 */
async function open(presenter: TransformViewPresenter): Promise<void> {
  presenter.initialize();
  await settle();
}

const OVERVIEW: TransformOverview = {
  source: 'lang.*.json',
  formats: [
    { id: 'ts', name: 'TypeScript', description: 'Classes.', enabled: true },
    { id: 'resx', name: 'RESX', description: 'XML.', enabled: true },
    { id: 'po', name: 'PO', description: 'Gettext.', enabled: false },
  ],
  order: 'asc',
  keyCount: 12,
  fileCount: 2,
};

const ROWS: Array<OutputRow> = [
  { file: 'lang.de.ts', keys: 12, state: 'unchanged', preview: 'de', previewTruncated: false },
  {
    file: 'lang.en.ts',
    keys: 12,
    state: 'would-be-written',
    preview: 'en',
    previewTruncated: false,
  },
];

function setUp() {
  let latest: unknown = null;
  const request = vi.fn(
    (method: string, payload: { command?: string; projectId?: string }): Promise<unknown> => {
      switch (method) {
        case 'shell.state':
          return Promise.resolve({
            workspace: { id: 'w1', code: 'S', color: 'teal', name: 'Shop' },
            project: { id: 'p1', name: 'shop' },
            provider: null,
            dryRun: true,
            pendingChanges: 0,
          });
        case 'transform.overview':
          return Promise.resolve(OVERVIEW);
        case 'run.print':
          return Promise.resolve({ command: `npx wortlaut ${payload.command}` });
        case 'run.active':
          return Promise.resolve([]);
        case 'run.latest':
          return Promise.resolve(payload.command === 'transform' ? latest : null);
        case 'run.start':
          return Promise.resolve({
            id: `${payload.command}1`,
            command: payload.command,
            projectId: 'p1',
            projectName: 'shop',
            title: payload.command,
            startedAt: new Date().toISOString(),
            dryRun: true,
            phase: 'Starting',
            completed: 0,
            total: 0,
            detail: null,
            batch: null,
            log: [],
          });
        case 'run.cancel':
          return Promise.resolve({});
        default:
          return Promise.reject(new Error(`Unexpected ${method}`));
      }
    },
  );

  TestBed.configureTestingModule({
    providers: [
      TransformViewPresenter,
      { provide: DesktopApi, useValue: { request, onEvent: () => () => undefined } },
    ],
  });

  return {
    presenter: TestBed.inject(TransformViewPresenter),
    session: TestBed.inject(ShellSession),
    request,
    setLatest(value: unknown) {
      latest = value;
    },
  };
}

describe('describeState', () => {
  it('says what happened to a file', () => {
    expect(describeState('written').label).toBe('Written');
    expect(describeState('unchanged').label).toBe('Unchanged, not written');
    expect(describeState('would-be-written').label).toBe('Would be written');
  });
});

describe('TransformViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('takes its formats from the engine and counts the ones that are on', async () => {
    // arrange
    const { presenter, session } = setUp();

    await session.refresh();

    // act
    await open(presenter);

    // assert
    expect(presenter.formats().map((format) => [format.id, format.isChecked])).toEqual([
      ['ts', true],
      ['resx', true],
      ['po', false],
    ]);
    expect(presenter.transformLabel()).toBe('Transform 2 formats');
    expect(presenter.sortNote()).toBe('12 keys in 2 files');

    // act
    presenter.disableFormatCommand.execute('ts');
    presenter.disableFormatCommand.execute('resx');

    // assert
    expect(presenter.transformLabel()).toBe('Transform 0 formats');
    expect(presenter.canTransform()).toBe(false);
  });

  it('prints a line for each command, and no transform without a format', async () => {
    // arrange
    const { presenter, session } = setUp();

    await session.refresh();
    await open(presenter);

    // assert
    expect(presenter.sameAs.value()).toEqual(['npx wortlaut transform', 'npx wortlaut sort']);

    // act
    presenter.disableFormatCommand.execute('ts');
    presenter.disableFormatCommand.execute('resx');
    await presenter.sameAs.reload();

    // assert
    expect(presenter.sameAs.value()).toEqual(['npx wortlaut sort']);
  });

  it('previews the first file that changes, and the one the user picks', async () => {
    // arrange
    const { presenter, session, setLatest } = setUp();

    setLatest({
      runId: 'r1',
      command: 'transform',
      projectId: 'p1',
      state: 'succeeded',
      dryRun: true,
      failure: null,
      outcome: null,
      output: { command: 'transform', rows: ROWS },
    });
    await session.refresh();

    // act
    await open(presenter);

    // assert
    expect(presenter.selectedFile()?.preview).toBe('en');
    expect(presenter.resultTitle()).toBe('Result of the dry run');

    // act
    presenter.pickCommand.execute('lang.de.ts');

    // assert
    expect(presenter.selectedFile()?.preview).toBe('de');
  });

  it('turns a format on, sorts in the order the user sets and stops the sort', async () => {
    // arrange
    const { presenter, session, request } = setUp();

    await session.refresh();
    await open(presenter);

    // act
    presenter.enableFormatCommand.execute('po');
    presenter.setOrderCommand.execute('desc');

    // assert
    expect(presenter.transformLabel()).toBe('Transform 3 formats');
    expect(presenter.order()).toBe('desc');

    // act
    presenter.sortCommand.execute();
    await vi.waitFor(() => {
      expect(presenter.isRunning()).toBe(true);
    });
    presenter.cancelCommand.execute();
    await settle();

    // assert
    expect(request).toHaveBeenCalledWith('run.start', {
      command: 'sort',
      projectId: 'p1',
      input: { order: 'desc' },
    });
    expect(request).toHaveBeenCalledWith('run.cancel', { runId: 'sort1' });
  });

  it('converts into the formats that are on and reads the catalogs again when asked', async () => {
    // arrange
    const { presenter, session, request } = setUp();

    await session.refresh();
    await open(presenter);
    request.mockClear();

    // act
    presenter.transformCommand.execute();
    presenter.reloadCommand.execute();
    await settle();

    // assert
    expect(request).toHaveBeenCalledWith('run.start', {
      command: 'transform',
      projectId: 'p1',
      input: { types: ['ts', 'resx'] },
    });
    expect(request).toHaveBeenCalledWith('transform.overview', { projectId: 'p1' });
  });
});
