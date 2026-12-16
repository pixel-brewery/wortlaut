// #region Imports

import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import type { ProjectInspection } from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi } from '@pixel-brewery/wortlaut-frontend-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalePicker } from '../services/LocalePicker';
import { type IStepChange, providerIcon, SetupViewPresenter } from './SetupViewPresenter';

// #endregion

vi.mock('../services/LocalePicker', () => ({ LocalePicker: class LocalePicker {} }));

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const TOKEN = '6f1b1c1e-0d3a-4f5e-9a2b-1c2d3e4f5a6b';

const INSPECTION: ProjectInspection = {
  name: 'shop',
  displayPath: '~/shop',
  configuration: null,
  preset: { value: 'angular', evidence: 'Found @angular/core in package.json' },
  sourceRoot: { value: 'src', fileCount: 4, evidence: '4 matching files' },
  prefix: { value: 'loc', evidence: 'All 2 keys start with it' },
  catalogs: [{ folder: 'i18n', files: ['lang.de.json', 'lang.en.json'], keys: 2, format: 'json' }],
  locales: [
    { code: 'de', keys: 2 },
    { code: 'en', keys: 2 },
  ],
  baseLocale: 'en',
  suggestedLocales: ['fr', 'nl'],
  truncated: false,
};

function setUp(
  options: {
    query?: Record<string, string>;
    inspection?: ProjectInspection;
    workspaces?: Array<unknown>;
    failInspect?: string;
  } = {},
) {
  let picked: ReadonlyArray<string> | null = null;
  const pick = vi.fn((_excluded: ReadonlyArray<string>) => Promise.resolve(picked));
  const query = options.query ?? { folder: TOKEN };
  const navigate = vi.fn(() => Promise.resolve(true));
  const request = vi.fn((method: string, _payload: unknown): Promise<unknown> => {
    switch (method) {
      case 'project.inspectFolder':
        return options.failInspect
          ? Promise.reject(new Error(options.failInspect))
          : Promise.resolve(options.inspection ?? INSPECTION);
      case 'workspace.list':
        return Promise.resolve(options.workspaces ?? []);
      case 'ai.providers':
        return Promise.resolve([
          {
            id: 'codex',
            name: 'Codex',
            kind: 'local',
            state: 'not-installed',
            description: 'Not installed',
          },
          {
            id: 'openai',
            name: 'OpenAI',
            kind: 'key',
            state: 'no-key',
            description: 'No key is set.',
          },
        ]);
      default:
        return Promise.resolve({ workspaceId: 'w1', projectId: 'p1' });
    }
  });

  TestBed.configureTestingModule({
    providers: [
      SetupViewPresenter,
      { provide: DesktopApi, useValue: { request } },
      { provide: LocalePicker, useValue: { pick } },
      { provide: Router, useValue: { navigate } },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: new Map(Object.entries(query)) } },
      },
    ],
  });

  const presenter = TestBed.inject(SetupViewPresenter);

  return {
    presenter,
    navigate,
    request,
    pick,
    load: async () => {
      presenter.initialize();
      await settle();
    },
    addLocales: async (codes: ReadonlyArray<string> | null) => {
      picked = codes;
      presenter.addLocalesCommand.execute();
      await settle();
    },
  };
}

/**
 * Executes a command and lets what it started settle.
 */
async function run<T>(command: { execute(parameter: T): void }, parameter?: T): Promise<void> {
  command.execute(parameter as T);
  await settle();
}

function registerPayload(request: ReturnType<typeof vi.fn>): Record<string, unknown> {
  return request.mock.calls.find(([method]) => method === 'project.register')?.[1] as Record<
    string,
    unknown
  >;
}

