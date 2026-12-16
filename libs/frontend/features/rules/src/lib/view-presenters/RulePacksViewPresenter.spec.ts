// #region Imports

import { TestBed } from '@angular/core/testing';
import type { RulePackEntry, RulePackUpdate } from '@pixel-brewery/wortlaut-contracts';
import { DesktopApi } from '@pixel-brewery/wortlaut-frontend-core';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IRulePackUpdateDialogData } from '../contracts/IRulePackUpdateDialogData';
import { RulePackUpdateReviewer } from '../services/RulePackUpdateReviewer';
import { shortHash } from '../utils/shortHash';
import { accessBadges, RulePacksViewPresenter, sourceRows } from './RulePacksViewPresenter';

vi.mock('../services/RulePackUpdateReviewer', () => ({
  RulePackUpdateReviewer: class RulePackUpdateReviewer {},
}));

vi.mock('@pixel-brewery/mosaik-elements-angular/cdk/overlays', async () => {
  const { InjectionToken } = await import('@angular/core');
  const cancel = (reason: string) => (result?: unknown) => ({ reason, result });

  return {
    Cancel: { positive: cancel('positive'), negative: cancel('negative'), none: cancel('none') },
    DIALOG_REF: new InjectionToken('DIALOG_REF'),
    DIALOG_REF_DATA: new InjectionToken('DIALOG_REF_DATA'),
  };
});

// #endregion

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const HASH = `sha256:${'a'.repeat(60)}7d36`;
const BUILT_IN: RulePackEntry = {
  id: 'builtin',
  name: 'Built-in rules',
  description: 'Included with Wortlaut.',
  locked: true,
  enabled: true,
  rules: [
    {
      id: 'empty-values',
      description: 'A key exists but has no text.',
      severity: 'error',
      result: 'Pass',
      variant: 'success',
    },
  ],
  refusal: null,
  source: 'Included with Wortlaut',
  version: null,
  commit: null,
  hash: null,
  access: { declarative: false, readsCatalogs: true, readsSource: true, network: false, ai: false },
  repositories: [],
};
const PACK: RulePackEntry = {
  id: 'message-checks',
  name: 'Message checks',
  description: 'Placeholders and more.',
  locked: false,
  enabled: true,
  rules: [
    {
      id: 'icu-syntax',
      description: 'Valid messages.',
      severity: 'error',
      result: '2 projects failing',
      variant: 'danger',
    },
  ],
  refusal: null,
  source: 'github:owner/rules',
  version: '1.0.0',
  commit: 'b15c1db0000000000000000000000000000000000',
  hash: HASH,
  access: { declarative: true, readsCatalogs: true, readsSource: false, network: false, ai: false },
  repositories: ['~/shop'],
};
const UPDATE: RulePackUpdate = {
  packId: 'message-checks',
  name: 'Message checks',
  available: true,
  failure: null,
  updateId: 'update-1',
  summary: '1 new rule, commit 7e21c04',
  next: { version: '1.1.0', commit: '7e21c04000000000000000000000000000000000', hash: HASH },
  access: PACK.access,
  rules: [{ id: 'new-rule', change: 'added', description: 'New.' }],
  repositories: [
    { repository: '~/shop', commit: PACK.commit, version: '1.0.0', hash: HASH, files: [] },
  ],
};
const WRITE = {
  results: [
    {
      repository: '~/shop',
      outcome: {
        state: 'pending' as const,
        changeSetId: 'c1',
        runId: 'r1',
        files: ['wortlaut.lock.json'],
      },
      failure: null,
    },
  ],
};

function setUp(list: Array<RulePackEntry> = [BUILT_IN, PACK], update: RulePackUpdate = UPDATE) {
  const request = vi.fn((method: string, _payload: unknown): Promise<unknown> => {
    switch (method) {
      case 'shell.state':
        return Promise.resolve({
          workspace: { id: 'w1', code: 'S', color: 'teal', name: 'Shop' },
          project: null,
          provider: null,
          dryRun: true,
          pendingChanges: 0,
        });
      case 'run.active':
        return Promise.resolve([]);
      case 'rulePack.list':
        return Promise.resolve(list);
      case 'rulePack.available':
        return Promise.resolve([{ id: 'x', name: 'X', description: 'X.', source: 'wortlaut:x' }]);
      case 'rulePack.checkUpdate':
        return Promise.resolve(update);
      case 'rulePack.setEnabled':
      case 'rulePack.setSeverity':
      case 'rulePack.update':
        return Promise.resolve(WRITE);
      default:
        return Promise.reject(new Error(`Unexpected ${method}`));
    }
  });

  const closed = new Subject<unknown>();
  const dialog = { closed, close: vi.fn(() => closed.next({})) };
  const review = vi.fn((_data: IRulePackUpdateDialogData) => dialog);

  TestBed.configureTestingModule({
    providers: [
      RulePacksViewPresenter,
      { provide: DesktopApi, useValue: { request, onEvent: () => () => undefined } },
      { provide: RulePackUpdateReviewer, useValue: { review } },
    ],
  });

  const presenter = TestBed.inject(RulePacksViewPresenter);

  return {
    presenter,
    request,
    review,
    dialog,
    load: async () => {
      presenter.initialize();
      await settle();
    },
    pick: async (id: string) => {
      presenter.pickCommand.execute(id);
      await settle();
    },
  };
}

