// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DIALOG_REF, DIALOG_REF_DATA } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type { RulePackUpdate } from '@pixel-brewery/wortlaut-contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ruleChangeBadge } from '../../pipes/RuleChangeBadgePipe';
import { shortHash } from '../../utils/shortHash';
import {
  reviewPinRows,
  RulePackUpdateDialogViewPresenter,
} from './RulePackUpdateDialogViewPresenter';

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

const HASH = `sha256:${'a'.repeat(60)}7d36`;
const UPDATE: RulePackUpdate = {
  packId: 'message-checks',
  name: 'Message checks',
  available: true,
  failure: null,
  updateId: 'update-1',
  summary: '1 new rule, commit 7e21c04',
  next: { version: '1.1.0', commit: '7e21c04000000000000000000000000000000000', hash: HASH },
  access: null,
  rules: [{ id: 'new-rule', change: 'added', description: 'New.' }],
  repositories: [{ repository: '~/shop', commit: null, version: '1.0.0', hash: HASH, files: [] }],
};

function setUp() {
  const close = vi.fn();
  const approve = vi.fn(() => Promise.resolve());

  TestBed.configureTestingModule({
    providers: [
      RulePackUpdateDialogViewPresenter,
      { provide: DIALOG_REF, useValue: { close } },
      {
        provide: DIALOG_REF_DATA,
        useValue: { update: UPDATE, busy: signal(false), dryRun: signal(true), approve },
      },
    ],
  });

  return { presenter: TestBed.inject(RulePackUpdateDialogViewPresenter), close, approve };
}

describe('RulePackUpdateDialogViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('shows the update with its new pin', () => {
    // act
    const { presenter } = setUp();

    // assert
    expect(presenter.update).toBe(UPDATE);
    expect(presenter.pin).toEqual([
      { label: 'New commit', value: '7e21c04' },
      { label: 'New content hash', value: shortHash(HASH) },
    ]);
    expect(presenter.dryRun()).toBe(true);
  });

  it('hands an approval to Rule packs, which closes the review', () => {
    // arrange
    const { presenter, approve, close } = setUp();

    // act
    presenter.approveCommand.execute();

    // assert
    expect(approve).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();
  });

  it('closes on Not now without writing anything', () => {
    // arrange
    const { presenter, approve, close } = setUp();

    // act
    presenter.notNowCommand.execute();

    // assert
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ reason: 'negative' }));
    expect(approve).not.toHaveBeenCalled();
  });
});

describe('reviewPinRows', () => {
  it('names a version when there is no commit', () => {
    expect(
      reviewPinRows({ ...UPDATE, next: { version: '1.1.0', commit: null, hash: HASH } }),
    ).toEqual([
      { label: 'New version', value: '1.1.0' },
      { label: 'New content hash', value: shortHash(HASH) },
    ]);
    expect(
      reviewPinRows({
        ...UPDATE,
        next: { version: '1.0.0', commit: null, hash: HASH },
      })[0],
    ).toEqual({ label: 'Version', value: '1.0.0' });
    expect(reviewPinRows({ ...UPDATE, next: null })).toEqual([]);
  });
});

describe('ruleChangeBadge', () => {
  it('writes what changes for a rule', () => {
    expect(ruleChangeBadge('added')).toEqual({ label: 'New', variant: 'success' });
    expect(ruleChangeBadge('changed')).toEqual({ label: 'Changed', variant: 'info' });
    expect(ruleChangeBadge('removed')).toEqual({ label: 'Removed', variant: 'warning' });
  });
});