describe('SetupViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('fails plainly without a chosen folder', async () => {
    const { presenter, load } = setUp({ query: {} });

    await load();

    expect(presenter.inspection.isFailed()).toBe(true);
    expect(presenter.inspection.error()).toBe('No folder was chosen. Go back and choose one.');
  });

  it('asks main about a token, never about a path', async () => {
    const { presenter, request, load } = setUp();

    await load();

    expect(request).toHaveBeenCalledWith('project.inspectFolder', {
      folderToken: TOKEN,
      catalogFolderTokens: [],
      sourceRootToken: null,
      preset: null,
    });
  });

  it('starts on Catalogs with Folder done', async () => {
    const { presenter, load } = setUp();

    await load();

    expect(presenter.step()).toBe('catalogs');
    expect(presenter.steps().map((step) => [step.label, step.isDone, step.isCurrent])).toEqual([
      ['Folder', true, false],
      ['Catalogs', false, true],
      ['Locales', false, false],
      ['AI provider', false, false],
    ]);
    expect(presenter.title()).toBe('We found your catalogs');
  });

  it('says so when no catalogs were found, and lets the user continue', async () => {
    const { presenter, load } = setUp({ inspection: { ...INSPECTION, catalogs: [], locales: [] } });

    await load();

    expect(presenter.title()).toBe('No catalogs found');
    expect(presenter.canFinish()).toBe(true);
  });

  it('shows and preselects only the target locales detected in catalogs', async () => {
    const { presenter, load } = setUp();

    await load();

    expect(presenter.localeChoices()).toEqual([
      { code: 'de', name: 'German', note: 'Exists, 2 keys', isChecked: true },
    ]);
  });

  it('starts without unsolicited target languages and keeps explicitly added picker choices through reinspection and registration', async () => {
    // arrange
    const { presenter, request, load, addLocales } = setUp({
      inspection: {
        ...INSPECTION,
        catalogs: [],
        locales: [],
        suggestedLocales: ['de', 'fr', 'nl', 'es', 'it'],
      },
    });

    // act
    await load();

    // assert
    expect(presenter.localeChoices()).toEqual([]);
    expect(presenter.targetLocaleCount()).toBe(0);
    expect(presenter.localePickerExcludedCodes()).toEqual(['en']);

    // act
    await addLocales(['ja', 'fr', 'ja', 'en']);
    await presenter.inspection.reload();

    // assert
    expect(presenter.localeChoices().map(({ code, isChecked }) => ({ code, isChecked }))).toEqual([
      { code: 'ja', isChecked: true },
      { code: 'fr', isChecked: true },
    ]);
    expect(presenter.targetLocaleCount()).toBe(2);
    expect(presenter.localePickerExcludedCodes()).toEqual(['en', 'ja', 'fr']);

    // act
    await run(presenter.skipAiCommand);

    // assert
    expect(registerPayload(request).targetLocales).toEqual(['ja', 'fr']);
  });

  it('takes the state a chip reports without flipping it', async () => {
    const { presenter, load } = setUp();

    await load();

    const before = presenter.localeChoices();

    presenter.checkLocaleCommand.execute('de');
    presenter.checkLocaleCommand.execute('de');
    expect(presenter.localeChoices()).toBe(before);
    expect(presenter.localeChoices()[0].isChecked).toBe(true);

    presenter.checkLocaleCommand.execute('fr');
    presenter.uncheckLocaleCommand.execute('de');
    expect(presenter.localeChoices().map((choice) => choice.isChecked)).toEqual([false, true]);
  });

  it('offers existing workspaces and a new one, preselecting the one it was opened for', async () => {
    const workspaces = [
      { id: 'w7', name: 'Acme' },
      { id: 'w8', name: 'Other' },
    ];
    const { presenter, load } = setUp({ query: { folder: TOKEN, workspace: 'w8' }, workspaces });

    await load();

    expect(presenter.form.workspace().value()).toBe('w8');
    expect(presenter.isNewWorkspace()).toBe(false);
  });

  it('registers into a new workspace without a path in the request', async () => {
    const { presenter, request, navigate, load } = setUp();

    await load();
    expect(presenter.isNewWorkspace()).toBe(true);

    presenter.checkLocaleCommand.execute('fr');
    await run(presenter.finishCommand);

    expect(registerPayload(request)).toEqual({
      folderToken: TOKEN,
      catalogFolderTokens: [],
      sourceRootToken: null,
      workspace: { kind: 'new', name: 'shop', code: 'SH', color: 'teal' },
      preset: 'angular',
      baseLocale: 'en',
      targetLocales: ['de', 'fr'],
    });
    expect(navigate).toHaveBeenCalledWith(['/overview']);
  });

  it('registers into an existing workspace', async () => {
    const { presenter, request, load } = setUp({ workspaces: [{ id: 'w7', name: 'Acme' }] });

    await load();
    await run(presenter.finishCommand);

    expect(registerPayload(request).workspace).toEqual({ kind: 'existing', id: 'w7' });
  });

  it('stays with a message when the registration fails', async () => {
    const { presenter, request, navigate, load } = setUp();

    await load();
    request.mockImplementation(() =>
      Promise.reject(new Error('The workspace list cannot be read.')),
    );
    await run(presenter.finishCommand);

    expect(presenter.message()).toBe('The workspace list cannot be read.');
    expect(navigate).not.toHaveBeenCalled();
    expect(presenter.busy()).toBe(false);
  });

  it('cannot finish a new workspace without a usable name', async () => {
    const { presenter, request, load } = setUp({ inspection: { ...INSPECTION, name: '  ' } });

    await load();
    presenter.form.newName().value.set(' ');

    expect(presenter.canFinish()).toBe(false);

    await run(presenter.finishCommand);

    expect(registerPayload(request)).toBeUndefined();
  });

  it('looks at the folder again when another preset is picked', async () => {
    const { presenter, request, load } = setUp();

    await load();
    presenter.form.preset().value.set('vue');
    TestBed.tick();

    expect(request).toHaveBeenLastCalledWith('project.inspectFolder', {
      folderToken: TOKEN,
      catalogFolderTokens: [],
      sourceRootToken: null,
      preset: 'vue',
    });
  });

  it('does not look again for the preset it found itself', async () => {
    const { presenter, request, load } = setUp();

    await load();
    TestBed.tick();

    expect(
      request.mock.calls.filter(([method]) => method === 'project.inspectFolder'),
    ).toHaveLength(1);
  });

  it('adds a catalog folder, which main keeps inside the project', async () => {
    const { presenter, request, load } = setUp();
    const other = '00000000-0000-4000-8000-000000000000';

    await load();
    request.mockImplementation((method: string) =>
      Promise.resolve(
        method === 'dialog.chooseFolder'
          ? { folder: { token: other, displayPath: '~/shop/x', name: 'x' } }
          : INSPECTION,
      ),
    );
    await run(presenter.addCatalogFolderCommand);

    expect(request).toHaveBeenCalledWith('dialog.chooseFolder', { insideToken: TOKEN });
    expect(request).toHaveBeenLastCalledWith('project.inspectFolder', {
      folderToken: TOKEN,
      catalogFolderTokens: [other],
      sourceRootToken: null,
      preset: null,
    });
  });

  it('shows why a further folder cannot be added', async () => {
    const { presenter, request, load } = setUp();

    await load();
    request.mockImplementation(() =>
      Promise.reject(new Error('Choose a folder inside the project.')),
    );
    await run(presenter.addCatalogFolderCommand);

    expect(presenter.message()).toBe('Choose a folder inside the project.');
  });

  it('keeps the chosen source grant through inspection, preset changes and registration', async () => {
    const { presenter, request, load } = setUp();
    const sourceToken = '00000000-0000-4000-8000-000000000000';

    await load();
    request.mockImplementation((method: string) =>
      Promise.resolve(
        method === 'dialog.chooseFolder'
          ? { folder: { token: sourceToken, displayPath: '~/shop/frontend', name: 'frontend' } }
          : INSPECTION,
      ),
    );
    await run(presenter.chooseSourceRootCommand);

    expect(request).toHaveBeenCalledWith('dialog.chooseFolder', { insideToken: TOKEN });
    expect(request).toHaveBeenLastCalledWith('project.inspectFolder', {
      folderToken: TOKEN,
      catalogFolderTokens: [],
      sourceRootToken: sourceToken,
      preset: null,
    });
    expect(presenter.choosingSourceRoot()).toBe(false);

    presenter.form.preset().value.set('vue');
    TestBed.tick();
    expect(request).toHaveBeenLastCalledWith('project.inspectFolder', {
      folderToken: TOKEN,
      catalogFolderTokens: [],
      sourceRootToken: sourceToken,
      preset: 'vue',
    });
    await presenter.inspection.reload();
    await run(presenter.skipAiCommand);
    expect(registerPayload(request).sourceRootToken).toBe(sourceToken);
  });

  it('leaves source selection unchanged when the native dialog is cancelled', async () => {
    const { presenter, request, load } = setUp();

    await load();
    request.mockResolvedValueOnce({ folder: null });
    const inspections = request.mock.calls.filter(
      ([method]) => method === 'project.inspectFolder',
    ).length;
    await run(presenter.chooseSourceRootCommand);

    expect(
      request.mock.calls.filter(([method]) => method === 'project.inspectFolder'),
    ).toHaveLength(inspections);
    expect(presenter.choosingSourceRoot()).toBe(false);
    await run(presenter.skipAiCommand);
    expect(registerPayload(request).sourceRootToken).toBeNull();
  });

  it('does not open another source dialog or finish while one is pending', async () => {
    const { presenter, request, load } = setUp();
    let cancel: (result: { folder: null }) => void = () => undefined;

    await load();
    request.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          cancel = resolve;
        }),
    );
    presenter.chooseSourceRootCommand.execute();
    await run(presenter.chooseSourceRootCommand);
    await run(presenter.skipAiCommand);

    expect(request.mock.calls.filter(([method]) => method === 'dialog.chooseFolder')).toHaveLength(
      1,
    );
    expect(registerPayload(request)).toBeUndefined();
    expect(presenter.canFinish()).toBe(false);
    cancel({ folder: null });
    await settle();
    expect(presenter.canFinish()).toBe(true);
  });

  it('keeps repository configuration authoritative and shows source-picker failures', async () => {
    const { presenter, request, load } = setUp({
      inspection: { ...INSPECTION, configuration: { file: 'project.json', kind: 'nx-target' } },
    });

    await load();
    await run(presenter.chooseSourceRootCommand);
    expect(request.mock.calls.some(([method]) => method === 'dialog.chooseFolder')).toBe(false);

    TestBed.resetTestingModule();
    const plain = setUp();
    await plain.load();
    plain.request.mockRejectedValueOnce(new Error('Choose a folder inside the project.'));
    await run(plain.presenter.chooseSourceRootCommand);
    expect(plain.presenter.message()).toBe('Choose a folder inside the project.');
    expect(plain.presenter.choosingSourceRoot()).toBe(false);
  });

  it('offers the complete language repertoire and adds explicitly chosen languages', async () => {
    const { presenter, request, load, addLocales } = setUp();

    await load();
    expect(presenter.baseLocales()).toContainEqual({ code: 'ja', label: 'Japanese (ja)' });
    await addLocales(['ja', 'uk', 'ja', 'en']);
    presenter.nextCommand.execute();
    await run(presenter.backCommand);

    expect(
      presenter
        .localeChoices()
        .filter((locale) => locale.isChecked)
        .map((locale) => locale.code),
    ).toEqual(['de', 'ja', 'uk']);
    expect(presenter.localePickerExcludedCodes()).toEqual(['en', 'de', 'ja', 'uk']);
    await run(presenter.skipAiCommand);
    expect(registerPayload(request).targetLocales).toEqual(['de', 'ja', 'uk']);
  });

  it('preserves regional catalog IDs and excludes a changed base locale from registration', async () => {
    const { presenter, request, load, addLocales } = setUp({
      inspection: { ...INSPECTION, locales: [...INSPECTION.locales, { code: 'pt-BR', keys: 1 }] },
    });

    await load();
    presenter.form.baseLocale().value.set('de');
    await addLocales(['de', 'ja']);
    await run(presenter.skipAiCommand);

    expect(presenter.baseLocales().some((locale) => locale.code === 'pt-BR')).toBe(true);
    expect(registerPayload(request).baseLocale).toBe('de');
    expect(registerPayload(request).targetLocales).toEqual(['pt-BR', 'ja']);
  });

  it('moves between the steps, and Back leaves to the screen that chose the folder', async () => {
    const { presenter, navigate, load } = setUp();

    await load();
    presenter.nextCommand.execute();
    expect(presenter.step()).toBe('locales');
    presenter.nextCommand.execute();
    expect(presenter.step()).toBe('ai');
    await run(presenter.backCommand);
    await run(presenter.backCommand);
    expect(presenter.step()).toBe('catalogs');
    await run(presenter.backCommand);
    expect(navigate).toHaveBeenCalledWith(['/welcome']);
  });

  it('goes back to Workspaces when it came from there', async () => {
    const { presenter, navigate, load } = setUp({ query: { folder: TOKEN, workspace: 'w8' } });

    await load();
    await run(presenter.backCommand);

    expect(navigate).toHaveBeenCalledWith(['/workspaces']);
  });

  it('shows the true failure of an inspection', async () => {
    const { presenter, load } = setUp({
      failInspect: 'The file wortlaut.config.json is not valid JSON.',
    });

    await load();

    expect(presenter.inspection.error()).toBe('The file wortlaut.config.json is not valid JSON.');
  });

  it('shows the true state of the providers, and a key field for a provider that needs a key', async () => {
    const { presenter, load } = setUp();

    await load();
    presenter.pickProviderCommand.execute('codex');

    expect(
      presenter
        .providerChoices()
        .map((provider) => [provider.id, provider.note, provider.isChecked]),
    ).toEqual([
      ['codex', 'Not installed', true],
      ['openai', 'No API key', false],
    ]);
    expect(presenter.needsKey()).toBe(false);
    expect(presenter.providerHint()).toContain('starts no login');

    presenter.pickProviderCommand.execute('openai');

    expect(presenter.needsKey()).toBe(true);
    expect(presenter.providerHint()).toBeNull();
  });

  it('sends the key to the keychain and the choice to the profile, and neither into the registration', async () => {
    const { presenter, request, load } = setUp();

    await load();
    presenter.pickProviderCommand.execute('openai');
    presenter.typeKeyCommand.execute({ key: undefined, value: 'test-key-not-real' });

    await run(presenter.finishCommand);

    expect(request).toHaveBeenCalledWith('ai.setKey', {
      providerId: 'openai',
      key: 'test-key-not-real',
    });
    expect(request).toHaveBeenCalledWith('ai.setDefaultProvider', { providerId: 'openai' });
    expect(JSON.stringify(registerPayload(request))).not.toContain('test-key-not-real');
  });

  it('leaves AI alone when it is skipped', async () => {
    const { presenter, request, load } = setUp();

    await load();
    presenter.pickProviderCommand.execute('openai');
    presenter.typeKeyCommand.execute({ key: undefined, value: 'test-key-not-real' });

    await run(presenter.skipAiCommand);

    expect(request.mock.calls.map(([method]) => method)).not.toContain('ai.setKey');
    expect(request.mock.calls.map(([method]) => method)).not.toContain('ai.setDefaultProvider');
  });

  it('does not save a provider that keyboard interaction has unchecked', async () => {
    const { presenter, request, load } = setUp();

    await load();
    presenter.pickProviderCommand.execute('codex');
    presenter.deselectProviderCommand.execute('codex');
    await run(presenter.finishCommand);

    expect(presenter.providerChoices().some((provider) => provider.isChecked)).toBe(false);
    expect(request.mock.calls.some(([method]) => method === 'ai.setDefaultProvider')).toBe(false);
  });

  it('keeps the new provider when the previous choice reports deselection', async () => {
    const { presenter, request, load } = setUp();

    await load();
    presenter.pickProviderCommand.execute('codex');
    presenter.pickProviderCommand.execute('openai');
    presenter.deselectProviderCommand.execute('codex');
    await run(presenter.finishCommand);

    expect(
      presenter
        .providerChoices()
        .filter((provider) => provider.isChecked)
        .map((provider) => provider.id),
    ).toEqual(['openai']);
    expect(request).toHaveBeenCalledWith('ai.setDefaultProvider', { providerId: 'openai' });
  });

  it('offers the add-language dialog the base and the targets, and adds nothing when it is cancelled', async () => {
    // arrange
    const { presenter, load, addLocales, pick } = setUp();
    await load();
    const before = presenter.localeChoices();

    // act
    await addLocales(null);

    // assert
    expect(pick).toHaveBeenCalledWith(['en', 'de']);
    expect(presenter.localeChoices()).toBe(before);
    expect(presenter.canAddLocales()).toBe(true);
  });

  it('opens one add-language dialog at a time', async () => {
    // arrange
    const { presenter, load, pick } = setUp();
    let answer: (codes: ReadonlyArray<string> | null) => void = () => undefined;
    await load();
    pick.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );

    // act
    presenter.addLocalesCommand.execute();
    presenter.addLocalesCommand.execute();
    answer(['ja']);
    await settle();

    // assert
    expect(pick).toHaveBeenCalledOnce();
    expect(presenter.localeChoices().map((locale) => locale.code)).toEqual(['de', 'ja']);
  });

  it('keeps the rail on the current step for the folder and while a request runs', async () => {
    // arrange
    const { presenter, load, request } = setUp();
    await load();
    const toFolder: IStepChange = { newIndex: 0 };
    const toLocales: IStepChange = { newIndex: 2 };

    // act
    presenter.changeStepCommand.execute(toFolder);
    presenter.changeStepCommand.execute(toLocales);

    // assert
    expect(toFolder.cancel).toBe(true);
    expect(toLocales.cancel).toBeUndefined();
    expect(presenter.step()).toBe('locales');

    // act
    request.mockImplementationOnce(() => new Promise(() => undefined));
    presenter.chooseSourceRootCommand.execute();
    const toAi: IStepChange = { newIndex: 3 };
    presenter.changeStepCommand.execute(toAi);

    // assert
    expect(toAi.cancel).toBe(true);
    expect(presenter.step()).toBe('locales');
  });

  it('names the brand icon of each provider', () => {
    expect(providerIcon('claude-code')).toBe('aiClaude');
    expect(providerIcon('google')).toBe('aiGemini');
  });
});