describe('RulePacksViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('bounds installed packs and reaches the last pack without changing the selected rule scope', async () => {
    // arrange
    const packs = Array.from({ length: 60 }, (_, index) => ({ ...PACK, id: `pack-${index}` }));
    const { presenter, load, pick } = setUp([BUILT_IN, ...packs]);
    await load();
    expect(presenter.visiblePacks()).toHaveLength(50);

    // act
    presenter.showMorePacksCommand.execute();

    // assert
    expect(presenter.visiblePacks().at(-1)?.id).toBe('pack-59');
    expect(presenter.hasMorePacks()).toBe(false);
    expect(presenter.selected()?.id).toBe('builtin');
  });

  it('bounds rule controls, reaches the last rule, and resets on a different pack', async () => {
    // arrange
    const rules = Array.from({ length: 150 }, (_, index) => ({
      ...PACK.rules[0],
      id: `rule-${index}`,
    }));
    const { presenter, load, pick } = setUp([
      BUILT_IN,
      { ...PACK, rules },
      { ...PACK, id: 'other-pack', rules },
    ]);
    await load();
    await pick('message-checks');
    expect(presenter.visibleRules()).toHaveLength(100);

    // act
    presenter.showMoreRulesCommand.execute();

    // assert
    expect(presenter.visibleRules().at(-1)?.id).toBe('rule-149');
    expect(presenter.rules()).toHaveLength(150);

    // act
    await pick('other-pack');

    // assert
    expect(presenter.visibleRules()).toHaveLength(100);
    expect(presenter.hasMoreRules()).toBe(true);
  });

  it('shows the packs, and asks the source of a pack it selects', async () => {
    // arrange
    const { presenter, request, load, pick } = setUp();

    // act
    await load();
    await pick('message-checks');

    // assert
    expect(presenter.packs().map((pack) => [pack.name, pack.count, pack.isSelected])).toEqual([
      ['Built-in rules', '1 rule', false],
      ['Message checks', '1 rule', true],
    ]);
    expect(request).toHaveBeenCalledWith('rulePack.checkUpdate', {
      workspaceId: 'w1',
      packId: 'message-checks',
    });
    expect(presenter.canReviewUpdate()).toBe(true);
    expect(presenter.sourceRows().find((row) => row.label === 'Update available')?.value).toBe(
      '1 new rule, commit 7e21c04',
    );
  });

  it('never asks a source about the built-in rules', async () => {
    // arrange
    const { presenter, request, load, pick } = setUp([BUILT_IN]);

    // act
    await load();

    // assert
    expect(request).not.toHaveBeenCalledWith('rulePack.checkUpdate', expect.anything());
    expect(presenter.canReviewUpdate()).toBe(false);
  });

  it('selects a pack that failed its verification first, and it cannot be turned on', async () => {
    // arrange
    const refused: RulePackEntry = {
      ...PACK,
      enabled: false,
      refusal: {
        reason: 'Its content hash does not match.',
        repository: '~/shop',
        pinnedHash: HASH,
        foundHash: `sha256:${'f'.repeat(64)}`,
      },
    };
    const { presenter, request, load, pick } = setUp([BUILT_IN, refused]);

    // act
    await load();
    presenter.enableCommand.execute();
    await settle();

    // assert
    expect(presenter.selected()?.id).toBe('message-checks');
    expect(presenter.packs()[1].isRefused).toBe(true);
    expect(presenter.sourceRows().find((row) => row.label === 'Found on disk')?.value).toBe(
      shortHash(`sha256:${'f'.repeat(64)}`),
    );
    expect(request).not.toHaveBeenCalledWith('rulePack.setEnabled', expect.anything());
  });

  it('sets a severity through a change, and ignores a select that reports what it was bound to', async () => {
    // arrange
    const { presenter, request, load, pick } = setUp();

    await load();
    await pick('message-checks');

    // act
    presenter.setSeverityCommand.execute({
      key: 'icu-syntax',
      value: { newValue: { value: 'error' } },
    });
    await settle();

    // assert
    expect(request).not.toHaveBeenCalledWith('rulePack.setSeverity', expect.anything());

    // act
    presenter.setSeverityCommand.execute({
      key: 'icu-syntax',
      value: { newValue: { value: 'warning' } },
    });
    await settle();

    // assert
    expect(request).toHaveBeenCalledWith('rulePack.setSeverity', {
      workspaceId: 'w1',
      ruleId: 'icu-syntax',
      severity: 'warning',
    });
    expect(presenter.results()[0].outcome?.state).toBe('pending');
  });

  it('builds a select anew after a write, so it shows where the rule stands', async () => {
    // arrange
    const { presenter, load, pick } = setUp();

    await load();
    await pick('message-checks');

    const before = presenter.rules()[0].track;

    // act
    presenter.setSeverityCommand.execute({
      key: 'icu-syntax',
      value: { newValue: { value: 'off' } },
    });
    await settle();

    // assert
    expect(presenter.rules()[0].track).not.toBe(before);
  });

  it('turns a pack off, and ignores a switch that reports what it was bound to', async () => {
    // arrange
    const { presenter, request, load, pick } = setUp();

    await load();
    await pick('message-checks');

    // act
    presenter.enableCommand.execute();
    await settle();
    presenter.disableCommand.execute();
    await settle();

    // assert
    expect(request.mock.calls.filter(([method]) => method === 'rulePack.setEnabled')).toEqual([
      ['rulePack.setEnabled', { workspaceId: 'w1', packId: 'message-checks', enabled: false }],
    ]);
  });

  it('ignores a select that reports something other than a severity', async () => {
    // arrange
    const { presenter, request, load, pick } = setUp();

    await load();
    await pick('message-checks');

    // act
    presenter.setSeverityCommand.execute({ key: 'icu-syntax', value: { newValue: null } });
    presenter.setSeverityCommand.execute({
      key: 'icu-syntax',
      value: { newValue: { value: 'x' } },
    });
    await settle();

    // assert
    expect(request).not.toHaveBeenCalledWith('rulePack.setSeverity', expect.anything());
  });

  it('writes an update only after its review was approved, and then closes the review', async () => {
    // arrange
    const { presenter, request, review, dialog, load, pick } = setUp();

    await load();
    await pick('message-checks');

    // act
    presenter.openReviewCommand.execute();

    // assert
    expect(review).toHaveBeenCalledTimes(1);
    const data = review.mock.calls[0][0];
    expect(data.update.packId).toBe('message-checks');
    expect(data.dryRun()).toBe(true);
    expect(request).not.toHaveBeenCalledWith('rulePack.update', expect.anything());

    // act
    presenter.openReviewCommand.execute();

    // assert
    expect(review).toHaveBeenCalledTimes(1);

    // act
    await data.approve();

    // assert
    expect(request).toHaveBeenCalledWith('rulePack.update', {
      workspaceId: 'w1',
      updateId: 'update-1',
    });
    expect(dialog.close).toHaveBeenCalled();
    expect(presenter.busy()).toBe(false);
  });

  it('opens the review again after Not now', async () => {
    // arrange
    const { presenter, request, review, dialog, load, pick } = setUp();

    await load();
    await pick('message-checks');
    presenter.openReviewCommand.execute();

    // act
    dialog.closed.next({ reason: 'negative' });
    presenter.openReviewCommand.execute();

    // assert
    expect(review).toHaveBeenCalledTimes(2);
    expect(request).not.toHaveBeenCalledWith('rulePack.update', expect.anything());
  });

  it('closes the review with the view', async () => {
    // arrange
    const { presenter, dialog, load, pick } = setUp();

    await load();
    await pick('message-checks');
    presenter.openReviewCommand.execute();

    // act
    presenter.dispose();

    // assert
    expect(dialog.close).toHaveBeenCalledTimes(1);
  });
});

