// #region Imports

import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import type { RulePackWrite } from '@pixel-brewery/wortlaut-contracts';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IRulePackAddDialogData } from '../contracts/IRulePackAddDialogData';
import { RulePackAdder } from '../services/RulePackAdder';
import { RulePackAddViewPresenter } from './RulePackAddViewPresenter';
import { RulePacksViewPresenter } from './RulePacksViewPresenter';

vi.mock('../services/RulePackAdder', () => ({ RulePackAdder: class RulePackAdder {} }));
vi.mock('./RulePacksViewPresenter', () => ({
  RulePacksViewPresenter: class RulePacksViewPresenter {},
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

const WRITE: RulePackWrite = { results: [] };

function setUp(query: Record<string, string> = {}) {
  const closed = new Subject<unknown>();
  const dialog = { closed, close: vi.fn((result: unknown) => closed.next(result)) };
  const add = vi.fn((_data: IRulePackAddDialogData) => dialog);
  const showWrite = vi.fn(() => Promise.resolve());
  const navigate = vi.fn(() => Promise.resolve(true));

  TestBed.configureTestingModule({
    providers: [
      RulePackAddViewPresenter,
      { provide: RulePackAdder, useValue: { add } },
      { provide: RulePacksViewPresenter, useValue: { showWrite } },
      { provide: Router, useValue: { navigate } },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
      },
    ],
  });

  return { presenter: TestBed.inject(RulePackAddViewPresenter), dialog, add, showWrite, navigate };
}

describe('RulePackAddViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('opens the dialog with the route, with the pack Available named', () => {
    // arrange
    const { presenter, add } = setUp({ source: 'wortlaut:message-checks' });

    // act
    presenter.initialize();

    // assert
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'wortlaut:message-checks' }),
    );
  });

  it('opens an empty dialog without a pack', () => {
    // arrange
    const { presenter, add } = setUp();

    // act
    presenter.initialize();

    // assert
    expect(add.mock.calls[0][0].source).toBeNull();
  });

  it('shows what was installed on Rule packs', async () => {
    // arrange
    const { presenter, add, showWrite } = setUp();

    presenter.initialize();

    // act
    await add.mock.calls[0][0].installed(WRITE);

    // assert
    expect(showWrite).toHaveBeenCalledWith(WRITE);
  });

  it('goes back to Rule packs when the dialog closes', () => {
    // arrange
    const { presenter, dialog, navigate } = setUp();

    presenter.initialize();

    // act
    dialog.closed.next({ reason: 'negative' });

    // assert
    expect(navigate).toHaveBeenCalledWith(['/rule-packs']);
  });

  it('closes the dialog when the route goes elsewhere, and does not navigate', () => {
    // arrange
    const { presenter, dialog, navigate } = setUp();

    presenter.initialize();

    // act
    presenter.dispose();

    // assert
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });
});