describe('what Rule packs says', () => {
  it('writes the access of a pack as its badges', () => {
    expect(accessBadges(PACK.access).map((badge) => [badge.label, badge.variant])).toEqual([
      ['Declarative, runs no code', 'success'],
      ['Reads catalogs', 'neutral'],
      ['No source code', 'success'],
      ['No network', 'success'],
    ]);
    expect(accessBadges(BUILT_IN.access).map((badge) => badge.label)).toEqual([
      'Reads catalogs',
      'Reads source code',
      'No network',
    ]);
  });

  it('writes the rows of Source and trust', () => {
    expect(sourceRows(BUILT_IN, null, '0.2.0')).toEqual([
      { label: 'Source', value: 'Included with Wortlaut' },
      { label: 'Version', value: '0.2.0' },
    ]);
    expect(sourceRows(PACK, null, '0.2.0')).toEqual([
      { label: 'Source', value: 'github:owner/rules' },
      { label: 'Version', value: '1.0.0' },
      { label: 'Pinned commit', value: 'b15c1db' },
      { label: 'Content hash', value: shortHash(HASH) },
    ]);
    expect(
      sourceRows(PACK, { ...UPDATE, available: false, failure: 'It did not answer.' }, null).at(-1),
    ).toEqual({ label: 'Update check', value: 'It did not answer.' });
  });

  it('shortens a hash', () => {
    expect(shortHash(HASH)).toBe('sha256:aaaaaaaa…7d36');
  });
});
